import { createHash, createHmac, randomUUID } from "crypto";
import { z } from "zod";
import { route, body, ok } from "@/lib/api";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm", "application/pdf": "pdf" };
const schema = z.object({ type: z.string(), size: z.number().int().positive().max(100 * 1024 * 1024) });
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const mac = (k: string | Buffer, s: string) => createHmac("sha256", k).update(s).digest();

/** Returns a 5 minute signed PUT URL so the browser uploads straight to Cloudflare R2. */
export const POST = route({ perm: "content:write" }, async ({ req }) => {
  const { type, size } = await body(req, schema);
  const { R2_ACCOUNT_ID: acc, R2_ACCESS_KEY_ID: id, R2_SECRET_ACCESS_KEY: secret, R2_BUCKET: bucket, R2_PUBLIC_URL: pub } = process.env;
  if (!acc || !id || !secret || !bucket || !pub) return ok({ error: "Uploads are not set up yet. Add the R2 settings or paste a link." }, 503);
  if (!TYPES[type]) return ok({ error: "Use a JPG, PNG, WebP, GIF, MP4, WebM or PDF file." }, 400);
  const host = `${acc}.r2.cloudflarestorage.com`;
  const key = `media/${randomUUID()}.${TYPES[type]}`;
  const amz = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const scope = `${amz.slice(0, 8)}/auto/s3/aws4_request`;
  const query = new URLSearchParams([["X-Amz-Algorithm", "AWS4-HMAC-SHA256"], ["X-Amz-Credential", `${id}/${scope}`], ["X-Amz-Date", amz], ["X-Amz-Expires", "300"], ["X-Amz-SignedHeaders", "content-length;content-type;host"]]).toString();
  const canonical = ["PUT", `/${bucket}/${key}`, query, `content-length:${size}\ncontent-type:${type}\nhost:${host}\n`, "content-length;content-type;host", "UNSIGNED-PAYLOAD"].join("\n");
  const signing = [amz.slice(0, 8), "auto", "s3", "aws4_request"].reduce<string | Buffer>((k, part) => mac(k, part), `AWS4${secret}`);
  const signature = mac(signing, ["AWS4-HMAC-SHA256", amz, scope, sha(canonical)].join("\n")).toString("hex");
  return ok({ upload: `https://${host}/${bucket}/${key}?${query}&X-Amz-Signature=${signature}`, url: `${pub.replace(/\/$/, "")}/${key}` });
});

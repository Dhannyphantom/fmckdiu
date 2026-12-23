import { z } from "zod";
import { route, body, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { audit } from "@/lib/audit";

export const GET = route({ perm: "settings:manage" }, async () => ok(await getSettings()));
export const PUT = route({ perm: "settings:manage" }, async ({ req, user }) => {
  const d = await body(req, z.object({
    referenceFormat: z.string().max(60).refine((s) => /\{SEQ\d?\}/.test(s), "Must include {SEQ5} (or similar)"), allowGuestEnquiries: z.boolean(),
    serviceHours: z.string().max(400), responseGuidance: z.string().max(600), escalationText: z.string().max(600), disclaimer: z.string().max(600),
    contactEmail: z.string().email(), contactPhone: z.string().max(40), address: z.string().max(300), senderName: z.string().max(80),
  }));
  for (const [key, value] of Object.entries(d)) {
    if (!(key in DEFAULT_SETTINGS)) continue;
    const ex = await db.findOne("settings", { key });
    if (ex) await db.update("settings", ex._id, { value, updatedBy: user.id }); else await db.insert("settings", { key, value, updatedBy: user.id });
  }
  await audit(user.id, "settings.update", "settings", undefined, { keys: Object.keys(d) });
  return ok(await getSettings());
});

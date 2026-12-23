import { route, ok, fail } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route<{ slug: string }>({}, async ({ params }) => { const d = await db.findOne("drugs", { slug: params.slug }); return d ? ok(d) : fail("Not found", 404); });

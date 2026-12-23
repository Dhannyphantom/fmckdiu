import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route({ perm: "community:moderate" }, async () => ok(await db.find("moderationLog", {}, { sort: { timestamp: -1 }, limit: 200 })));

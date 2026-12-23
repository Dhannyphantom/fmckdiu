import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route({ perm: "comms:manage" }, async () => ok(await db.find("deliveryLogs", {}, { sort: { sentAt: -1 }, limit: 200 })));

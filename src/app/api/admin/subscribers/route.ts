import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route({ perm: "comms:manage" }, async () => ok((await db.find("subscribers", {}, { sort: { createdAt: -1 } })).map(({ unsubscribeToken: _t, ...s }) => s)));

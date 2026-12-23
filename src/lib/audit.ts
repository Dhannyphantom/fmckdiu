import { db } from "./db";

export async function audit(
  actorId: string | null, action: string, resourceType: string, resourceId?: string, metadata: object = {},
) {
  await db.insert("auditLogs", { actorId, action, resourceType, resourceId, metadata, timestamp: new Date().toISOString() });
}

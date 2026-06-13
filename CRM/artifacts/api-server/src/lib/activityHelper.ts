import { ActivityLog, Notification } from "./mongodb";
import type { Types } from "mongoose";

export async function logActivity(
  userId: string | Types.ObjectId | null,
  action: string,
  entityType: string,
  description: string,
  entityId?: string
) {
  try {
    await ActivityLog.create({
      userId: userId || undefined,
      action,
      entityType,
      entityId: entityId || undefined,
      description,
    });
  } catch {
    // Non-critical — don't throw
  }
}

export async function createNotification(
  userId: string | Types.ObjectId,
  title: string,
  message: string,
  type: string,
  actionUrl?: string
) {
  try {
    await Notification.create({
      userId,
      title,
      message,
      type,
      isRead: false,
      actionUrl: actionUrl || undefined,
    });
  } catch {
    // Non-critical
  }
}

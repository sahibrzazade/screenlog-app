"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getUserContext } from "@/lib/supabase/auth";
import { getNotifications, type NotificationsPage } from "@/lib/notifications";

const timestampSchema = z.iso.datetime({ offset: true });
const cursorSchema = z.object({ createdAt: timestampSchema, id: z.uuid() });

/** "Show more" on the notifications page: the page after `cursor`. */
export const loadMoreNotifications = async (cursor: unknown): Promise<NotificationsPage> => {
  const parsed = cursorSchema.safeParse(cursor);
  if (!parsed.success) {
    throw new Error("Invalid cursor");
  }

  const { supabase, user } = await getUserContext();
  if (!user) {
    throw new Error("You must be logged in to see your notifications.");
  }

  return getNotifications(supabase, user.id, parsed.data);
};

/**
 * Marks the viewer's notifications as read, up to the newest one they have
 * seen: one that arrives while the page is open stays unread.
 */
export const markNotificationsRead = async (newestSeen: unknown): Promise<void> => {
  const parsed = timestampSchema.safeParse(newestSeen);
  if (!parsed.success) return;

  const { supabase, user } = await getUserContext();
  if (!user) return;

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null)
    .lte("created_at", parsed.data);

  // On failure they simply stay unread until the next visit.
  if (!error) refresh();
};

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * How many notifications the viewer hasn't read, or null if the count can't
 * be read. Kept apart from notifications.ts, whose TMDB code is server-only:
 * the navbar bell calls this in the browser too.
 */
export const getUnreadCount = async (
  supabase: SupabaseClient,
  viewerId: string,
): Promise<number | null> => {
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", viewerId)
    .is("read_at", null);
  return error ? null : count;
};

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUserContext } from "@/lib/supabase/auth";
import { getNotifications } from "@/lib/notifications";
import { NotificationList } from "@/components/notification-list";

export const metadata: Metadata = { title: "Notifications · Screenlog" };

/** What happened to the signed-in user: new followers and likes. Private. */
const NotificationsPage = async () => {
  const { supabase, user } = await getUserContext();

  if (!user) {
    redirect("/login");
  }

  const { items, nextCursor } = await getNotifications(supabase, user.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      {/* The key restarts the list (and marks it read) when a refresh brings a newer item. */}
      <NotificationList key={items[0]?.id} initialItems={items} initialCursor={nextCursor} />
    </main>
  );
};

export default NotificationsPage;

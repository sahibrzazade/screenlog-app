import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { admin, createRlsUser, deleteRlsUsers, guestClient, type RlsUser } from "./helpers";

// Notifications are private to their recipient, and only the triggers on
// follows and review_likes write them (0024).
const logTables = [
  { table: "movie_logs", fk: "movie_log_id", row: { tmdb_movie_id: 603 } },
  { table: "show_logs", fk: "show_log_id", row: { tmdb_show_id: 1396 } },
  { table: "season_logs", fk: "season_log_id", row: { tmdb_show_id: 1396, season_number: 1 } },
] as const;

// Postgres "permission denied": the role has no grant for the operation.
const PERMISSION_DENIED = "42501";

describe("notifications", () => {
  let alice: RlsUser;
  let bob: RlsUser;

  beforeAll(async () => {
    alice = await createRlsUser();
    bob = await createRlsUser();
  });

  afterAll(async () => {
    await deleteRlsUsers(alice, bob);
  });

  beforeEach(async () => {
    const ids = [alice.id, bob.id];
    // Their notifications go with them.
    await admin.from("follows").delete().in("follower_id", ids);
    for (const { table } of logTables) {
      await admin.from(table).delete().in("user_id", ids);
    }
  });

  /** Every notification between the two users, read past RLS. */
  const allNotifications = async () => {
    const { data, error } = await admin
      .from("notifications")
      .select("id, user_id, actor_id, kind, read_at")
      .in("user_id", [alice.id, bob.id]);
    if (error) throw error;
    return data;
  };

  const bobFollowsAlice = async () => {
    const { error } = await bob.client
      .from("follows")
      .insert({ follower_id: bob.id, following_id: alice.id });
    if (error) throw error;
    const [notification] = await allNotifications();
    return notification;
  };

  it("notifies the followed user, and takes it back on unfollow", async () => {
    await bobFollowsAlice();
    expect(await allNotifications()).toEqual([
      expect.objectContaining({
        user_id: alice.id,
        actor_id: bob.id,
        kind: "follow",
        read_at: null,
      }),
    ]);

    await bob.client.from("follows").delete().eq("follower_id", bob.id);
    expect(await allNotifications()).toEqual([]);
  });

  it.each(logTables)(
    "notifies the reviewer of a like on $table, and takes it back on unlike",
    async ({ table, fk, row }) => {
      const { data: log } = await admin
        .from(table)
        .insert({ ...row, user_id: alice.id, rating: 4, review: "Great." })
        .select("id")
        .single();

      const { error } = await bob.client
        .from("review_likes")
        .insert({ user_id: bob.id, [fk]: log!.id });
      expect(error).toBeNull();
      expect(await allNotifications()).toEqual([
        expect.objectContaining({
          user_id: alice.id,
          actor_id: bob.id,
          kind: "review_like",
          read_at: null,
        }),
      ]);

      await bob.client.from("review_likes").delete().eq("user_id", bob.id);
      expect(await allNotifications()).toEqual([]);
    },
  );

  it("shows a notification to its recipient only", async () => {
    const { id } = await bobFollowsAlice();

    const own = await alice.client.from("notifications").select("id");
    expect(own.data).toEqual([{ id }]);

    // Bob caused it, but it isn't his.
    const actor = await bob.client.from("notifications").select("id");
    expect(actor.error).toBeNull();
    expect(actor.data).toEqual([]);

    const guest = await guestClient().from("notifications").select("id");
    expect(guest.error?.code).toBe(PERMISSION_DENIED);
  });

  it("lets only the recipient mark a notification as read", async () => {
    await bobFollowsAlice();
    const read_at = new Date().toISOString();

    await bob.client.from("notifications").update({ read_at }).eq("user_id", alice.id);
    expect((await allNotifications())[0].read_at).toBeNull();

    const own = await alice.client
      .from("notifications")
      .update({ read_at })
      .eq("user_id", alice.id);
    expect(own.error).toBeNull();
    expect((await allNotifications())[0].read_at).not.toBeNull();
  });

  it("does not let anyone forge, rewrite or delete a notification", async () => {
    const { id } = await bobFollowsAlice();

    const forged = await bob.client
      .from("notifications")
      .insert({ user_id: alice.id, actor_id: bob.id, kind: "follow" });
    expect(forged.error?.code).toBe(PERMISSION_DENIED);

    // Even the recipient may only change read_at.
    const rewritten = await alice.client
      .from("notifications")
      .update({ actor_id: alice.id })
      .eq("id", id);
    expect(rewritten.error?.code).toBe(PERMISSION_DENIED);

    const deleted = await alice.client.from("notifications").delete().eq("id", id);
    expect(deleted.error?.code).toBe(PERMISSION_DENIED);

    expect(await allNotifications()).toEqual([
      expect.objectContaining({ id, user_id: alice.id, actor_id: bob.id }),
    ]);
  });
});

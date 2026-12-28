"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  toggleFollow,
  type ToggleFollowState,
} from "@/app/user/[username]/actions";
import { catchLostConnection, CONNECTION_ERROR } from "@/lib/catch-lost-connection";

const toggle = catchLostConnection(toggleFollow, (state) => ({ ...state, error: CONNECTION_ERROR }));

type FollowButtonProps = {
  targetUserId: string;
  initialFollowing: boolean;
};

// Same shapes as the app's primary/secondary buttons. Both variants carry a
// border and a min width so toggling never shifts the layout.
const BASE_CLASS =
  "inline-flex min-w-24 cursor-pointer items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";
const FOLLOW_CLASS = `${BASE_CLASS} border-transparent bg-accent text-accent-foreground hover:bg-accent-hover`;
const FOLLOWING_CLASS = `${BASE_CLASS} border-border text-foreground hover:bg-surface`;

/**
 * Follow / unfollow toggle. The caller only renders it for signed-in viewers
 * on someone else's profile; the action and the DB check constraint also
 * reject guests and self-follows.
 */
export const FollowButton = ({
  targetUserId,
  initialFollowing,
}: FollowButtonProps) => {
  const [state, formAction, pending] = useActionState<
    ToggleFollowState,
    FormData
  >(toggle, { following: initialFollowing });

  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="targetUserId" value={targetUserId} />
      <input type="hidden" name="following" value={String(state.following)} />
      <button
        type="submit"
        disabled={pending}
        aria-pressed={state.following}
        className={state.following ? FOLLOWING_CLASS : FOLLOW_CLASS}
      >
        {state.following ? "Following" : "Follow"}
      </button>
    </form>
  );
};

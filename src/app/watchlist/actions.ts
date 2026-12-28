"use server";

import { revalidatePath } from "next/cache";
import { getUserContext } from "@/lib/supabase/auth";
import { watchlistToggleSchema } from "@/lib/validation/watchlist";

export type ToggleWatchlistState = { inWatchlist: boolean; error?: string };

const UNIQUE_VIOLATION = "23505";

/** The watchlist is shown on the profile and its see-all page (/watchlist only redirects). */
const revalidateWatchlistPages = () => {
  revalidatePath("/user/[username]", "page");
  revalidatePath("/user/[username]/watchlist", "page");
};

export const toggleWatchlist = async (
  prevState: ToggleWatchlistState,
  formData: FormData,
): Promise<ToggleWatchlistState> => {
  const parsed = watchlistToggleSchema.safeParse({
    tmdbId: formData.get("tmdbId"),
    mediaType: formData.get("mediaType"),
    inWatchlist: formData.get("inWatchlist"),
  });

  if (!parsed.success) {
    return { ...prevState, error: "Invalid input" };
  }

  const { supabase, user } = await getUserContext();

  if (!user) {
    return {
      ...prevState,
      error: "You must be logged in to use your watchlist.",
    };
  }

  const { tmdbId, mediaType, inWatchlist } = parsed.data;

  if (inWatchlist) {
    const { error } = await supabase
      .from("watchlist")
      .delete()
      .eq("user_id", user.id)
      .eq("tmdb_id", tmdbId)
      .eq("media_type", mediaType);

    if (error) {
      return {
        ...prevState,
        error: "Failed to update your watchlist. Please try again.",
      };
    }

    revalidateWatchlistPages();
    revalidatePath(
      mediaType === "movie" ? `/movie/${tmdbId}` : `/tv/${tmdbId}`,
    );
    return { inWatchlist: false };
  }

  const { error } = await supabase
    .from("watchlist")
    .insert({ user_id: user.id, tmdb_id: tmdbId, media_type: mediaType });

  // Already there (e.g. a retry after the first response got lost): the desired
  // end state already holds, so treat it as success.
  if (error && error.code !== UNIQUE_VIOLATION) {
    return {
      ...prevState,
      error: "Failed to update your watchlist. Please try again.",
    };
  }

  revalidateWatchlistPages();
  revalidatePath(mediaType === "movie" ? `/movie/${tmdbId}` : `/tv/${tmdbId}`);
  return { inWatchlist: true };
};

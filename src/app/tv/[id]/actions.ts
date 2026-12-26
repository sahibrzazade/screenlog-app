"use server";

import {
  clearLogField,
  deleteLog,
  parseSeasonNumber,
  parseTmdbId,
  saveLog,
  saveRating,
  saveWatchForm,
  toggleWatched,
  type LogTarget,
  type MutationState,
  type RatingState,
  type WatchedState,
} from "@/lib/logs/mutations";
import { watchedDateInput } from "@/lib/validation/log-fields";
import { showLogSchema } from "@/lib/validation/show-log";
import { seasonLogSchema } from "@/lib/validation/season-log";
import { ratingSchema } from "@/lib/validation/rating";

export type LogShowFormState = MutationState;
export type SetShowRatingState = RatingState;
export type ToggleShowWatchedState = WatchedState;
export type ClearShowLogFieldState = MutationState;
export type DeleteShowLogFormState = MutationState;

export type LogSeasonFormState = MutationState;
export type SetSeasonRatingState = RatingState;
export type ToggleSeasonWatchedState = WatchedState;
export type ClearSeasonLogFieldState = MutationState;
export type DeleteSeasonLogFormState = MutationState;

const showTarget = (tmdbShowId: number): LogTarget => ({
  table: "show_logs",
  match: { tmdb_show_id: tmdbShowId },
  revalidate: `/tv/${tmdbShowId}`,
  entity: "show",
});

const seasonTarget = (tmdbShowId: number, seasonNumber: number): LogTarget => ({
  table: "season_logs",
  match: { tmdb_show_id: tmdbShowId, season_number: seasonNumber },
  revalidate: `/tv/${tmdbShowId}`,
  entity: "season",
});

/* --------------------------------- shows ---------------------------------- */

// Saves the review, date and completed/dropped status (the "I dropped this
// show" checkbox). Rating is set separately (see setShowRating) so that
// clicking a star saves immediately without requiring this form to be
// submitted.
export const logShow = async (
  _prevState: LogShowFormState,
  formData: FormData,
): Promise<LogShowFormState> => {
  const parsed = showLogSchema.safeParse({
    tmdbShowId: formData.get("tmdbShowId"),
    review: formData.get("review"),
    watchedDate: watchedDateInput(formData),
    status: formData.get("dropped") === "on" ? "dropped" : "completed",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  return saveLog(
    showTarget(parsed.data.tmdbShowId),
    formData.get("logId"),
    parsed.data.review ?? null,
    parsed.data.watchedDate,
    { status: parsed.data.status },
  );
};

export const setShowRating = async (
  prevState: SetShowRatingState,
  formData: FormData,
): Promise<SetShowRatingState> => {
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) {
    return { rating: prevState.rating, error: "Invalid show." };
  }

  const parsedRating = ratingSchema.safeParse(formData.get("rating"));
  if (!parsedRating.success) {
    return { rating: prevState.rating, error: "Invalid rating." };
  }

  return saveRating(showTarget(tmdbShowId), formData.get("logId"), parsedRating.data, prevState.rating);
};

export const toggleShowWatched = async (
  _prevState: ToggleShowWatchedState,
  formData: FormData,
): Promise<ToggleShowWatchedState> => {
  const currentlyWatched = formData.get("isWatched") === "true";
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) {
    return { isWatched: currentlyWatched, error: "Invalid show." };
  }

  return toggleWatched(showTarget(tmdbShowId), currentlyWatched);
};

export const clearShowLogField = async (
  _prevState: ClearShowLogFieldState,
  formData: FormData,
): Promise<ClearShowLogFieldState> => {
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) return { error: "Invalid show." };

  const field = formData.get("field");
  if (field !== "rating" && field !== "review") return { error: "Invalid field." };

  return clearLogField(showTarget(tmdbShowId), formData.get("logId"), field);
};

export const deleteShowLog = async (
  _prevState: DeleteShowLogFormState,
  formData: FormData,
): Promise<DeleteShowLogFormState> => {
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) return { error: "Invalid show." };

  return deleteLog(showTarget(tmdbShowId), formData.get("logId"));
};

/* -------------------------------- seasons -------------------------------- */

// Saves the review + watched date only. Rating is set separately (see
// setSeasonRating) so that clicking a star saves immediately without
// requiring this form to be submitted.
export const logSeason = async (
  _prevState: LogSeasonFormState,
  formData: FormData,
): Promise<LogSeasonFormState> => {
  const parsed = seasonLogSchema.safeParse({
    tmdbShowId: formData.get("tmdbShowId"),
    seasonNumber: formData.get("seasonNumber"),
    review: formData.get("review"),
    watchedDate: watchedDateInput(formData),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  return saveWatchForm(
    seasonTarget(parsed.data.tmdbShowId, parsed.data.seasonNumber),
    formData,
    parsed.data.review ?? null,
    parsed.data.watchedDate,
  );
};

export const setSeasonRating = async (
  prevState: SetSeasonRatingState,
  formData: FormData,
): Promise<SetSeasonRatingState> => {
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) {
    return { rating: prevState.rating, error: "Invalid show." };
  }

  const seasonNumber = parseSeasonNumber(formData.get("seasonNumber"));
  if (seasonNumber === null) {
    return { rating: prevState.rating, error: "Invalid season." };
  }

  const parsedRating = ratingSchema.safeParse(formData.get("rating"));
  if (!parsedRating.success) {
    return { rating: prevState.rating, error: "Invalid rating." };
  }

  return saveRating(
    seasonTarget(tmdbShowId, seasonNumber),
    formData.get("logId"),
    parsedRating.data,
    prevState.rating,
  );
};

export const toggleSeasonWatched = async (
  _prevState: ToggleSeasonWatchedState,
  formData: FormData,
): Promise<ToggleSeasonWatchedState> => {
  const currentlyWatched = formData.get("isWatched") === "true";
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) {
    return { isWatched: currentlyWatched, error: "Invalid show." };
  }

  const seasonNumber = parseSeasonNumber(formData.get("seasonNumber"));
  if (seasonNumber === null) {
    return { isWatched: currentlyWatched, error: "Invalid season." };
  }

  return toggleWatched(seasonTarget(tmdbShowId, seasonNumber), currentlyWatched);
};

export const clearSeasonLogField = async (
  _prevState: ClearSeasonLogFieldState,
  formData: FormData,
): Promise<ClearSeasonLogFieldState> => {
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) return { error: "Invalid show." };

  const seasonNumber = parseSeasonNumber(formData.get("seasonNumber"));
  if (seasonNumber === null) return { error: "Invalid season." };

  const field = formData.get("field");
  if (field !== "rating" && field !== "review") return { error: "Invalid field." };

  return clearLogField(seasonTarget(tmdbShowId, seasonNumber), formData.get("logId"), field);
};

export const deleteSeasonLog = async (
  _prevState: DeleteSeasonLogFormState,
  formData: FormData,
): Promise<DeleteSeasonLogFormState> => {
  const tmdbShowId = parseTmdbId(formData.get("tmdbShowId"));
  if (tmdbShowId === null) return { error: "Invalid show." };

  const seasonNumber = parseSeasonNumber(formData.get("seasonNumber"));
  if (seasonNumber === null) return { error: "Invalid season." };

  return deleteLog(seasonTarget(tmdbShowId, seasonNumber), formData.get("logId"));
};

import { z } from "zod";

/** Shared "optional written review" field: trimmed, capped, "" → undefined. */
export const reviewField = z
  .string()
  .trim()
  .max(2000)
  .transform((value) => (value.length > 0 ? value : undefined));

/**
 * Shared "watched date" field: an ISO `YYYY-MM-DD` string, not in the future,
 * or null for a log without a date (migration 0023). `label` only tweaks the
 * future-date error message ("Watched date" for movies/seasons, "Date
 * finished" for shows).
 */
export const watchedDateField = (label = "Watched date") =>
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
    .refine(
      (date) => new Date(date) <= new Date(),
      `${label} can't be in the future`,
    )
    .nullable();

/**
 * The log form's raw watched date: the date input's value when its "Add to
 * diary" checkbox is ticked, otherwise null (the user left the date out). A
 * ticked box with no date reads as "", so the schema rejects it instead of
 * saving the log undated.
 */
export const watchedDateInput = (formData: FormData): FormDataEntryValue | null =>
  formData.get("hasWatchedDate") === "on" ? (formData.get("watchedDate") ?? "") : null;

/**
 * A chapter section is 1.5 screens tall and its content (the "stage") sticks
 * to the viewport while it scrolls through. Of that scroll, the first screen
 * moves the poster scene into the chapter's layout (the stage scrolls in
 * meanwhile) and the last half screen holds it still with the stage pinned,
 * so the copy can be read and the card animations play.
 */
export const CHAPTER_SECTION = "relative h-[150svh]";
export const CHAPTER_STAGE = "sticky top-0 flex min-h-svh items-center";

/**
 * The scroll range for a card's own animation (a scrubbed ScrollTrigger on
 * the section): it starts as the stage settles and ends just before the
 * hold does, so it plays while the scene stands still.
 */
export const CARD_SCROLL = { start: "top 40%", end: "top -40%" } as const;

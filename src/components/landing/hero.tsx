import Link from "next/link";

/**
 * Landing hero. Plain server-rendered HTML so the headline is the LCP
 * element; the 3D poster scene and animations layer on top later.
 */
export const Hero = () => (
  <section data-chapter="0" className="relative flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden border-b border-border">
    <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />

    <div className="relative mx-auto w-full max-w-5xl px-4 py-24">
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
          Movie &amp; TV diary
        </p>
        <h1 data-hero-headline className="mt-4 text-5xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl">
          Every movie. Every show. Every season.
        </h1>
        <p className="mt-6 text-lg text-pretty text-muted-foreground">
          Log what you watch, rate it in half stars, give every season its own
          score, and keep a diary of everything you&apos;ve seen.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Start logging
          </Link>
          <Link
            href="/discover"
            className="inline-flex min-h-11 items-center rounded-md border border-border bg-surface px-5 font-medium text-foreground transition-colors hover:bg-surface-elevated"
          >
            Browse titles
          </Link>
        </div>

        <p className="mt-6 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:text-accent-hover">
            Log in
          </Link>
        </p>
      </div>
    </div>
  </section>
);

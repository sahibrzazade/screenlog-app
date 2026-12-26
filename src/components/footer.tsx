import Image from "next/image";

export const Footer = () => (
  // Same translucent bar as the navbar, so the landing page's fixed poster
  // scene never shows through behind the footer text.
  <footer className="mt-auto border-t border-border bg-background/90 backdrop-blur-sm">
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-8 text-center">
      {/* Logos are dimmed, text is not: dimmed text fails WCAG contrast. */}
      <div className="flex flex-col items-center gap-1.5">
        <Image
          src="/screenlog-brand-assets/02-logo/screenlog-logo-dark-trimmed.png"
          alt="Screenlog"
          width={1763}
          height={349}
          className="h-6 w-auto opacity-70"
        />
        <p className="text-sm text-muted-foreground">Track what you watch.</p>
      </div>

      <a
        href="https://www.themoviedb.org"
        target="_blank"
        rel="noreferrer"
        className="group flex flex-col items-center gap-1.5"
      >
        <Image
          src="/tmdb-logo.svg"
          alt="The Movie Database"
          width={92}
          height={12}
          className="opacity-70 transition-opacity group-hover:opacity-100"
        />
        <span className="text-xs text-muted-foreground transition-colors group-hover:text-foreground">
          This product uses TMDB and the TMDB APIs but is not endorsed,
          certified, or otherwise approved by TMDB.
        </span>
      </a>
    </div>
  </footer>
);

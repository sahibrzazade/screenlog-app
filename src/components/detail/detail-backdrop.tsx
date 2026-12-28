import Image from "next/image";

type DetailBackdropProps = {
  /** Full backdrop URL, or null when the title has no backdrop. */
  url: string | null;
};

/**
 * Cinematic backdrop at the top of a movie/show detail page, hidden on phones.
 * Render it right before a `relative` <main>: the negative bottom margin pulls
 * the page content up over the faded lower part of the image. Without a
 * backdrop nothing renders, so the content keeps its normal position.
 */
export const DetailBackdrop = ({ url }: DetailBackdropProps) => {
  if (!url) return null;

  return (
    <>
      {/* Not next/image's `preload`: that would also fetch it on phones. */}
      <link
        rel="preload"
        as="image"
        href={url}
        media="(min-width: 40rem)"
        fetchPriority="high"
      />
      <div className="relative mx-auto hidden w-full max-w-7xl overflow-hidden sm:-mb-18 sm:block sm:h-80 md:-mb-26 md:h-96 lg:-mb-42 lg:h-112 xl:mask-x-from-85%">
        <Image
          src={url}
          alt=""
          fill
          sizes="(min-width: 1280px) 1280px, 100vw"
          className="object-cover object-[center_25%]"
        />
        {/* Stays near-opaque behind the title block so text is readable on bright images. */}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/85 via-35% to-transparent" />
      </div>
    </>
  );
};

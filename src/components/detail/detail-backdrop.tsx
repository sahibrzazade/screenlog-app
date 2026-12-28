import Image from "next/image";

type DetailBackdropProps = {
  /** Full backdrop URL, or null when the title has no backdrop. */
  url: string | null;
};

/** Cinematic backdrop at the top of a movie/show detail page, hidden on phones. */
export const DetailBackdrop = ({ url }: DetailBackdropProps) => {
  if (!url) return null;

  return (
    <div className="relative mx-auto hidden w-full max-w-7xl overflow-hidden sm:block sm:h-80 md:h-96 lg:h-112 xl:mask-x-from-85%">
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
  );
};

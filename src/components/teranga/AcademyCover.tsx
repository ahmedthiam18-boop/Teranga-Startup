/**
 * Required catalogue cover convention for Academy courses 2–10.
 * Each course must provide its own theme-specific imported image and alt text.
 * Formation 1 remains the unchanged visual reference.
 */
export function AcademyCover({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      className="aspect-[4/3] w-full rounded-lg object-cover"
      loading="lazy"
      width={1280}
      height={960}
    />
  );
}

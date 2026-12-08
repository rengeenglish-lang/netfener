/** An AP mock image (private, access-checked); sized from its stored width and height. */
export function ApImage({ image, className = "" }: { image: { id: string; alt: string; width: number; height: number; src?: string }; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- private, access-checked image route
    <img src={image.src ?? `/ap/image/${image.id}`} alt={image.alt} width={image.width} height={image.height} className={`h-auto max-w-full rounded-lg border bg-white ${className}`} />
  );
}

/** For pages that only know the id (results, marking): the route still checks access. */
export function ApImageById({ id, alt = "" }: { id: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- private, access-checked image route
  return <img src={`/ap/image/${id}`} alt={alt} className="mt-2 h-auto max-w-full rounded-lg border bg-white" loading="lazy" />;
}

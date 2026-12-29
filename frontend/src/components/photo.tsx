import Image, { type ImageProps } from "next/image";

/** Product photos come from the backend already small. Resizing them again would use up the Vercel image quota. */
export default function Photo({ alt, ...props }: ImageProps) {
  return <Image {...props} alt={alt} unoptimized={typeof props.src === "string" && props.src.startsWith("http")} />;
}

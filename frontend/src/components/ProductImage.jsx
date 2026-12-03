
import { useState } from "react";

const FALLBACK_IMAGE =
  "https://placehold.co/600x400?text=Image+Unavailable";

export default function ProductImage({
  src,
  alt = "Product image",
  className = "",
  ...props
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const imageError = !src || failedSrc === src;

  return (
    <img
      src={imageError ? FALLBACK_IMAGE : src}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
}


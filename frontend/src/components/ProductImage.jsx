
import { useEffect, useState } from "react";

const FALLBACK_IMAGE =
  "https://placehold.co/600x400?text=Image+Unavailable";

export default function ProductImage({
  src,
  alt = "Product image",
  className = "",
  ...props
}) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [src]);

  return (
    <img
      src={!src || imageError ? FALLBACK_IMAGE : src}
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
      {...props}
    />
  );
}

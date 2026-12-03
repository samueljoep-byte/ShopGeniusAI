
import { useState } from "react";

const FALLBACK_IMAGE =
  "https://placehold.co/600x400/e2e8f0/64748b?text=Image+Unavailable";

function resolveImageSource(source) {
  if (typeof source === "string") {
    return source.trim();
  }

  if (source && typeof source === "object") {
    return (
      source.url ||
      source.secure_url ||
      source.src ||
      source.path ||
      ""
    );
  }

  return "";
}

export default function ProductImage({
  src,
  alt = "Product image",
  className = "",
  onError,
  ...props
}) {
  const imageSource = resolveImageSource(src);
  const [failedSrc, setFailedSrc] = useState("");

  const hasFailed = !imageSource || failedSrc === imageSource;

  function handleImageError(event) {
    if (imageSource && !hasFailed) {
      setFailedSrc(imageSource);
    }

    onError?.(event);
  }

  return (
    <img
      src={hasFailed ? FALLBACK_IMAGE : imageSource}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={handleImageError}
      {...props}
    />
  );
}

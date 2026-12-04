
import { useState } from "react";

function getCategoryIcon(category = "") {
  const value = String(category).toLowerCase();

  if (value.includes("mobile") || value.includes("phone")) return "📱";
  if (value.includes("laptop") || value.includes("computer")) return "💻";
  if (value.includes("watch")) return "⌚";
  if (value.includes("audio") || value.includes("earbud")) return "🎧";
  if (value.includes("power")) return "🔋";

  return "🔌";
}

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
  category = "",
  className = "",
  onError,
  ...props
}) {
  const imageSource = resolveImageSource(src);
 const [failedImageSource, setFailedImageSource] = useState("");

const failed = !imageSource || failedImageSource === imageSource;
  function handleImageError(event) {
   setFailedImageSource(imageSource);
    onError?.(event);
  }

  function handleImageLoad(event) {
    const { naturalWidth, naturalHeight } = event.currentTarget;

    const isUsable =
      Math.max(naturalWidth, naturalHeight) >= 600 &&
      Math.min(naturalWidth, naturalHeight) >= 320;

    if (!isUsable) {
      setFailedImageSource(imageSource);
    }
  }

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} product illustration`}
        className={`${className} flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100`}
      >
        <span
          className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-slate-100 bg-white text-5xl shadow-sm"
          aria-hidden="true"
        >
          {getCategoryIcon(category)}
        </span>
      </div>
    );
  }

  return (
    <img
      {...props}
      src={imageSource}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onLoad={handleImageLoad}
      onError={handleImageError}
    />
  );
}

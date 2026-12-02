import { useEffect, useState } from "react";

function getCategoryIcon(category = "") {
  const value = String(category).toLowerCase();
  if (value.includes("mobile") || value.includes("phone")) return "📱";
  if (value.includes("laptop") || value.includes("computer")) return "💻";
  if (value.includes("watch")) return "⌚";
  if (value.includes("audio") || value.includes("earbud")) return "🎧";
  return "🔌";
}

export default function ProductImage({
  src,
  alt = "Product image",
  category = "",
  className = "",
  ...props
}) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} image unavailable`}
        className={`${className} flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100`}
      >
        <span
          className="flex h-20 w-20 items-center justify-center rounded-3xl border border-slate-100 bg-white text-5xl shadow-sm"
          aria-hidden="true"
        >
          {getCategoryIcon(category)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onLoad={(event) => {
        const { naturalWidth, naturalHeight } = event.currentTarget;
        const isHd =
          Math.max(naturalWidth, naturalHeight) >= 720 &&
          Math.min(naturalWidth, naturalHeight) >= 480;
        if (!isHd) setFailed(true);
      }}
      onError={() => setFailed(true)}
      decoding="async"
      {...props}
    />
  );
}

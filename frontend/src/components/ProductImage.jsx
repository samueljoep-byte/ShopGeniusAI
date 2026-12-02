import { useEffect, useState } from "react";

function getCategoryIcon(category = "") {
  const value = String(category).toLowerCase();
  if (value.includes("mobile") || value.includes("phone")) return "📱";
  if (value.includes("laptop") || value.includes("computer")) return "💻";
  if (value.includes("watch")) return "⌚";
  if (value.includes("audio") || value.includes("earbud")) return "🎧";
  if (value.includes("power")) return "🔋";
  return "🔌";
}

export default function ProductImage({ src, alt = "Product image", category = "", className = "", ...props }) {
  const [failed, setFailed] = useState(!src);

  useEffect(() => setFailed(!src), [src]);

  if (failed) {
    return (
      <div role="img" aria-label={`${alt} product illustration`} className={`${className} flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100`}>
        <span className="flex h-24 w-24 items-center justify-center rounded-[2rem] border border-slate-100 bg-white text-5xl shadow-sm" aria-hidden="true">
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
      decoding="async"
      onLoad={(event) => {
        const { naturalWidth, naturalHeight } = event.currentTarget;
        const isUsable = Math.max(naturalWidth, naturalHeight) >= 600 && Math.min(naturalWidth, naturalHeight) >= 320;
        if (!isUsable) setFailed(true);
      }}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}

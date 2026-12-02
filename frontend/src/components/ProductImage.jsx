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
        aria-label={`${alt} photo coming soon`}
        className={`${className} flex flex-col items-center justify-center gap-2 bg-white text-slate-300`}
      >
        <span className="text-5xl" aria-hidden="true">{getCategoryIcon(category)}</span>
        <span className="text-xs font-medium tracking-wide text-slate-400">PHOTO COMING SOON</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onLoad={(event) => {\n        const { naturalWidth, naturalHeight } = event.currentTarget;\n        const isHd = Math.max(naturalWidth, naturalHeight) >= 720 && Math.min(naturalWidth, naturalHeight) >= 480;\n        if (!isHd) setFailed(true);\n      }}\n      onError={() => setFailed(true)}\n      decoding="async"
      {...props}
    />
  );
}

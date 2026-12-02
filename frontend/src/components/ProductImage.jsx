import { useEffect, useState } from "react";

const FALLBACK_IMAGES = {
  mobile:
    "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9?auto=format&fit=crop&w=900&q=85",
  laptop:
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85",
  gadget:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
};

function getFallbackImage(category = "") {
  const value = String(category).toLowerCase();
  if (value.includes("mobile") || value.includes("phone")) return FALLBACK_IMAGES.mobile;
  if (value.includes("laptop") || value.includes("computer")) return FALLBACK_IMAGES.laptop;
  return FALLBACK_IMAGES.gadget;
}

function getFallbackIcon(category = "") {
  const value = String(category).toLowerCase();
  if (value.includes("mobile") || value.includes("phone")) return "📱";
  if (value.includes("laptop") || value.includes("computer")) return "💻";
  return "🎧";
}

export default function ProductImage({
  src,
  alt = "Product image",
  category = "",
  className = "",
  ...props
}) {
  const [useFallback, setUseFallback] = useState(!src);
  const [fallbackFailed, setFallbackFailed] = useState(false);
  const fallbackSrc = getFallbackImage(category);

  useEffect(() => {
    setUseFallback(!src);
    setFallbackFailed(false);
  }, [src, category]);

  if (fallbackFailed) {
    return (
      <div
        role="img"
        aria-label={`${alt} image unavailable`}
        className={`${className} flex items-center justify-center rounded-lg bg-slate-100 text-5xl`}
      >
        {getFallbackIcon(category)}
      </div>
    );
  }

  return (
    <img
      src={useFallback ? fallbackSrc : src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (!useFallback) setUseFallback(true);
        else setFallbackFailed(true);
      }}
      {...props}
    />
  );
}

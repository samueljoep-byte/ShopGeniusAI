import ProductImage from "./ProductImage";
import { useState } from "react";
import api from "../services/api";

export default function ProductImagePicker({ productName, onSelect }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("");

  async function searchImages() {
    if (!productName.trim()) {
      setError("Enter a product name first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setImages([]);
      setSelected("");

      const response = await api.get("/products/images/search", {
        params: { q: productName }
      });

      setImages(response.data.data || []);

      if (!response.data.data?.length) {
        setError("No photos found. Try a different search name.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to search photos."
      );
    } finally {
      setLoading(false);
    }
  }

  function chooseImage(image) {
    setSelected(image.imageUrl);

    onSelect({
      image: image.imageUrl,
      imageAttribution: {
        photographer: image.photographer,
        license: image.license,
        licenseUrl: image.licenseUrl,
        sourceUrl: image.pageUrl
      }
    });
  }

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Find real product photos</h3>
          <p className="text-sm text-gray-500">
            Search Wikimedia Commons
          </p>
        </div>

        <button
          type="button"
          onClick={searchImages}
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search Photos"}
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {images.map((image, index) => (
            <button
              type="button"
              key={`${image.imageUrl}-${index}`}
              onClick={() => chooseImage(image)}
              className={`overflow-hidden rounded-lg border-2 text-left ${
                selected === image.imageUrl
                  ? "border-indigo-600"
                  : "border-gray-200"
              }`}
            >
              <ProductImage
  src={image.imageUrl}
  alt={image.title}
  className="h-32 w-full bg-gray-100 object-contain"
  loading="lazy"
/>

              <div className="p-2">
                <p className="text-xs font-medium">
                  {selected === image.imageUrl ? "Selected" : "Choose"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {image.license}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


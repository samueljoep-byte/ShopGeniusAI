export function getStockStatus(stock, threshold = 10) {
  if (stock === 0) {
    return {
      label: "Out of stock",
      className: "bg-red-100 text-red-700",
    };
  }

  if (stock <= threshold) {
    return {
      label: "Low stock",
      className: "bg-orange-100 text-orange-700",
    };
  }

  return {
    label: "In stock",
    className: "bg-green-100 text-green-700",
  };
}

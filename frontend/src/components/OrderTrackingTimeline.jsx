
const steps = [
  "placed",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

const labels = {
  placed: "Order Placed",
  confirmed: "Order Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Order Cancelled",
};

function OrderTrackingTimeline({ order }) {
  const history = order.statusHistory || [];
  const currentStatus = order.orderStatus;

  const currentIndex = steps.indexOf(currentStatus);
  const isCancelled = currentStatus === "cancelled";

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getHistory = (status) =>
    history.find((item) => item.status === status);

  if (isCancelled) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <h2 className="text-xl font-bold text-red-700">
          Order Cancelled
        </h2>

        <p className="mt-2 text-sm text-red-600">
          This order has been cancelled.
        </p>

        {getHistory("cancelled") && (
          <p className="mt-3 text-xs text-gray-600">
            {formatDate(getHistory("cancelled").updatedAt)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-xl font-bold text-gray-900">
        Track Your Order
      </h2>

      <div className="space-y-6">
        {steps.map((status, index) => {
          const completed =
            currentIndex >= 0 && index <= currentIndex;

          const event = getHistory(status);

          return (
            <div key={status} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-white ${
                    completed
                      ? "bg-green-600"
                      : "bg-gray-300"
                  }`}
                >
                  {completed ? "✓" : index + 1}
                </div>

                {index !== steps.length - 1 && (
                  <div
                    className={`mt-1 min-h-10 w-1 ${
                      completed && index < currentIndex
                        ? "bg-green-500"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>

              <div className="pb-4">
                <h3
                  className={`font-semibold ${
                    completed
                      ? "text-green-700"
                      : "text-gray-500"
                  }`}
                >
                  {labels[status]}
                </h3>

                {event && (
                  <>
                    <p className="mt-1 text-sm text-gray-500">
                      {event.note || labels[status]}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(event.updatedAt)}
                    </p>
                  </>
                )}

                {!event && completed && (
                  <p className="mt-1 text-xs text-gray-400">
                    Completed
                  </p>
                )}

                {!completed && (
                  <p className="mt-1 text-xs text-gray-400">
                    Pending
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OrderTrackingTimeline;


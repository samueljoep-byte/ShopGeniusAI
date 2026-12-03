
import { useEffect, useState } from "react";
import {
  getCustomers,
  getCustomerDetails,
} from "../services/adminCustomerService";

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN");
};

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch customers whenever search or page changes.
  useEffect(() => {
    let cancelled = false;

    async function fetchCustomers() {
      try {
        setError("");

        const data = await getCustomers({
          search,
          page,
          limit: 10,
        });

        if (cancelled) return;

        setCustomers(data.customers || []);
        setPagination(data.pagination || {});
      } catch (err) {
        if (cancelled) return;

        setError(
          err.response?.data?.message ||
            "Unable to load customers."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchCustomers();

    return () => {
      cancelled = true;
    };
  }, [search, page]);

  // Load details for the selected customer.
  const openCustomer = async (id) => {
    try {
      setError("");
      setDetailsLoading(true);
      setSelectedCustomer(null);

      const data = await getCustomerDetails(id);

      setSelectedCustomer(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load customer details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSearch = (value) => {
    setLoading(true);
    setSearch(value);
    setPage(1);
    setSelectedCustomer(null);
  };

  const handlePageChange = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
    setSelectedCustomer(null);
  };

  const totalPages = pagination.totalPages || 1;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Customer Management
        </h1>

        <p className="mt-2 text-gray-500">
          View customers and their order history.
        </p>

        <div className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
          <input
            type="search"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search by customer name or email..."
            aria-label="Search customers"
            className="w-full rounded-lg border px-4 py-3 outline-none focus:border-indigo-500"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-red-600"
          >
            {error}
          </p>
        )}

        <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Email</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Order Value</th>
                <th className="p-4">Joined</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-6 text-center">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="p-6 text-center text-gray-500"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer._id} className="border-t">
                    <td className="p-4 font-medium">
                      {customer.name}
                    </td>

                    <td className="p-4">{customer.email}</td>

                    <td className="p-4">
                      {customer.totalOrders ?? 0}
                    </td>

                    <td className="p-4">
                      {currency(customer.totalOrderValue)}
                    </td>

                    <td className="p-4">
                      {formatDate(customer.createdAt)}
                    </td>

                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => openCustomer(customer._id)}
                        disabled={detailsLoading}
                        className="rounded-lg bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          <div className="flex items-center justify-between border-t p-4">
            <span className="text-sm text-gray-500">
              Total customers: {pagination.totalCustomers || 0}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => handlePageChange(page - 1)}
                className="rounded border px-3 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm">
                Page {pagination.currentPage || page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => handlePageChange(page + 1)}
                className="rounded border px-3 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {detailsLoading && (
          <p className="mt-6 text-center text-gray-500">
            Loading customer details...
          </p>
        )}

        {selectedCustomer && (
          <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">
                Customer Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg border px-3 py-2 text-sm"
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-semibold">
                  {selectedCustomer.customer.name}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-semibold">
                  {selectedCustomer.customer.email}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Joined</p>
                <p className="font-semibold">
                  {formatDate(selectedCustomer.customer.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Total Orders</p>
                <p className="font-semibold">
                  {selectedCustomer.statistics.totalOrders}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Total Order Value
                </p>
                <p className="font-semibold">
                  {currency(
                    selectedCustomer.statistics.totalOrderValue
                  )}
                </p>
              </div>
            </div>

            <h3 className="mb-3 mt-8 font-bold">Order History</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Payment</th>
                    <th className="p-3">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {(selectedCustomer.orders || []).map((order) => (
                    <tr key={order._id} className="border-t">
                      <td className="p-3">
                        {order._id.slice(-8)}
                      </td>

                      <td className="p-3">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="p-3 capitalize">
                        {order.orderStatus}
                      </td>

                      <td className="p-3 capitalize">
                        {order.paymentStatus}
                      </td>

                      <td className="p-3">
                        {currency(order.total)}
                      </td>
                    </tr>
                  ))}

                  {(!selectedCustomer.orders ||
                    selectedCustomer.orders.length === 0) && (
                    <tr>
                      <td
                        colSpan="5"
                        className="p-4 text-center text-gray-500"
                      >
                        This customer has not placed any orders.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


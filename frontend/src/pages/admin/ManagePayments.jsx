import { useEffect, useState, useCallback } from "react";
import {
  CreditCard,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  IndianRupee,
  Filter,
  X,
  CheckCircle,
  Clock,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { getAdminPayments } from "../../services/adminService.js";

const PAGE_SIZE = 10;

const statusConfig = {
  Paid: {
    label: "Paid",
    className: "bg-green-400/10 text-green-400 border-green-400/20",
    icon: CheckCircle,
  },
  Pending: {
    label: "Pending",
    className: "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
    icon: Clock,
  },
  Failed: {
    label: "Failed",
    className: "bg-red-400/10 text-red-400 border-red-400/20",
    icon: XCircle,
  },
  Refunded: {
    label: "Refunded",
    className: "bg-blue-400/10 text-blue-400 border-blue-400/20",
    icon: RotateCcw,
  },
};

const ManagePayments = () => {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPayments: 0,
    pageSize: PAGE_SIZE,
  });

  const [summary, setSummary] = useState({ totalRevenue: 0, totalTransactions: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminPayments({
        page,
        limit: PAGE_SIZE,
        search,
        status,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to fetch payments");
      }

      setPayments(response.data.payments || []);
      setPagination(response.data.pagination);
      setSummary(response.data.summary || { totalRevenue: 0, totalTransactions: 0 });
    } catch (err) {
      console.error("Fetch payments error:", err);
      setError(
        err.response?.data?.message || err.message || "Unable to load payments"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const delay = setTimeout(() => fetchPayments(), 350);
    return () => clearTimeout(delay);
  }, [fetchPayments]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount) => {
    if (!amount) return "₹0";
    // Razorpay stores amounts in paise; if amount > 10000, it's likely in paise
    const inRupees = amount > 10000 ? amount / 100 : amount;
    return `₹${Number(inRupees).toLocaleString("en-IN")}`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-yellow-400">PAYMENT MANAGEMENT</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Manage Payments</h1>
        <p className="mt-2 text-sm text-slate-400">
          Track all transactions and revenue on SkillBridge.
        </p>
      </section>

      {/* Summary Cards */}
      <section className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-400/10 text-green-400">
              <IndianRupee size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Total Revenue</p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                {loading ? "..." : `₹${Number(summary.totalRevenue).toLocaleString("en-IN")}`}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-400">
              <CreditCard size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Total Transactions</p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                {loading ? "..." : pagination.totalPayments}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by student name, email, or transaction ID..."
            className="w-full rounded-xl border border-white/10 bg-[#111A2E] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-yellow-400/50"
          />
          {search && (
            <button
              onClick={() => handleSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111A2E] px-4">
          <Filter size={16} className="text-slate-500" />
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="bg-transparent py-3 text-sm text-white outline-none"
          >
            <option value="all" className="bg-[#111A2E]">All Status</option>
            <option value="Paid" className="bg-[#111A2E]">Paid</option>
            <option value="Pending" className="bg-[#111A2E]">Pending</option>
            <option value="Failed" className="bg-[#111A2E]">Failed</option>
            <option value="Refunded" className="bg-[#111A2E]">Refunded</option>
          </select>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 text-sm text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Payments Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
        <div className="border-b border-white/10 p-5">
          <h2 className="font-semibold text-white">Payment Records</h2>
          <p className="mt-1 text-xs text-slate-500">
            Showing {payments.length} of {pagination.totalPayments} records
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw size={28} className="animate-spin text-yellow-400" />
            <p className="mt-4 text-sm text-slate-400">Loading payments...</p>
          </div>
        ) : payments.length === 0 ? (
          <div className="py-20 text-center">
            <CreditCard size={38} className="mx-auto text-slate-600" />
            <p className="mt-4 font-medium text-white">No payment records found</p>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="border-b border-white/10 bg-[#14243B]">
                  <tr className="text-xs uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4 font-medium">Student</th>
                    <th className="px-6 py-4 font-medium">Courses</th>
                    <th className="px-6 py-4 font-medium">Transaction ID</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {payments.map((payment) => {
                    const statusInfo = statusConfig[payment.status] || statusConfig.Pending;
                    const StatusIcon = statusInfo.icon;

                    return (
                      <tr
                        key={payment._id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        {/* Student */}
                        <td className="px-6 py-4">
                          {payment.student ? (
                            <div className="flex items-center gap-3">
                              <img
                                src={
                                  payment.student.image ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    `${payment.student.firstName} ${payment.student.lastName}`
                                  )}&background=14243B&color=FFC800`
                                }
                                alt=""
                                className="h-9 w-9 rounded-full object-cover"
                              />
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {payment.student.firstName} {payment.student.lastName}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {payment.student.email}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-500">Unknown</span>
                          )}
                        </td>

                        {/* Courses */}
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {payment.items?.slice(0, 2).map((item, i) => (
                              <p key={i} className="text-xs text-slate-300 line-clamp-1">
                                {item.course?.courseName || "Unknown course"}
                              </p>
                            ))}
                            {payment.items?.length > 2 && (
                              <p className="text-xs text-slate-500">
                                +{payment.items.length - 2} more
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Transaction ID */}
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <p className="text-xs text-slate-400 font-mono">
                              {payment.razorpayOrderId
                                ? payment.razorpayOrderId.slice(0, 20) + "..."
                                : "—"}
                            </p>
                            {payment.razorpayPaymentId && (
                              <p className="text-xs text-slate-500 font-mono">
                                {payment.razorpayPaymentId.slice(0, 20) + "..."}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="px-6 py-4 text-sm font-semibold text-white">
                          {formatAmount(payment.amount)}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${statusInfo.className}`}
                          >
                            <StatusIcon size={12} />
                            {statusInfo.label}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {formatDate(payment.paidAt || payment.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-white/5 lg:hidden">
              {payments.map((payment) => {
                const statusInfo = statusConfig[payment.status] || statusConfig.Pending;
                const StatusIcon = statusInfo.icon;

                return (
                  <div key={payment._id} className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {payment.student && (
                          <img
                            src={
                              payment.student.image ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                `${payment.student.firstName} ${payment.student.lastName}`
                              )}&background=14243B&color=FFC800`
                            }
                            alt=""
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {payment.student
                              ? `${payment.student.firstName} ${payment.student.lastName}`
                              : "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {payment.student?.email}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${statusInfo.className}`}
                      >
                        <StatusIcon size={11} />
                        {statusInfo.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">
                        {formatAmount(payment.amount)}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </span>
                    </div>

                    <p className="font-mono text-xs text-slate-500">
                      {payment.razorpayOrderId || "—"}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && payments.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default ManagePayments;

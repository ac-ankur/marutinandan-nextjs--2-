"use client";

import { useCallback, useEffect, useState } from "react";
import {
  History,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  Clock,
  User,
  Shield,
  FileCode,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
} from "lucide-react";
import { admin, formatApiError } from "@/lib/api";

export default function AuditLogsTab() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedAction, setSelectedAction] = useState("ALL");
  const [activeLogModal, setActiveLogModal] = useState(null);

  const loadAuditLogs = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = {
        page: targetPage,
        pageSize: 20,
      };
      if (search.trim()) params.search = search.trim();
      if (selectedAction !== "ALL") params.action = selectedAction;

      const data = await admin.auditLogs(params);
      const list = Array.isArray(data)
        ? data
        : data?.items || data?.logs || data?.auditLogs || [];
      setLogs(list);

      const meta = data?.meta || {};
      setTotalPages(meta.totalPages || (list.length >= 20 ? targetPage + 1 : targetPage));
      setTotalCount(meta.total != null ? meta.total : list.length);
      setPage(targetPage);
    } catch (err) {
      setError(formatApiError(err));
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedAction]);

  useEffect(() => {
    loadAuditLogs(1);
  }, [loadAuditLogs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadAuditLogs(1);
  };

  const getActionBadgeColor = (action = "") => {
    const act = action.toUpperCase();
    if (act.includes("CREATE") || act.includes("ADD")) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (act.includes("DELETE") || act.includes("BLOCK") || act.includes("CANCEL")) {
      return "bg-rose-50 text-rose-700 border-rose-200";
    }
    if (act.includes("UPDATE") || act.includes("PATCH") || act.includes("ADJUST")) {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (act.includes("STATUS") || act.includes("SYNC")) {
      return "bg-sky-50 text-sky-700 border-sky-200";
    }
    return "bg-slate-100 text-slate-700 border-slate-200";
  };

  const formatDate = (isoString) => {
    if (!isoString) return "—";
    try {
      return new Date(isoString).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <History className="h-5 w-5 text-emerald-600" />
            <span>Audit & Activity Logs</span>
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Immutable tracking of administrator actions, catalogue mutations, order updates, and security events.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadAuditLogs(page)}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by actor, entity ID, or keyword…"
            className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600 transition-all"
          />
        </form>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white py-1.5 px-3 text-xs font-medium text-slate-700 outline-none focus:border-emerald-600 cursor-pointer"
            >
              <option value="ALL">All Actions</option>
              <option value="PRODUCT_CREATE">Product Created</option>
              <option value="PRODUCT_UPDATE">Product Updated</option>
              <option value="PRODUCT_DELETE">Product Deleted</option>
              <option value="INVENTORY_ADJUST">Inventory Adjusted</option>
              <option value="ORDER_STATUS_UPDATE">Order Status Changed</option>
              <option value="ORDER_SHIPROCKET_SYNC">Shiprocket Synced</option>
              <option value="USER_BLOCK">User Block / Unblock</option>
              <option value="COUPON_CREATE">Coupon Created</option>
              <option value="OFFER_CREATE">Offer Created</option>
              <option value="SHIPPING_SETTINGS_UPDATE">Shipping Settings Updated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400">
                    <RefreshCw className="mx-auto h-6 w-6 animate-spin text-slate-400 mb-2" />
                    Fetching audit trail…
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    <History className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-800 text-sm">No audit logs found</p>
                    <p className="mt-1 text-xs text-slate-400">
                      System administrator activity and data mutations will be recorded here.
                    </p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const logId = log.id || log._id || `${log.action}-${log.createdAt}`;
                  const actorEmail =
                    log.actor?.email ||
                    log.user?.email ||
                    log.actorEmail ||
                    log.actorId ||
                    "System / Admin";
                  const entityLabel =
                    log.targetType || log.entity || log.resource || "General";
                  const entityId = log.targetId || log.entityId || log.resourceId || "";

                  return (
                    <tr key={logId} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span>{formatDate(log.createdAt || log.timestamp)}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-bold ${getActionBadgeColor(
                            log.action
                          )}`}
                        >
                          {log.action || "MUTATION"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span className="truncate max-w-[180px]" title={actorEmail}>
                            {actorEmail}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-900">{entityLabel}</span>
                          {entityId && (
                            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-600">
                              {entityId.length > 12 ? `${entityId.slice(0, 8)}…` : entityId}
                            </code>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {log.ipAddress || log.ip || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveLogModal(log)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-emerald-700 transition-colors shadow-2xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 bg-slate-50/50">
            <span className="text-xs text-slate-500">
              Page {page} of {totalPages} ({totalCount} total events)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => loadAuditLogs(page - 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => loadAuditLogs(page + 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Metadata Detail Modal */}
      {activeLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/80">
              <div className="flex items-center gap-2">
                <FileCode className="h-5 w-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Audit Event Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLogModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Action</span>
                  <span className="font-bold text-slate-900">{activeLogModal.action}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Timestamp</span>
                  <span className="text-slate-800">{formatDate(activeLogModal.createdAt || activeLogModal.timestamp)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Actor</span>
                  <span className="text-slate-800 truncate block">
                    {activeLogModal.actor?.email || activeLogModal.actorEmail || activeLogModal.actorId || "System"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Target</span>
                  <span className="text-slate-800 font-mono text-[11px]">
                    {activeLogModal.targetType || activeLogModal.entity || "—"} {activeLogModal.targetId || activeLogModal.entityId || ""}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Payload & Diff Metadata
                </p>
                <pre className="rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs text-emerald-400 overflow-x-auto max-h-64">
                  {JSON.stringify(
                    activeLogModal.metadata ||
                      activeLogModal.details ||
                      activeLogModal.diff ||
                      activeLogModal,
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-3">
              <button
                type="button"
                onClick={() => setActiveLogModal(null)}
                className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

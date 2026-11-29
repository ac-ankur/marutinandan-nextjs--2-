"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Truck,
  Plane,
  Coins,
  ShieldCheck,
} from "lucide-react";
import { shippingSettings, formatApiError } from "@/lib/api";

export default function ShippingSettingsTab() {
  const [codEnabled, setCodEnabled] = useState(false);
  const [smartOrderFee, setSmartOrderFee] = useState("5");
  const [allowAirCourier, setAllowAirCourier] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await shippingSettings.get();
      setCodEnabled(Boolean(data?.codEnabled));
      const feeInRs =
        data?.smartOrderFee != null
          ? data.smartOrderFee
          : data?.smartOrderFeePaise != null
          ? data.smartOrderFeePaise / 100
          : 5;
      setSmartOrderFee(String(feeInRs));
      setAllowAirCourier(Boolean(data?.airCourierEnabled ?? data?.allowAirCourier));
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const saveSettings = async (overrides = {}) => {
    setSaving(true);
    setError("");
    setSuccess("");

    const feeNum = parseFloat(overrides.smartOrderFee !== undefined ? overrides.smartOrderFee : smartOrderFee) || 0;
    const nextCod = overrides.codEnabled !== undefined ? overrides.codEnabled : codEnabled;
    const nextAir = overrides.allowAirCourier !== undefined ? overrides.allowAirCourier : allowAirCourier;

    const payload = {
      codEnabled: nextCod,
      smartOrderFeePaise: Math.round(feeNum * 100),
      airCourierEnabled: nextAir,
    };

    try {
      const data = await shippingSettings.update(payload);
      if (data) {
        setCodEnabled(Boolean(data?.codEnabled ?? nextCod));
        const updatedFee =
          data?.smartOrderFeePaise != null
            ? data.smartOrderFeePaise / 100
            : data?.smartOrderFee != null
            ? data.smartOrderFee
            : feeNum;
        setSmartOrderFee(String(updatedFee));
        setAllowAirCourier(Boolean(data?.airCourierEnabled ?? data?.allowAirCourier ?? nextAir));
      }
      setSuccess("Shipping & checkout settings updated successfully.");
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Shipping & Logistics Settings
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Configure Cash on Delivery (COD), the Smart Order handling fee, and air courier options for Shiprocket checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSettings}
          disabled={loading || saving}
          aria-label="Refresh settings"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-xs"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* 1. Cash on Delivery (COD) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 transition-all hover:border-slate-300">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Truck className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Cash on Delivery (COD)</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Allow customers to pay upon delivery. When active, COD is offered only for pincodes verified as serviceable by Shiprocket. Orders remain in <code>COD_CONFIRMED</code> until delivered.
                </p>
              </div>
              <button
                type="button"
                disabled={loading || saving}
                onClick={() => {
                  const next = !codEnabled;
                  setCodEnabled(next);
                  saveSettings({ codEnabled: next });
                }}
                aria-pressed={codEnabled}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:cursor-wait disabled:opacity-50 ${
                  codEnabled ? "bg-emerald-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    codEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
                <span className="sr-only">{codEnabled ? "Disable" : "Enable"} Cash on Delivery</span>
              </button>
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Status:{" "}
              {loading ? (
                <Loader2 className="inline h-3 w-3 animate-spin" />
              ) : codEnabled ? (
                <span className="text-emerald-700 font-bold">Enabled</span>
              ) : (
                <span className="text-slate-500 font-medium">Disabled</span>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Smart Order Fee */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 transition-all hover:border-slate-300">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Coins className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-md">
                <h3 className="text-sm font-bold text-slate-900">Smart Order Handling Fee</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  A nominal handling fee added at checkout (default is ₹5). It applies to orders below the ₹5,000 free freight threshold to offset packaging and eco-friendly packing costs.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    disabled={loading || saving}
                    value={smartOrderFee}
                    onChange={(e) => setSmartOrderFee(e.target.value)}
                    className="w-24 rounded-lg border border-slate-300 bg-white py-1.5 pl-7 pr-3 text-xs font-bold text-slate-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                </div>
                <button
                  type="button"
                  disabled={loading || saving}
                  onClick={() => saveSettings({ smartOrderFee })}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-xs"
                >
                  Save Fee
                </button>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Current Fee: <span className="font-bold text-slate-800">₹{smartOrderFee || 0}</span> ({Math.round((parseFloat(smartOrderFee) || 0) * 100)} paise)
            </p>
          </div>
        </div>
      </section>

      {/* 3. Air Courier Toggle */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 transition-all hover:border-slate-300">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Plane className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Air Courier Options</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Allow premium Air courier partners (e.g. Bluedart Air) in Shiprocket rate quotes. If disabled, only Surface/Ground courier rates will be queried, keeping shipping costs lower.
                </p>
              </div>
              <button
                type="button"
                disabled={loading || saving}
                onClick={() => {
                  const next = !allowAirCourier;
                  setAllowAirCourier(next);
                  saveSettings({ allowAirCourier: next });
                }}
                aria-pressed={allowAirCourier}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:cursor-wait disabled:opacity-50 ${
                  allowAirCourier ? "bg-sky-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    allowAirCourier ? "translate-x-6" : "translate-x-1"
                  }`}
                />
                <span className="sr-only">{allowAirCourier ? "Disable" : "Enable"} Air courier</span>
              </button>
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Status:{" "}
              {loading ? (
                <Loader2 className="inline h-3 w-3 animate-spin" />
              ) : allowAirCourier ? (
                <span className="text-sky-700 font-bold">Allowed</span>
              ) : (
                <span className="text-slate-500 font-medium">Surface Only</span>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Documentation footnote */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-800">Automatic Shiprocket Integration</p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Freight is automatically waived when the merchandise subtotal reaches <strong>₹5,000</strong>. Below ₹5,000, Shiprocket queries real-time courier rates based on destination pincode and package dimensions. Settings are saved on the server via <code>PATCH /admin/shipping/settings</code>.
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import SafeImage, { getStaticFallback } from "@/components/SafeImage";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { rupees, formatApiError } from "@/lib/api";
import {
  X,
  ShoppingBag,
  Droplet,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  Truck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";

export default function CartDrawer() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    cart,
    itemCount,
    loading,
    actionLoadingId,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [drawerError, setDrawerError] = useState("");
  const [itemErrors, setItemErrors] = useState({});
  const [itemMaxStock, setItemMaxStock] = useState({});

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleUpdateQuantity = async (itemId, qty) => {
    const maxAvailable = itemMaxStock[itemId];
    if (maxAvailable !== undefined && qty > maxAvailable) {
      const msg = `Only ${maxAvailable} left in stock`;
      setDrawerError(msg);
      setItemErrors((prev) => ({ ...prev, [itemId]: msg }));
      return;
    }

    setItemErrors((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    setDrawerError("");

    try {
      await updateQuantity(itemId, qty);
    } catch (err) {
      const errMsg = formatApiError(err);
      setDrawerError(errMsg);
      setItemErrors((prev) => ({ ...prev, [itemId]: errMsg }));
      const avail = err?.details?.available ?? err?.error?.details?.available;
      if (avail !== undefined) {
        setItemMaxStock((prev) => ({ ...prev, [itemId]: avail }));
      }
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await removeItem(itemId);
      setItemErrors((prev) => {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      });
      setDrawerError("");
    } catch (err) {
      setDrawerError(formatApiError(err));
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    setCouponSuccess("");
    try {
      await applyCoupon(couponCode.trim());
      setCouponSuccess(`Coupon ${couponCode.toUpperCase()} applied!`);
      setCouponCode("");
      setTimeout(() => setCouponSuccess(""), 4000);
    } catch (err) {
      setCouponError(formatApiError(err));
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = async () => {
    setCouponLoading(true);
    try {
      await removeCoupon();
      setCouponSuccess("Coupon removed.");
      setTimeout(() => setCouponSuccess(""), 3000);
    } catch (err) {
      setCouponError(formatApiError(err));
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckoutClick = () => {
    if (cart?.canCheckout === false || (Array.isArray(cart?.issues) && cart.issues.length > 0)) {
      const firstIssue = cart?.issues?.[0]?.message || (typeof cart?.issues?.[0] === "string" ? cart?.issues?.[0] : null) || "Some items exceed available stock. Please adjust quantities before checkout.";
      setDrawerError(firstIssue);
      return;
    }
    closeCart();
    if (isAuthenticated) {
      router.push("/checkout");
    } else {
      router.push("/login?redirect=/checkout");
    }
  };

  const items = cart?.items || [];
  const subtotalPaise = cart?.subtotalPaise || 0;
  const discountPaise = cart?.discountPaise || 0;
  const shippingPaise = cart?.shippingPaise ?? null;
  const totalPaise = cart?.totalPaise || 0;
  const freeShippingThreshold = cart?.freeShippingThresholdPaise;
  const remainingForFreeShipping = cart?.freeShippingRemainingPaise;
  const progressPercent = freeShippingThreshold > 0
    ? Math.min(100, Math.round((subtotalPaise / freeShippingThreshold) * 100))
    : 0;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-50 bg-pine-950/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* Slide-over Drawer Panel */}
      <div
        data-lenis-prevent
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 right-0 z-[60] flex h-full max-h-screen w-full max-w-md flex-col overflow-hidden bg-cream-paper shadow-2xl transition-all duration-300 ease-out sm:inset-y-3 sm:right-3 sm:h-[calc(100%-1.5rem)] sm:rounded-3xl sm:border sm:border-gold/20 ${
          isOpen
            ? "translate-x-0 opacity-100 visible pointer-events-auto"
            : "translate-x-[calc(100%+2rem)] opacity-0 invisible pointer-events-none"
        }`}
      >
        {/* Drawer Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-pine-900/10 bg-cream-paper/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-pine-800">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <h2 id="cart-drawer-title" className="font-display text-xl font-bold text-pine-900">
              Shopping Bag
            </h2>
            {itemCount > 0 && (
              <span className="rounded-full bg-pine-900 px-2.5 py-1 text-[11px] font-semibold text-cream">
                {itemCount}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={closeCart}
            className="rounded-full border border-pine-900/10 bg-white p-2 text-ink/50 transition-colors hover:border-gold/50 hover:bg-gold/10 hover:text-pine-900"
            aria-label="Close cart drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Delivery Goal Tracker */}
        {itemCount > 0 && freeShippingThreshold > 0 && Number.isInteger(remainingForFreeShipping) ? (
          <div className="flex-shrink-0 border-b border-pine-900/10 bg-white/70 px-5 py-3 sm:px-6">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="flex items-center gap-1.5 text-pine-900">
                <Truck className="h-3.5 w-3.5 text-gold-deep" />
                {remainingForFreeShipping > 0 ? (
                  <span>
                    Add <strong className="text-gold-deep">{rupees(remainingForFreeShipping)}</strong> more for <strong className="text-emerald-700">Free Delivery</strong>
                  </span>
                ) : (
                  <span className="text-emerald-700 font-bold">
                    🎉 You have unlocked Free Delivery!
                  </span>
                )}
              </span>
              <span className="text-[10px] text-ink/50">{progressPercent}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full rounded-full bg-gold-deep transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        ) : itemCount > 0 ? (
          <div className="flex-shrink-0 border-b border-pine-900/10 bg-white/70 px-5 py-3 text-xs text-ink/60 sm:px-6">
            Delivery fee is calculated after you choose a delivery address.
          </div>
        ) : null}

        {/* Messages / Alerts */}
        {couponSuccess && (
          <div className="flex-shrink-0 mx-5 mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800 flex items-center gap-2 sm:mx-6">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
            <span>{couponSuccess}</span>
          </div>
        )}

        {couponError && (
          <div className="flex-shrink-0 mx-5 mt-3 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800 flex items-center gap-2 sm:mx-6">
            <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
            <span>{couponError}</span>
          </div>
        )}

        {/* Inventory / Drawer Error Alert Banner */}
        {drawerError && (
          <div className="flex-shrink-0 mx-5 mt-3 rounded-2xl border border-rose-300 bg-rose-50/95 p-3 text-xs text-rose-900 shadow-sm flex items-start gap-2.5 sm:mx-6 animate-in fade-in slide-in-from-top-1">
            <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold text-rose-950">Inventory Notice</p>
              <p className="text-rose-800 text-[11px] mt-0.5 font-medium">{drawerError}</p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerError("")}
              className="text-rose-400 hover:text-rose-700 transition-colors p-0.5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Server Cart Issues (e.g. from GET /cart issues) */}
        {Array.isArray(cart?.issues) && cart.issues.length > 0 && !drawerError && (
          <div className="flex-shrink-0 mx-5 mt-3 rounded-2xl border border-amber-300 bg-amber-50/95 p-3 text-xs text-amber-900 shadow-sm sm:mx-6 space-y-1 animate-in fade-in slide-in-from-top-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
              <span>Stock Issue Detected</span>
            </div>
            <ul className="list-disc list-inside text-[11px] text-amber-800 font-medium space-y-0.5">
              {cart.issues.map((iss, i) => (
                <li key={i}>{typeof iss === "string" ? iss : iss.message || "Stock limited"}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Cart Items List */}
        <div
          data-lenis-prevent
          className="cart-drawer-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain bg-cream px-4 py-4 sm:px-5"
        >
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-5 py-10 text-center">
              <div className="relative mb-7 flex h-28 w-28 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-gold/10" />
                <span className="absolute inset-2 rounded-full border border-dashed border-gold/45" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/20 bg-cream-paper text-gold-deep shadow-[0_12px_30px_-18px_rgba(169,124,28,0.65)]">
                  <ShoppingBag className="h-8 w-8" strokeWidth={1.6} />
                </span>
                <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-gold/20 bg-white text-gold-deep">
                  <Droplet className="h-4 w-4" />
                </span>
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-deep">
                A little room for goodness
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-pine-900">
                Your bag is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/60">
                Explore our pure cold-pressed mustard oils, freshly pressed in small batches.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeCart();
                  router.push("/products");
                }}
                className="group mt-7 inline-flex items-center gap-2 rounded-2xl bg-pine-900 px-6 py-3 text-sm font-semibold text-cream shadow-[0_12px_24px_-14px_rgba(10,72,35,0.8)] transition-all hover:-translate-y-0.5 hover:bg-pine-800"
              >
                Browse Products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <p className="mt-8 border-t border-pine-900/10 pt-4 text-[10px] font-medium uppercase tracking-[0.16em] text-ink/45">
                Black &amp; yellow mustard oil · 1L to 15L
              </p>
            </div>
          ) : (
            items.map((item) => {
              const itemId = item.itemId || item.id;
              const isItemBusy = actionLoadingId === itemId;
              const unitPrice = item.unitPrice || (item.unitPricePaise ? item.unitPricePaise / 100 : 0);
              const lineTotal = item.lineTotalPaise
                ? item.lineTotalPaise / 100
                : unitPrice * item.quantity;

              const imageHint = `${item.productName || item.productSlug || ""} ${item.variantLabel || ""} ${item.sku || ""}`;
              const imgSrc = getStaticFallback(imageHint);

              return (
                <div key={itemId} className="mb-3 flex gap-3 rounded-2xl border border-pine-900/10 bg-cream-paper p-3 shadow-[0_8px_24px_-20px_rgba(21,56,38,0.45)] last:mb-0">
                  {/* Thumbnail */}
                  <div className="relative h-24 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-gold/20 bg-white p-1">
                    <SafeImage
                      src={imgSrc}
                      alt={item.productName || "Product"}
                      fallbackHint={imageHint}
                      fill
                      className="object-contain p-1"
                      sizes="64px"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display text-sm font-bold leading-tight text-pine-900">
                          {item.productName}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(itemId)}
                          disabled={isItemBusy}
                          className="text-ink/30 hover:text-rose-600 transition-colors p-1 disabled:opacity-40"
                          title="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-[11px] text-ink/60">
                          Pack: <span className="font-semibold text-pine-800">{item.variantLabel || item.sku}</span>
                        </p>
                        {itemMaxStock[itemId] !== undefined && item.quantity >= itemMaxStock[itemId] && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                            Max in stock
                          </span>
                        )}
                      </div>
                      {item.sku && (
                        <p className="font-mono text-[9px] text-ink/40">SKU: {item.sku}</p>
                      )}

                      {/* Inline Item Stock Error / Warning */}
                      {itemErrors[itemId] && (
                        <div className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-rose-50 border border-rose-200/90 px-2.5 py-1 text-[11px] font-semibold text-rose-700 animate-in fade-in">
                          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0 text-rose-600" />
                          <span>{itemErrors[itemId]}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      {/* Quantity Stepper */}
                      <div className="flex items-center rounded-full border border-pine-900/15 bg-white shadow-sm">
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(itemId, item.quantity - 1)}
                          disabled={isItemBusy}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-gold/15 hover:text-pine-900 disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-pine-950">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQuantity(itemId, item.quantity + 1)}
                          disabled={isItemBusy || (itemMaxStock[itemId] !== undefined && item.quantity >= itemMaxStock[itemId])}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-gold/15 hover:text-pine-900 disabled:opacity-40"
                          title={itemMaxStock[itemId] !== undefined && item.quantity >= itemMaxStock[itemId] ? `Maximum available in stock: ${itemMaxStock[itemId]}` : "Increase quantity"}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <span className="font-display text-sm font-bold text-pine-900">
                          ₹{lineTotal}
                        </span>
                        {item.quantity > 1 && (
                          <p className="text-[10px] text-ink/40">₹{unitPrice} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer & Order Summary */}
        {items.length > 0 && (
          <div className="flex-shrink-0 space-y-4 border-t border-pine-900/10 bg-cream-paper p-5 sm:p-6">
            {/* Coupon Promo Row */}
            {cart?.coupon ? (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                  <Tag className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Coupon: {cart.coupon.code}</span>
                  <span className="text-emerald-700">(-{rupees(discountPaise)})</span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  disabled={couponLoading}
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink/40" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon (e.g. FLAT50)"
                    className="w-full rounded-xl border border-pine-900/15 bg-white py-2 pl-9 pr-3 text-xs text-ink/80 outline-none uppercase placeholder:normal-case focus:border-gold-deep"
                  />
                </div>
                <button
                  type="submit"
                  disabled={couponLoading || !couponCode.trim()}
                  className="rounded-xl bg-pine-900 px-4 py-2 text-xs font-semibold text-cream transition-colors hover:bg-pine-800 disabled:opacity-40"
                >
                  Apply
                </button>
              </form>
            )}

            {/* Price Calculations */}
            <div className="space-y-1.5 text-xs text-ink/70">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-pine-950">{rupees(subtotalPaise)}</span>
              </div>

              {discountPaise > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon Discount</span>
                  <span>-{rupees(discountPaise)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Standard Delivery</span>
                <span>
                  {shippingPaise == null ? (
                    <span className="text-ink/50">Calculated at checkout</span>
                  ) : shippingPaise === 0 ? (
                    <strong className="text-emerald-700 uppercase tracking-wider text-[11px]">Free</strong>
                  ) : (
                    rupees(shippingPaise)
                  )}
                </span>
              </div>

              {cart?.gstIncludedPaise > 0 && (
                <div className="flex justify-between text-[11px] text-ink/45">
                  <span>Estimated GST (5% Included)</span>
                  <span>{rupees(cart.gstIncludedPaise)}</span>
                </div>
              )}

              <div className="flex justify-between border-t border-pine-900/10 pt-2 font-display text-base font-bold text-pine-900">
                <span>{shippingPaise == null ? "Total before delivery" : "Total Amount"}</span>
                <span className="text-gold-deep text-lg">{rupees(totalPaise)}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleCheckoutClick}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-pine-900 py-3 text-sm font-semibold text-cream shadow-[0_12px_26px_-16px_rgba(10,72,35,0.8)] transition-all hover:-translate-y-0.5 hover:bg-pine-800"
              >
                <span>{isAuthenticated ? "Proceed to Checkout" : "Sign In & Checkout"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between px-1 text-[11px]">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-ink/40 hover:text-rose-600 transition-colors"
                >
                  Empty bag
                </button>
                <span className="text-ink/40">100% Secure Checkout</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

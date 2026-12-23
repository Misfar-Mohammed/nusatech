"use client";

import { useEffect, useState, useMemo } from "react";
import {
  AlertTriangle,
  Check,
  X,
  Plus,
  Upload,
  Package,
  Users,
  BarChart3,
  Download,
  Tag,
  MessageSquare,
  History,
} from "lucide-react";
import type { Coupon, Order, Product } from "@/types/database";
import { formatIDR } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import {
  adminUpdateOrderStatusAction,
  adminUpdateProductStockAction,
  adminCreateProductAction,
  adminUpdateRequestStatusAction,
  adminCreateCouponAction,
  adminToggleCouponAction,
  adminReplySupportAction,
  adminUpdateReturnAction,
  adminConfirmTradeInAction,
} from "@/app/actions/admin";

interface StudentReq {
  id: string;
  full_name: string;
  university: string;
  student_id_number: string;
  email: string;
  status: string;
  created_at: string;
}

interface BulkReq {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  item_summary: string;
  quantity: number;
  status: string;
  created_at: string;
}

interface ReturnReq {
  id: string;
  order_id: string;
  reason: string;
  details: string;
  status: string;
  created_at: string;
}

interface TradeInReq {
  id: string;
  device_brand: string;
  device_model: string;
  storage: string;
  condition: string;
  estimated_value_idr: number;
  confirmed_value_idr: number | null;
  status: string;
}

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  admin_reply: string | null;
  status: string;
}

interface ActivityLog {
  id: string;
  admin_email: string | null;
  action: string;
  target_type: string;
  target_id: string;
  created_at: string;
}

interface OrderItemSummary {
  product_name: string;
  quantity: number;
  line_total_idr: number;
}

export function AdminDashboardClient({
  initialOrders,
  initialProducts,
  studentRequests: initStudent,
  bulkRequests: initBulk,
  coupons: initCoupons,
  returnRequests: initReturns,
  tradeInRequests: initTradeIns,
  supportMessages: initSupport,
  activityLogs: initLogs,
  orderItemsSummary,
}: {
  initialOrders: Order[];
  initialProducts: Product[];
  studentRequests: StudentReq[];
  bulkRequests: BulkReq[];
  coupons: Coupon[];
  returnRequests: ReturnReq[];
  tradeInRequests: TradeInReq[];
  supportMessages: SupportTicket[];
  activityLogs: ActivityLog[];
  orderItemsSummary: OrderItemSummary[];
}) {
  const [tab, setTab] = useState<
    "orders" | "products" | "analytics" | "coupons" | "support" | "requests" | "logs"
  >("orders");
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [studentReqs, setStudentReqs] = useState<StudentReq[]>(initStudent);
  const [bulkReqs, setBulkReqs] = useState<BulkReq[]>(initBulk);
  const [coupons, setCoupons] = useState<Coupon[]>(initCoupons);
  const [returns, setReturns] = useState<ReturnReq[]>(initReturns);
  const [tradeIns, setTradeIns] = useState<TradeInReq[]>(initTradeIns);
  const [tickets, setTickets] = useState<SupportTicket[]>(initSupport);
  const [toast, setToast] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // New product form
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newCategory, setNewCategory] = useState<Product["category"]>("phones");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("10");
  const [newDesc, setNewDesc] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  // Coupon form
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "fixed">("percent");
  const [couponVal, setCouponVal] = useState("10");
  const [couponMin, setCouponMin] = useState("500000");

  // Support reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("admin-orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const added = payload.new as Order;
            setOrders((prev) => [added, ...prev.filter((o) => o.id !== added.id)]);
            setToast(`New order received: ${added.order_number}`);
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as Order;
            setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysOrders = orders.filter((o) => o.created_at.slice(0, 10) === todayStr);
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const lowStockProducts = products.filter((p) => p.stock <= 5);

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => !["rejected", "cancelled"].includes(o.status))
        .reduce((s, o) => s + o.total_idr, 0),
    [orders]
  );

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; rev: number }>();
    orderItemsSummary.forEach((item) => {
      const curr = map.get(item.product_name) ?? { name: item.product_name, qty: 0, rev: 0 };
      curr.qty += item.quantity;
      curr.rev += item.line_total_idr;
      map.set(item.product_name, curr);
    });
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [orderItemsSummary]);

  const exportOrdersCsv = () => {
    const headers = [
      "Order Number",
      "Date",
      "Customer",
      "Phone",
      "Delivery",
      "Payment",
      "Total IDR",
      "Status",
    ];
    const rows = orders.map((o) => [
      o.order_number,
      o.created_at,
      `"${o.customer_name.replace(/"/g, '""')}"`,
      o.customer_phone,
      o.delivery_method,
      o.payment_method,
      o.total_idr,
      o.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nusatech-orders-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOrderStatus = async (
    orderId: string,
    nextStatus: Order["status"],
    reason?: string
  ) => {
    const res = await adminUpdateOrderStatusAction(orderId, nextStatus, reason);
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: nextStatus, rejection_reason: reason ?? o.rejection_reason }
          : o
      )
    );
    setRejectingId(null);
    setRejectReason("");
    setToast(`Order updated to ${nextStatus}.`);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const supabase = createClient();
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) {
      setToast(`Upload failed: ${error.message}`);
      setUploadingImg(false);
      return;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setNewImageUrl(data.publicUrl);
    setUploadingImg(false);
    setToast("Image uploaded to Supabase Storage.");
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminCreateProductAction({
      name: newName,
      brand: newBrand,
      category: newCategory,
      price_idr: Number(newPrice),
      stock: Number(newStock),
      short_description: newDesc,
      image_url: newImageUrl,
    });
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    setProducts((prev) => [res.product as Product, ...prev]);
    setNewName("");
    setNewBrand("");
    setNewPrice("");
    setNewDesc("");
    setNewImageUrl("");
    setToast("Product added to catalog.");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Admin Dashboard</h1>
          <p className="mt-1 text-base text-[var(--nusa-muted)]">
            Manage orders, stock, coupons, analytics, support, and activity logs.
          </p>
        </div>
        <button
          type="button"
          onClick={exportOrdersCsv}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#EAECEF] bg-white px-4 text-sm font-semibold text-[var(--nusa-ink)] hover:bg-[var(--nusa-soft)]"
        >
          <Download className="h-4 w-4 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
          Export Orders CSV
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between rounded-xl border border-[var(--nusa-orange)] bg-[var(--nusa-soft)] px-4 py-3 text-sm font-semibold text-[var(--nusa-ink)]"
        >
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="text-sm font-medium text-[var(--nusa-muted)]">Today&apos;s orders</div>
          <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">{todaysOrders.length}</div>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-[var(--nusa-soft)] p-5">
          <div className="text-sm font-medium text-[var(--nusa-orange-dark)]">Pending approval</div>
          <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">{pendingOrders.length}</div>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="text-sm font-medium text-[var(--nusa-muted)]">Total revenue</div>
          <div className="mt-1 text-2xl font-bold text-[var(--nusa-ink)]">{formatIDR(totalRevenue)}</div>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-white p-5">
          <div className="flex items-center gap-1.5 text-sm font-medium text-[var(--nusa-muted)]">
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Low stock (&le; 5)
          </div>
          <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">
            {lowStockProducts.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[#EAECEF] pb-3">
        {(
          [
            { id: "orders", label: `Orders (${orders.length})`, icon: Package },
            { id: "products", label: `Products (${products.length})`, icon: Plus },
            { id: "analytics", label: "Sales & Charts", icon: BarChart3 },
            { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
            { id: "support", label: `Support & Returns`, icon: MessageSquare },
            { id: "requests", label: `Student / Bulk / Trade-in`, icon: Users },
            { id: "logs", label: "Activity Log", icon: History },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-semibold ${
                tab === t.id
                  ? "bg-[var(--nusa-orange-dark)] text-white"
                  : "bg-white text-[var(--nusa-ink)] border border-[#EAECEF]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ORDERS TAB */}
      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <p className="rounded-2xl border border-[#EAECEF] bg-white p-8 text-center text-[var(--nusa-muted)]">
              No orders yet.
            </p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="rounded-2xl border border-[#EAECEF] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg font-bold text-[var(--nusa-ink)]">
                        {order.order_number}
                      </span>
                      <span className="rounded-full bg-[var(--nusa-soft)] px-3 py-0.5 text-xs font-semibold capitalize text-[var(--nusa-orange-dark)]">
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--nusa-muted)]">
                      {order.customer_name} · {order.customer_phone} · {formatIDR(order.total_idr)}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--nusa-muted)]">
                      {order.delivery_address} ({order.payment_method.toUpperCase()})
                      {order.coupon_code ? ` · Coupon: ${order.coupon_code}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {order.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOrderStatus(order.id, "accepted")}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingId(order.id)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                          Reject
                        </button>
                      </>
                    )}
                    {order.status === "accepted" && (
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order.id, "packed")}
                        className="min-h-[44px] rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white"
                      >
                        Mark Packed
                      </button>
                    )}
                    {order.status === "packed" && (
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order.id, "shipped")}
                        className="min-h-[44px] rounded-xl bg-[var(--nusa-orange-dark)] px-4 text-sm font-semibold text-white"
                      >
                        Mark Shipped
                      </button>
                    )}
                    {order.status === "shipped" && (
                      <button
                        type="button"
                        onClick={() => handleOrderStatus(order.id, "delivered")}
                        className="min-h-[44px] rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>

                {rejectingId === order.id && (
                  <div className="mt-4 flex flex-wrap gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Reason for rejecting"
                      className="min-h-[44px] flex-1 rounded-lg border border-red-200 bg-white px-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleOrderStatus(order.id, "rejected", rejectReason || "Rejected by admin")
                      }
                      className="min-h-[44px] rounded-lg bg-red-700 px-4 text-sm font-semibold text-white"
                    >
                      Confirm Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectingId(null)}
                      className="min-h-[44px] rounded-lg bg-white px-3 text-sm font-semibold text-[var(--nusa-ink)]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {tab === "products" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {products.map((p) => (
              <ProductAdminRow
                key={p.id}
                product={p}
                onSave={async (stock, price, active, featured) => {
                  const res = await adminUpdateProductStockAction(
                    p.id,
                    stock,
                    price,
                    active,
                    featured
                  );
                  if (!res.ok) {
                    setToast(res.error);
                    return;
                  }
                  setProducts((prev) =>
                    prev.map((item) =>
                      item.id === p.id
                        ? { ...item, stock, price_idr: price, is_active: active, is_featured: featured }
                        : item
                    )
                  );
                  setToast(`Updated ${p.name}.`);
                }}
              />
            ))}
          </div>

          <form
            onSubmit={handleCreateProduct}
            className="h-fit space-y-3 rounded-2xl border border-[#EAECEF] bg-white p-6 lg:col-span-5"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--nusa-ink)]">
              <Plus className="h-5 w-5 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
              Add new product
            </h2>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Product name"
              className="min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                placeholder="Brand"
                className="min-h-[48px] rounded-xl border border-[#EAECEF] px-3.5 text-sm"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Product["category"])}
                className="min-h-[48px] rounded-xl border border-[#EAECEF] px-3 text-sm"
              >
                <option value="phones">Phones</option>
                <option value="audio">Audio</option>
                <option value="wearables">Wearables</option>
                <option value="power">Power</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Price (IDR)"
                className="min-h-[48px] rounded-xl border border-[#EAECEF] px-3.5 text-sm"
              />
              <input
                required
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stock"
                className="min-h-[48px] rounded-xl border border-[#EAECEF] px-3.5 text-sm"
              />
            </div>
            <textarea
              required
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-[#EAECEF] p-3 text-sm"
            />
            <div className="space-y-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#EAECEF] px-4 text-sm font-semibold">
                <Upload className="h-4 w-4 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                <span>{uploadingImg ? "Uploading..." : "Upload image to Storage"}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
              </label>
              <input
                required
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL"
                className="min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="min-h-[48px] w-full rounded-xl bg-[var(--nusa-orange-dark)] px-5 text-sm font-semibold text-white hover:bg-[#a64207]"
            >
              Add Product
            </button>
          </form>
        </div>
      )}

      {/* ANALYTICS TAB */}
      {tab === "analytics" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Best-selling products</h2>
            {topProducts.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--nusa-muted)]">No order items recorded yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {topProducts.map((tp) => {
                  const maxQty = topProducts[0]?.qty || 1;
                  return (
                    <div key={tp.name}>
                      <div className="flex justify-between text-sm font-semibold">
                        <span>{tp.name}</span>
                        <span>
                          {tp.qty} sold · {formatIDR(tp.rev)}
                        </span>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-[#F7F8FA]">
                        <div
                          className="h-full rounded-full bg-[var(--nusa-orange)]"
                          style={{ width: `${Math.round((tp.qty / maxQty) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#EAECEF] bg-white p-6">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Orders by status</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              {(["pending", "accepted", "packed", "shipped", "delivered", "rejected", "cancelled"] as const).map(
                (st) => {
                  const count = orders.filter((o) => o.status === st).length;
                  return (
                    <div key={st} className="flex items-center justify-between">
                      <span className="capitalize font-medium text-[var(--nusa-ink)]">{st}</span>
                      <span className="rounded-md bg-[var(--nusa-soft)] px-2.5 py-0.5 font-bold text-[var(--nusa-orange-dark)]">
                        {count}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}

      {/* COUPONS TAB */}
      {tab === "coupons" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-2xl border border-[#EAECEF] bg-white p-4"
              >
                <div>
                  <div className="font-bold text-[var(--nusa-ink)]">{c.code}</div>
                  <div className="text-xs text-[var(--nusa-muted)]">
                    {c.discount_type === "percent"
                      ? `${c.discount_value}% off`
                      : `${formatIDR(c.discount_value)} off`}{" "}
                    · Min order {formatIDR(c.min_order_idr)} · Used {c.used_count} times
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await adminToggleCouponAction(c.id, !c.is_active);
                    if (!res.ok) {
                      setToast(res.error);
                      return;
                    }
                    setCoupons((prev) =>
                      prev.map((item) => (item.id === c.id ? { ...item, is_active: !c.is_active } : item))
                    );
                    setToast(`Coupon ${c.code} ${!c.is_active ? "activated" : "paused"}.`);
                  }}
                  className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
                    c.is_active
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {c.is_active ? "Active" : "Paused"}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await adminCreateCouponAction({
                code: couponCode,
                discountType: couponType,
                discountValue: Number(couponVal),
                minOrderIdr: Number(couponMin),
              });
              if (!res.ok) {
                setToast(res.error);
                return;
              }
              setCoupons((prev) => [res.coupon as Coupon, ...prev]);
              setCouponCode("");
              setToast("Coupon created.");
            }}
            className="h-fit space-y-3 rounded-2xl border border-[#EAECEF] bg-white p-6 lg:col-span-5"
          >
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Create coupon</h2>
            <input
              required
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Code (e.g. NUSATECH15)"
              className="min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3.5 text-sm uppercase"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={couponType}
                onChange={(e) => setCouponType(e.target.value as "percent" | "fixed")}
                className="min-h-[48px] rounded-xl border border-[#EAECEF] px-3 text-sm"
              >
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed (IDR)</option>
              </select>
              <input
                required
                type="number"
                value={couponVal}
                onChange={(e) => setCouponVal(e.target.value)}
                placeholder="Value"
                className="min-h-[48px] rounded-xl border border-[#EAECEF] px-3.5 text-sm"
              />
            </div>
            <input
              required
              type="number"
              value={couponMin}
              onChange={(e) => setCouponMin(e.target.value)}
              placeholder="Min order (IDR)"
              className="min-h-[48px] w-full rounded-xl border border-[#EAECEF] px-3.5 text-sm"
            />
            <button
              type="submit"
              className="min-h-[48px] w-full rounded-xl bg-[var(--nusa-orange-dark)] text-sm font-semibold text-white"
            >
              Add Coupon
            </button>
          </form>
        </div>
      )}

      {/* SUPPORT & RETURNS TAB */}
      {tab === "support" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Support messages</h2>
            {tickets.map((t) => (
              <div key={t.id} className="rounded-2xl border border-[#EAECEF] bg-white p-4 text-sm">
                <div className="flex justify-between font-bold">
                  <span>{t.subject}</span>
                  <span className="capitalize text-[var(--nusa-orange-dark)]">{t.status}</span>
                </div>
                <p className="mt-1 text-[var(--nusa-muted)]">{t.message}</p>
                {t.admin_reply ? (
                  <p className="mt-2 rounded-lg bg-[#F7F8FA] p-2 text-xs">
                    <strong>Replied:</strong> {t.admin_reply}
                  </p>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <input
                      value={replyDrafts[t.id] ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                      placeholder="Write reply..."
                      className="min-h-[40px] flex-1 rounded-lg border border-[#EAECEF] px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const text = replyDrafts[t.id] ?? "";
                        if (!text.trim()) return;
                        const res = await adminReplySupportAction(t.id, text);
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setTickets((prev) =>
                          prev.map((x) =>
                            x.id === t.id ? { ...x, admin_reply: text, status: "replied" } : x
                          )
                        );
                        setToast("Reply sent.");
                      }}
                      className="min-h-[40px] rounded-lg bg-[var(--nusa-orange-dark)] px-3 text-xs font-semibold text-white"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Return requests</h2>
            {returns.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#EAECEF] bg-white p-4 text-sm">
                <div className="flex justify-between font-bold">
                  <span>{r.reason}</span>
                  <span className="capitalize text-[var(--nusa-orange-dark)]">{r.status}</span>
                </div>
                <p className="mt-1 text-[var(--nusa-muted)]">{r.details}</p>
                {r.status === "pending" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminUpdateReturnAction(r.id, "approved");
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setReturns((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, status: "approved" } : x))
                        );
                        setToast("Return approved.");
                      }}
                      className="min-h-[38px] rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminUpdateReturnAction(r.id, "rejected");
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setReturns((prev) =>
                          prev.map((x) => (x.id === r.id ? { ...x, status: "rejected" } : x))
                        );
                        setToast("Return rejected.");
                      }}
                      className="min-h-[38px] rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* STUDENT / BULK / TRADE-IN TAB */}
      {tab === "requests" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Student requests</h2>
            {studentReqs.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#EAECEF] bg-white p-4 text-sm">
                <div className="flex justify-between font-bold">
                  <span>{r.full_name}</span>
                  <span className="capitalize text-[var(--nusa-orange-dark)]">{r.status}</span>
                </div>
                <p className="text-xs text-[var(--nusa-muted)]">
                  {r.university} · NIM {r.student_id_number}
                </p>
                {r.status === "new" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminUpdateRequestStatusAction("student_requests", r.id, "approved");
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setStudentReqs((prev) =>
                          prev.map((item) => (item.id === r.id ? { ...item, status: "approved" } : item))
                        );
                        setToast("Student request approved.");
                      }}
                      className="min-h-[38px] rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminUpdateRequestStatusAction("student_requests", r.id, "rejected");
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setStudentReqs((prev) =>
                          prev.map((item) => (item.id === r.id ? { ...item, status: "rejected" } : item))
                        );
                        setToast("Student request rejected.");
                      }}
                      className="min-h-[38px] rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Bulk requests</h2>
            {bulkReqs.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#EAECEF] bg-white p-4 text-sm">
                <div className="flex justify-between font-bold">
                  <span>{r.company_name}</span>
                  <span className="capitalize text-[var(--nusa-orange-dark)]">{r.status}</span>
                </div>
                <p className="text-xs text-[var(--nusa-muted)]">
                  {r.contact_name} · Qty {r.quantity} · {r.item_summary}
                </p>
                {r.status === "new" && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await adminUpdateRequestStatusAction("bulk_requests", r.id, "quoted");
                      if (!res.ok) {
                        setToast(res.error);
                        return;
                      }
                      setBulkReqs((prev) =>
                        prev.map((item) => (item.id === r.id ? { ...item, status: "quoted" } : item))
                      );
                      setToast("Bulk request marked quoted.");
                    }}
                    className="mt-3 min-h-[38px] rounded-lg bg-[var(--nusa-orange-dark)] px-3 text-xs font-semibold text-white"
                  >
                    Mark Quoted
                  </button>
                )}
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Trade-in requests</h2>
            {tradeIns.map((ti) => (
              <div key={ti.id} className="rounded-2xl border border-[#EAECEF] bg-white p-4 text-sm">
                <div className="flex justify-between font-bold">
                  <span>{ti.device_brand} {ti.device_model}</span>
                  <span className="capitalize text-[var(--nusa-orange-dark)]">{ti.status}</span>
                </div>
                <p className="text-xs text-[var(--nusa-muted)]">
                  {ti.storage} · {ti.condition} · Est {formatIDR(ti.estimated_value_idr)}
                </p>
                {ti.status === "pending" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminConfirmTradeInAction(ti.id, "confirmed", ti.estimated_value_idr);
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setTradeIns((prev) =>
                          prev.map((x) => (x.id === ti.id ? { ...x, status: "confirmed" } : x))
                        );
                        setToast("Trade-in value confirmed.");
                      }}
                      className="min-h-[38px] rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white"
                    >
                      Confirm Value
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await adminConfirmTradeInAction(ti.id, "rejected");
                        if (!res.ok) {
                          setToast(res.error);
                          return;
                        }
                        setTradeIns((prev) =>
                          prev.map((x) => (x.id === ti.id ? { ...x, status: "rejected" } : x))
                        );
                        setToast("Trade-in rejected.");
                      }}
                      className="min-h-[38px] rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* ACTIVITY LOG TAB */}
      {tab === "logs" && (
        <div className="mt-6 rounded-2xl border border-[#EAECEF] bg-white p-6">
          <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Recent admin activity</h2>
          {initLogs.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--nusa-muted)]">No activity logged yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#EAECEF] text-sm">
              {initLogs.map((log) => (
                <li key={log.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>
                    <strong>{log.admin_email || "Admin"}</strong> performed{" "}
                    <code className="rounded bg-[#F7F8FA] px-1.5 py-0.5 text-xs">{log.action}</code> on{" "}
                    {log.target_type}
                  </span>
                  <span className="text-xs text-[var(--nusa-muted)]">
                    {new Date(log.created_at).toLocaleString("en-ID")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function ProductAdminRow({
  product,
  onSave,
}: {
  product: Product;
  onSave: (stock: number, price: number, active: boolean, featured: boolean) => Promise<void>;
}) {
  const [stock, setStock] = useState(String(product.stock));
  const [price, setPrice] = useState(String(product.price_idr));
  const [active, setActive] = useState(product.is_active);
  const [featured, setFeatured] = useState(product.is_featured);
  const [saving, setSaving] = useState(false);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAECEF] bg-white p-4">
      <div className="min-w-[160px] flex-1">
        <div className="font-bold text-[var(--nusa-ink)]">{product.name}</div>
        <div className="text-xs text-[var(--nusa-muted)]">{product.brand}</div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-xs font-semibold text-[var(--nusa-muted)]">
          Price
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="ml-1.5 min-h-[40px] w-28 rounded-lg border border-[#EAECEF] px-2 text-sm text-[var(--nusa-ink)]"
          />
        </label>
        <label className="text-xs font-semibold text-[var(--nusa-muted)]">
          Stock
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="ml-1.5 min-h-[40px] w-16 rounded-lg border border-[#EAECEF] px-2 text-sm text-[var(--nusa-ink)]"
          />
        </label>
        <label className="flex min-h-[40px] items-center gap-1 px-1.5 text-xs font-semibold">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="accent-[var(--nusa-orange)]"
          />
          Featured
        </label>
        <label className="flex min-h-[40px] items-center gap-1 px-1.5 text-xs font-semibold">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="accent-[var(--nusa-orange)]"
          />
          Active
        </label>
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await onSave(Number(stock), Number(price), active, featured);
            setSaving(false);
          }}
          className="min-h-[40px] rounded-lg bg-[var(--nusa-ink)] px-3.5 text-xs font-semibold text-white hover:bg-black"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}

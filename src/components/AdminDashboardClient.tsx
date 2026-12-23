"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, X, Plus, Upload, Package, Users } from "lucide-react";
import type { Order, Product } from "@/types/database";
import { formatIDR } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import {
  adminUpdateOrderStatusAction,
  adminUpdateProductStockAction,
  adminCreateProductAction,
  adminUpdateRequestStatusAction,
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

export function AdminDashboardClient({
  initialOrders,
  initialProducts,
  studentRequests: initStudent,
  bulkRequests: initBulk,
}: {
  initialOrders: Order[];
  initialProducts: Product[];
  studentRequests: StudentReq[];
  bulkRequests: BulkReq[];
}) {
  const [tab, setTab] = useState<"orders" | "products" | "requests">("orders");
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [studentReqs, setStudentReqs] = useState<StudentReq[]>(initStudent);
  const [bulkReqs, setBulkReqs] = useState<BulkReq[]>(initBulk);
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

  // Realtime listener for incoming orders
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
      <h1 className="text-3xl font-bold text-[var(--nusa-ink)]">Admin Dashboard</h1>
      <p className="mt-1 text-base text-[var(--nusa-muted)]">
        Manage incoming orders, stock, product photos, and student/bulk requests.
      </p>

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
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--nusa-border)] bg-white p-5">
          <div className="text-sm font-medium text-[var(--nusa-muted)]">Today&apos;s orders</div>
          <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">{todaysOrders.length}</div>
        </div>
        <div className="rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-5">
          <div className="text-sm font-medium text-[var(--nusa-orange-dark)]">Pending approval</div>
          <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">{pendingOrders.length}</div>
        </div>
        <div className="rounded-2xl border border-[var(--nusa-border)] bg-white p-5">
          <div className="flex items-center gap-1.5 text-sm font-medium text-[var(--nusa-muted)]">
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            Low stock items (&le; 5)
          </div>
          <div className="mt-1 text-3xl font-bold text-[var(--nusa-ink)]">
            {lowStockProducts.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-[var(--nusa-border)] pb-3">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 text-sm font-semibold ${
            tab === "orders"
              ? "bg-[var(--nusa-orange-dark)] text-white"
              : "bg-[var(--nusa-soft)] text-[var(--nusa-ink)]"
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("products")}
          className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 text-sm font-semibold ${
            tab === "products"
              ? "bg-[var(--nusa-orange-dark)] text-white"
              : "bg-[var(--nusa-soft)] text-[var(--nusa-ink)]"
          }`}
        >
          Products &amp; Stock ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("requests")}
          className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl px-5 text-sm font-semibold ${
            tab === "requests"
              ? "bg-[var(--nusa-orange-dark)] text-white"
              : "bg-[var(--nusa-soft)] text-[var(--nusa-ink)]"
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Requests ({studentReqs.length + bulkReqs.length})
        </button>
      </div>

      {/* ORDERS TAB */}
      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <p className="rounded-2xl border border-[var(--nusa-border)] bg-white p-8 text-center text-[var(--nusa-muted)]">
              No orders yet.
            </p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[var(--nusa-border)] bg-white p-5"
              >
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
                      placeholder="Reason for rejecting (e.g. Unreachable address)"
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
                onSave={async (stock, price, active) => {
                  const res = await adminUpdateProductStockAction(p.id, stock, price, active);
                  if (!res.ok) {
                    setToast(res.error);
                    return;
                  }
                  setProducts((prev) =>
                    prev.map((item) =>
                      item.id === p.id
                        ? { ...item, stock, price_idr: price, is_active: active }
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
            className="h-fit space-y-3 rounded-2xl border border-[var(--nusa-border)] bg-[var(--nusa-soft)] p-6 lg:col-span-5"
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
              className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white px-3.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                placeholder="Brand (e.g. Samsung)"
                className="min-h-[48px] rounded-xl border border-[var(--nusa-border)] bg-white px-3.5 text-sm"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Product["category"])}
                className="min-h-[48px] rounded-xl border border-[var(--nusa-border)] bg-white px-3 text-sm"
              >
                <option value="phones">Phones</option>
                <option value="audio">Audio</option>
                <option value="wearables">Wearables</option>
                <option value="power">Power</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Price (IDR)"
                className="min-h-[48px] rounded-xl border border-[var(--nusa-border)] bg-white px-3.5 text-sm"
              />
              <input
                required
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stock"
                className="min-h-[48px] rounded-xl border border-[var(--nusa-border)] bg-white px-3.5 text-sm"
              />
            </div>
            <textarea
              required
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-[var(--nusa-border)] bg-white p-3 text-sm"
            />
            <div className="space-y-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--nusa-border)] bg-white px-4 text-sm font-semibold">
                <Upload className="h-4 w-4 text-[var(--nusa-orange-dark)]" aria-hidden="true" />
                <span>{uploadingImg ? "Uploading..." : "Upload image to Storage"}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
              </label>
              <input
                required
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL"
                className="min-h-[48px] w-full rounded-xl border border-[var(--nusa-border)] bg-white px-3.5 text-sm"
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

      {/* REQUESTS TAB */}
      {tab === "requests" && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Student discount requests</h2>
            {studentReqs.length === 0 ? (
              <p className="text-sm text-[var(--nusa-muted)]">No student requests yet.</p>
            ) : (
              studentReqs.map((r) => (
                <div key={r.id} className="rounded-2xl border border-[var(--nusa-border)] bg-white p-4 text-sm">
                  <div className="flex justify-between font-bold">
                    <span>{r.full_name}</span>
                    <span className="capitalize text-[var(--nusa-orange-dark)]">{r.status}</span>
                  </div>
                  <p className="text-[var(--nusa-muted)]">
                    {r.university} · NIM {r.student_id_number} · {r.email}
                  </p>
                  {r.status === "new" && (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdateRequestStatusAction("student_requests", r.id, "approved");
                          setStudentReqs((prev) =>
                            prev.map((item) => (item.id === r.id ? { ...item, status: "approved" } : item))
                          );
                        }}
                        className="min-h-[40px] rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdateRequestStatusAction("student_requests", r.id, "rejected");
                          setStudentReqs((prev) =>
                            prev.map((item) => (item.id === r.id ? { ...item, status: "rejected" } : item))
                          );
                        }}
                        className="min-h-[40px] rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[var(--nusa-ink)]">Business bulk requests</h2>
            {bulkReqs.length === 0 ? (
              <p className="text-sm text-[var(--nusa-muted)]">No bulk requests yet.</p>
            ) : (
              bulkReqs.map((r) => (
                <div key={r.id} className="rounded-2xl border border-[var(--nusa-border)] bg-white p-4 text-sm">
                  <div className="flex justify-between font-bold">
                    <span>{r.company_name}</span>
                    <span className="capitalize text-[var(--nusa-orange-dark)]">{r.status}</span>
                  </div>
                  <p className="text-[var(--nusa-muted)]">
                    {r.contact_name} · {r.email} · Qty: {r.quantity}
                  </p>
                  <p className="mt-1">{r.item_summary}</p>
                  {r.status === "new" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await adminUpdateRequestStatusAction("bulk_requests", r.id, "quoted");
                        setBulkReqs((prev) =>
                          prev.map((item) => (item.id === r.id ? { ...item, status: "quoted" } : item))
                        );
                      }}
                      className="mt-3 min-h-[40px] rounded-lg bg-[var(--nusa-orange-dark)] px-3 text-xs font-semibold text-white"
                    >
                      Mark Quoted
                    </button>
                  )}
                </div>
              ))
            )}
          </section>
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
  onSave: (stock: number, price: number, active: boolean) => Promise<void>;
}) {
  const [stock, setStock] = useState(String(product.stock));
  const [price, setPrice] = useState(String(product.price_idr));
  const [active, setActive] = useState(product.is_active);
  const [saving, setSaving] = useState(false);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nusa-border)] bg-white p-4">
      <div className="min-w-[180px] flex-1">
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
            className="ml-1.5 min-h-[40px] w-28 rounded-lg border border-[var(--nusa-border)] px-2 text-sm text-[var(--nusa-ink)]"
          />
        </label>
        <label className="text-xs font-semibold text-[var(--nusa-muted)]">
          Stock
          <input
            type="number"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="ml-1.5 min-h-[40px] w-20 rounded-lg border border-[var(--nusa-border)] px-2 text-sm text-[var(--nusa-ink)]"
          />
        </label>
        <label className="flex min-h-[40px] items-center gap-1.5 px-2 text-xs font-semibold">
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
            await onSave(Number(stock), Number(price), active);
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

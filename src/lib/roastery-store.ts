"use client";

import { useSyncExternalStore } from "react";
import type {
  CartItem,
  OrderRecord,
  SubscriptionRecord,
} from "@/lib/roastery";

const CART_KEY = "sn_roastery_cart_v1";
const SUBS_KEY = "sn_roastery_subscriptions_v1";
const ORDERS_KEY = "sn_roastery_orders_v1";
const VOUCHER_KEY = "sn_roastery_voucher_v1";
const STORE_EVENT = "sn-roastery-store-change";

const EMPTY_CART: CartItem[] = [];
const EMPTY_SUBS: SubscriptionRecord[] = [];
const EMPTY_ORDERS: OrderRecord[] = [];

const cache = new Map<string, { raw: string | null; parsed: unknown }>();

function emitStoreChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    const prev = cache.get(key);
    if (prev && prev.raw === raw) {
      return prev.parsed as T;
    }
    const parsed = raw ? (JSON.parse(raw) as T) : fallback;
    cache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const raw = JSON.stringify(value);
    window.localStorage.setItem(key, raw);
    cache.set(key, { raw, parsed: value });
    emitStoreChange();
  } catch {
    // Ignore storage quota errors
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(STORE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STORE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getCartItems(): CartItem[] {
  return readStorage<CartItem[]>(CART_KEY, EMPTY_CART);
}

export function addCartItem(item: CartItem): void {
  const current = getCartItems();
  const existingIndex = current.findIndex((entry) => entry.key === item.key);
  if (existingIndex >= 0) {
    const updated = [...current];
    const existing = updated[existingIndex];
    updated[existingIndex] = {
      ...existing,
      quantity: existing.quantity + item.quantity,
    };
    writeStorage(CART_KEY, updated);
    return;
  }
  writeStorage(CART_KEY, [...current, item]);
}

export function updateCartQuantity(key: string, quantity: number): void {
  const current = getCartItems();
  if (quantity <= 0) {
    writeStorage(
      CART_KEY,
      current.filter((entry) => entry.key !== key)
    );
    return;
  }
  writeStorage(
    CART_KEY,
    current.map((entry) =>
      entry.key === key ? { ...entry, quantity } : entry
    )
  );
}

export function removeCartItem(key: string): void {
  const current = getCartItems();
  writeStorage(
    CART_KEY,
    current.filter((entry) => entry.key !== key)
  );
}

export function clearCart(): void {
  writeStorage<CartItem[]>(CART_KEY, []);
  writeStorage<string>(VOUCHER_KEY, "");
}

export function getSavedVoucher(): string {
  return readStorage<string>(VOUCHER_KEY, "");
}

export function saveVoucher(code: string): void {
  writeStorage<string>(VOUCHER_KEY, code.trim().toUpperCase());
}

export function getSubscriptions(): SubscriptionRecord[] {
  return readStorage<SubscriptionRecord[]>(SUBS_KEY, EMPTY_SUBS);
}

export function addSubscription(record: SubscriptionRecord): void {
  const current = getSubscriptions();
  writeStorage(SUBS_KEY, [record, ...current]);
}

export function toggleSubscriptionStatus(id: string): void {
  const current = getSubscriptions();
  writeStorage(
    SUBS_KEY,
    current.map((sub) =>
      sub.id === id
        ? { ...sub, status: sub.status === "Aktif" ? "Dijeda" : "Aktif" }
        : sub
    )
  );
}

export function removeSubscription(id: string): void {
  const current = getSubscriptions();
  writeStorage(
    SUBS_KEY,
    current.filter((sub) => sub.id !== id)
  );
}

export function getOrders(): OrderRecord[] {
  return readStorage<OrderRecord[]>(ORDERS_KEY, EMPTY_ORDERS);
}

export function getOrderById(id: string): OrderRecord | null {
  const orders = getOrders();
  const normalized = id.toUpperCase();
  return orders.find((order) => order.id.toUpperCase() === normalized) ?? null;
}

export function saveOrder(order: OrderRecord): void {
  const current = getOrders();
  writeStorage(ORDERS_KEY, [order, ...current]);
}

export function markOrderPaid(orderId: string): OrderRecord | null {
  const current = getOrders();
  const normalized = orderId.toUpperCase();
  let updatedOrder: OrderRecord | null = null;
  const next = current.map((order) => {
    if (order.id.toUpperCase() === normalized) {
      updatedOrder = {
        ...order,
        status: "Diproses Sangrai",
        paidAt: new Date().toISOString(),
      };
      return updatedOrder;
    }
    return order;
  });
  if (updatedOrder) {
    writeStorage(ORDERS_KEY, next);
  }
  return updatedOrder;
}

export function useCartStore(): CartItem[] {
  return useSyncExternalStore(
    subscribe,
    () => readStorage<CartItem[]>(CART_KEY, EMPTY_CART),
    () => EMPTY_CART
  );
}

export function useVoucherStore(): string {
  return useSyncExternalStore(
    subscribe,
    () => readStorage<string>(VOUCHER_KEY, ""),
    () => ""
  );
}

export function useSubscriptionStore(): SubscriptionRecord[] {
  return useSyncExternalStore(
    subscribe,
    () => readStorage<SubscriptionRecord[]>(SUBS_KEY, EMPTY_SUBS),
    () => EMPTY_SUBS
  );
}

export function useOrderStore(): OrderRecord[] {
  return useSyncExternalStore(
    subscribe,
    () => readStorage<OrderRecord[]>(ORDERS_KEY, EMPTY_ORDERS),
    () => EMPTY_ORDERS
  );
}

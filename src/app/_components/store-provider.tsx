"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CartDrawer } from "./cart-drawer";

interface RoasteryUIContextValue {
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  showToast: (message: string) => void;
}

const RoasteryUIContext = createContext<RoasteryUIContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const openCart = useCallback((): void => {
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback((): void => {
    setIsCartOpen(false);
  }, []);

  const showToast = useCallback((message: string): void => {
    setToastMessage(message);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      timerRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <RoasteryUIContext.Provider
      value={{ isCartOpen, openCart, closeCart, showToast }}
    >
      {children}
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-foreground px-4 py-2.5 text-xs font-medium text-background shadow-lg"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-fresh"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}
    </RoasteryUIContext.Provider>
  );
}

export function useRoasteryUI(): RoasteryUIContextValue {
  const ctx = useContext(RoasteryUIContext);
  if (!ctx) {
    throw new Error("useRoasteryUI must be used inside StoreProvider");
  }
  return ctx;
}

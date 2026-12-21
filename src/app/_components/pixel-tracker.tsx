"use client";

import { useEffect, useRef } from "react";
import {
  trackPixelEvent,
  type PixelEventName,
  type PixelEventPayload,
} from "@/lib/pixel";

interface PixelTrackerProps {
  event: PixelEventName;
  payload?: PixelEventPayload;
}

export function PixelTracker({ event, payload }: PixelTrackerProps) {
  const sentKeyRef = useRef<string>("");
  const payloadKey = JSON.stringify({ event, payload });

  useEffect(() => {
    if (sentKeyRef.current === payloadKey) {
      return;
    }
    sentKeyRef.current = payloadKey;
    trackPixelEvent(event, payload);
  }, [event, payload, payloadKey]);

  return null;
}

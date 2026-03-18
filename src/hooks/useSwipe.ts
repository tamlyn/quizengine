import { useEffect } from "react";
import { useGameStore } from "../store";

const SWIPE_THRESHOLD = 30;

export function useSwipe(element: HTMLElement | null) {
  useEffect(() => {
    if (!element) return;

    let startX = 0;
    let startY = 0;

    function onTouchStart(e: TouchEvent) {
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    }

    function onTouchEnd(e: TouchEvent) {
      const touch = e.changedTouches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
        // Horizontal swipe
        useGameStore.getState().switchLane(dx > 0 ? "right" : "left");
      } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        // Tap — switch lane based on which half of the screen was tapped
        const midX = window.innerWidth / 2;
        useGameStore
          .getState()
          .switchLane(touch.clientX > midX ? "right" : "left");
      }
    }

    function onPointerDown(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      startX = e.clientX;
    }

    function onPointerUp(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        useGameStore.getState().switchLane(dx > 0 ? "right" : "left");
      }
    }

    element.addEventListener("touchstart", onTouchStart, { passive: true });
    element.addEventListener("touchend", onTouchEnd, { passive: true });
    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointerup", onPointerUp);

    return () => {
      element.removeEventListener("touchstart", onTouchStart);
      element.removeEventListener("touchend", onTouchEnd);
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointerup", onPointerUp);
    };
  }, [element]);
}

export function useKeyboard() {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const state = useGameStore.getState();
      if (state.phase !== "playing") return;

      switch (e.key) {
        case "ArrowLeft":
        case "a":
          state.switchLane("left");
          break;
        case "ArrowRight":
        case "d":
          state.switchLane("right");
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

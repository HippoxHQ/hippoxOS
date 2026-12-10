import { useState, useRef, useEffect, useCallback } from "react";
const SCROLLBAR_MIN_LENGTH = 20;
const SCROLLBAR_THICKNESS = 5;
/** Custom horizontal scrollbar for an inner scroll container. */
export const CustomHorizontalScrollbar: React.FC<{ scrollRef: React.RefObject<HTMLDivElement | HTMLTextAreaElement | null> }> = ({ scrollRef }) => {
  const [scrollLeft, setScrollLeft] = useState(0);
  const [metrics, setMetrics] = useState({ thumbWidth: 0, trackWidth: 0, canScroll: false });
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const moveRef = useRef<(e: MouseEvent) => void>(() => {});
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      const { scrollWidth, clientWidth } = el;
      const trackWidth = Math.max(clientWidth, 0);
      const canScroll = scrollWidth > clientWidth;
      const thumbWidth = canScroll ? Math.max(Math.min((clientWidth / scrollWidth) * trackWidth, trackWidth), SCROLLBAR_MIN_LENGTH) : 0;
      setMetrics({ thumbWidth, trackWidth, canScroll });
      setScrollLeft(el.scrollLeft);
    };
    update();
    const onScroll = () => setScrollLeft(el.scrollLeft);
    el.addEventListener("scroll", onScroll);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
    };
  }, [scrollRef]);
  const onMove = useCallback(
    (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const el = scrollRef.current;
      if (!el) return;
      const deltaX = e.clientX - startXRef.current;
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      const scrollableTrackWidth = Math.max(metrics.trackWidth - metrics.thumbWidth, 0);
      if (scrollableTrackWidth <= 0) return;
      const scrollDelta = (deltaX / scrollableTrackWidth) * maxScrollLeft;
      el.scrollLeft = Math.max(0, Math.min(maxScrollLeft, startScrollLeftRef.current + scrollDelta));
      setScrollLeft(el.scrollLeft);
    },
    [scrollRef, metrics],
  );
  useEffect(() => {
    moveRef.current = onMove;
  }, [onMove]);
  const onUp = useCallback(() => {
    draggingRef.current = false;
    document.removeEventListener("mousemove", moveRef.current);
    document.removeEventListener("mouseup", onUp);
  }, []);
  const onDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const el = scrollRef.current;
      if (!el) return;
      draggingRef.current = true;
      startXRef.current = e.clientX;
      startScrollLeftRef.current = el.scrollLeft;
      document.addEventListener("mousemove", moveRef.current);
      document.addEventListener("mouseup", onUp);
    },
    [scrollRef, onUp],
  );
  if (!metrics.canScroll) return null;
  const maxScrollLeft = Math.max((scrollRef.current?.scrollWidth ?? 0) - (scrollRef.current?.clientWidth ?? 0), 1);
  const movable = Math.max(metrics.trackWidth - metrics.thumbWidth, 0);
  const thumbLeft = (scrollLeft / maxScrollLeft) * movable;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: `${SCROLLBAR_THICKNESS}px`,
        zIndex: 5,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: `${thumbLeft}px`,
          bottom: 0,
          height: `${SCROLLBAR_THICKNESS}px`,
          width: `${metrics.thumbWidth}px`,
          background: "var(--border-color)",
          borderRadius: "4px",
          pointerEvents: "auto",
          cursor: "pointer",
          transition: "background 0.2s",
        }}
        onMouseDown={onDown}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--text-tertiary)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "var(--border-color)";
        }}
      />
    </div>
  );
};

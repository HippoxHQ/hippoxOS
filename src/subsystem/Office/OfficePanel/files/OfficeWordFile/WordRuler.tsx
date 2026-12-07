import React, { useEffect, useRef, useState } from "react";
import { subscribeWordFileState } from "./OfficeWordFileState";
export interface WordRulerProps {
  /** Page width in pixels. */
  pageWidth: number;
  /** Left margin in pixels. */
  marginLeft: number;
  /** Right margin in pixels. */
  marginRight: number;
}
/** Base tick interval in pixels at 100% zoom. */
const BASE_TICK_INTERVAL = 20;
/** Major tick every N pixels at 100% zoom. */
const BASE_MAJOR_TICK = 100;
/** Medium tick every N pixels at 100% zoom. */
const BASE_MEDIUM_TICK = 50;
/**
 * Horizontal ruler with margin indicators, spanning full width.
 */
export const WordRuler: React.FC<WordRulerProps> = ({ pageWidth, marginLeft, marginRight }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [zoom, setZoom] = useState(100);
  /** Track container width and scroll position. */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      setContainerWidth(el.clientWidth);
    };
    updateWidth();
    const handleScroll = () => {
      setScrollLeft(el.scrollLeft);
    };
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    el.addEventListener("scroll", handleScroll);
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", handleScroll);
    };
  }, []);
  /** Subscribe to zoom changes. */
  useEffect(() => {
    const unsubscribe = subscribeWordFileState((state) => {
      setZoom(state.zoom);
    });
    return unsubscribe;
  }, []);
  /** Calculate scaled values. */
  const scale = zoom / 100;
  const scaledPageWidth = pageWidth * scale;
  const tickInterval = BASE_TICK_INTERVAL * scale;
  const majorTick = BASE_MAJOR_TICK * scale;
  const mediumTick = BASE_MEDIUM_TICK * scale;
  /** Center the page in the viewport. */
  const pageLeft = Math.max((containerWidth - scaledPageWidth) / 2, 0);
  /** Generate ticks that cover the visible area plus buffer. */
  const ticks: number[] = [];
  const buffer = containerWidth;
  const startX = Math.floor((scrollLeft - buffer) / tickInterval) * tickInterval;
  const endX = scrollLeft + containerWidth + buffer;
  for (let x = startX; x <= endX; x += tickInterval) {
    ticks.push(x);
  }
  /** Generate numbers for major ticks. */
  const numbers: { x: number; value: number }[] = [];
  const numStart = Math.floor((scrollLeft - buffer) / majorTick) * majorTick;
  const numEnd = scrollLeft + containerWidth + buffer;
  for (let x = numStart; x <= numEnd; x += majorTick) {
    numbers.push({ x, value: Math.round(x / scale / 10) });
  }
  return (
    <div
      ref={containerRef}
      style={{
        height: "20px",
        minHeight: "20px",
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border-color)",
        position: "relative",
        overflow: "hidden",
        flexShrink: 0,
        width: "100%",
      }}
    >
      {/* Page indicator */}
      <div
        style={{
          position: "absolute",
          left: `${pageLeft}px`,
          width: `${scaledPageWidth}px`,
          height: "100%",
          top: 0,
          background: "var(--hover-bg)",
          opacity: 0.5,
        }}
      />
      {/* Ticks - infinite in both directions */}
      {ticks.map((x, i) => {
        const isMajor = Math.abs(x % majorTick) < 0.5;
        const isMedium = !isMajor && Math.abs(x % mediumTick) < 0.5;
        return (
          <div
            key={`tick-${i}`}
            style={{
              position: "absolute",
              left: `${x}px`,
              bottom: 0,
              width: "1px",
              height: isMajor ? "10px" : isMedium ? "7px" : "4px",
              background: "var(--text-tertiary)",
            }}
          />
        );
      })}
      {/* Numbers on major ticks */}
      {numbers.map((num, i) => (
        <span
          key={`num-${i}`}
          style={{
            position: "absolute",
            left: `${num.x + 2}px`,
            bottom: "8px",
            fontSize: "8px",
            color: "var(--text-tertiary)",
            userSelect: "none",
          }}
        >
          {num.value}
        </span>
      ))}
    </div>
  );
};

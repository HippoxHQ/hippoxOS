import React, { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minus, Plus, ChevronUp } from "lucide-react";
import { ZOOM_PRESETS, getZoomPresetLabel } from "./hooks/useWordShortcuts";
import { OFFICE_WORD_EVENTS, dispatchOfficeWordEvent } from "../../../WindowEvent/OfficeWordWindowEventManager";
/** Word status bar props. */
export interface WordStatusBarProps {
  isZh: boolean;
}
/** Custom scrollbar geometry constants. */
const SCROLLBAR_THICKNESS = 5;
const SCROLLBAR_MIN_LENGTH = 20;
/**
 * Word status bar with page info, word count, and zoom controls.
 */
export const WordStatusBar: React.FC<WordStatusBarProps> = ({ isZh }) => {
  const [zoomMenuOpen, setZoomMenuOpen] = useState(false);
  const [sliderValue, setSliderValue] = useState(100);
  const [zoom, setZoom] = useState(100);
  const [stats, setStats] = useState({ page: 1, totalPages: 1, wordCount: 0, charCount: 0 });
  const zoomMenuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [metrics, setMetrics] = useState({ thumbHeight: 0, trackHeight: 0, canScroll: false });
  /** Sync state from editor events. */
  useEffect(() => {
    const handleZoomChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.zoom === "number") {
        setZoom(detail.zoom);
        setSliderValue(detail.zoom);
      }
    };
    const handleStatsChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setStats(detail);
      }
    };
    window.addEventListener(OFFICE_WORD_EVENTS.ZOOM_CHANGE, handleZoomChange);
    window.addEventListener(OFFICE_WORD_EVENTS.STATS_CHANGE, handleStatsChange);
    return () => {
      window.removeEventListener(OFFICE_WORD_EVENTS.ZOOM_CHANGE, handleZoomChange);
      window.removeEventListener(OFFICE_WORD_EVENTS.STATS_CHANGE, handleStatsChange);
    };
  }, []);
  /** Close zoom menu on outside click. */
  useEffect(() => {
    if (!zoomMenuOpen) return;
    const close = (e: MouseEvent) => {
      if (zoomMenuRef.current && !zoomMenuRef.current.contains(e.target as Node)) {
        setZoomMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [zoomMenuOpen]);
  /** Update scrollbar metrics for zoom menu. */
  useEffect(() => {
    const el = listRef.current;
    if (!el || !zoomMenuOpen) return;
    const update = () => {
      const { scrollHeight, clientHeight } = el;
      const trackHeight = Math.max(clientHeight, 0);
      const canScroll = scrollHeight > clientHeight;
      const thumbHeight = canScroll ? Math.max(Math.min((clientHeight / scrollHeight) * trackHeight, trackHeight), SCROLLBAR_MIN_LENGTH) : 0;
      setMetrics({ thumbHeight, trackHeight: canScroll ? trackHeight : 0, canScroll });
      setScrollTop(el.scrollTop);
    };
    update();
    el.addEventListener("scroll", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [zoomMenuOpen]);
  /** Handle zoom slider change. */
  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setSliderValue(value);
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: value });
  }, []);
  /** Handle zoom button click. */
  const handleZoomButton = useCallback(
    (delta: number) => {
      const newZoom = Math.max(25, Math.min(400, zoom + delta));
      dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: newZoom });
    },
    [zoom],
  );
  /** Handle zoom preset click. */
  const handleZoomPreset = useCallback((value: number) => {
    if (value > 0) {
      dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ZOOM_CHANGE, { zoom: value });
    }
    setZoomMenuOpen(false);
  }, []);
  /** Get current zoom label. */
  const getZoomLabel = useCallback(() => {
    return getZoomPresetLabel(zoom, isZh);
  }, [zoom, isZh]);
  /** Thumb position for zoom menu scrollbar. */
  const maxScrollTop = Math.max((listRef.current?.scrollHeight ?? 0) - (listRef.current?.clientHeight ?? 0), 1);
  const movable = Math.max(metrics.trackHeight - metrics.thumbHeight, 0);
  const thumbTop = (scrollTop / maxScrollTop) * movable;
  return (
    <div
      style={{
        height: "28px",
        minHeight: "28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 12px",
        background: "var(--bg-secondary)",
        borderTop: "1px solid var(--border-color)",
        fontSize: "12px",
        color: "var(--text-tertiary)",
        flexShrink: 0,
        position: "relative",
      }}
    >
      {/* Left: page info and word count */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <span>
          {isZh ? "页面" : "Page"} {stats.page}/{stats.totalPages}
        </span>
        <span>
          {isZh ? "字数" : "Words"}: {stats.wordCount}
        </span>
      </div>
      {/* Right: zoom controls */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {/* Zoom percentage dropdown (left of minus) */}
        <div ref={zoomMenuRef} style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setZoomMenuOpen((v) => !v)}
            style={{
              height: "22px",
              padding: "0 8px",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              border: "none",
              borderRadius: "3px",
              background: "transparent",
              color: "var(--text-tertiary)",
              cursor: "pointer",
              fontSize: "12px",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--hover-bg)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-tertiary)";
            }}
          >
            {getZoomLabel()}
            <ChevronUp size={12} />
          </button>
          {zoomMenuOpen && (
            <div
              style={{
                position: "absolute",
                bottom: "100%",
                right: 0,
                marginBottom: "2px",
                minWidth: "120px",
                maxHeight: "200px",
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-color)",
                borderRadius: "4px",
                boxShadow: "0 -4px 12px rgba(0,0,0,0.25)",
                zIndex: 1300,
                overflow: "hidden",
              }}
            >
              <div
                ref={listRef}
                onScroll={() => {
                  if (listRef.current) setScrollTop(listRef.current.scrollTop);
                }}
                style={{
                  maxHeight: "200px",
                  overflowY: "auto",
                  overflowX: "hidden",
                  paddingRight: `${SCROLLBAR_THICKNESS}px`,
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
                className="word-zoom-menu-list"
              >
                {ZOOM_PRESETS.map((preset) => (
                  <div
                    key={preset.value}
                    onClick={() => handleZoomPreset(preset.value)}
                    style={{
                      padding: "6px 12px",
                      fontSize: "12px",
                      color: preset.value === zoom ? "var(--accent-color)" : "var(--text-primary)",
                      background: preset.value === zoom ? "var(--hover-bg)" : "transparent",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                    onMouseEnter={(e) => {
                      if (preset.value !== zoom) e.currentTarget.style.background = "var(--hover-bg)";
                    }}
                    onMouseLeave={(e) => {
                      if (preset.value !== zoom) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    {getZoomPresetLabel(preset.value, isZh)}
                  </div>
                ))}
              </div>
              {metrics.canScroll && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: `${SCROLLBAR_THICKNESS}px`,
                    pointerEvents: "none",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: `${thumbTop}px`,
                      right: 0,
                      width: `${SCROLLBAR_THICKNESS}px`,
                      height: `${metrics.thumbHeight}px`,
                      background: "var(--border-color)",
                      borderRadius: "4px",
                    }}
                  />
                </div>
              )}
              <style>{`
                .word-zoom-menu-list::-webkit-scrollbar { display: none; width: 0; height: 0; }
              `}</style>
            </div>
          )}
        </div>
        {/* Zoom out button */}
        <button
          type="button"
          onClick={() => handleZoomButton(-10)}
          title={isZh ? "缩小" : "Zoom out"}
          style={{
            width: "22px",
            height: "22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            borderRadius: "3px",
            background: "transparent",
            color: "var(--text-tertiary)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-tertiary)";
          }}
        >
          <Minus size={14} />
        </button>
        {/* Zoom slider */}
        <input
          type="range"
          min={25}
          max={400}
          value={sliderValue}
          onChange={handleSliderChange}
          style={{
            width: "80px",
            height: "4px",
            cursor: "pointer",
            accentColor: "var(--accent-color)",
          }}
        />
        {/* Zoom in button */}
        <button
          type="button"
          onClick={() => handleZoomButton(10)}
          title={isZh ? "放大" : "Zoom in"}
          style={{
            width: "22px",
            height: "22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            borderRadius: "3px",
            background: "transparent",
            color: "var(--text-tertiary)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-tertiary)";
          }}
        >
          <Plus size={14} />
        </button>
        {/* Fullscreen toggle (right of plus) */}
        <button
          type="button"
          onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.TOGGLE_FULLSCREEN)}
          title={isZh ? "全屏" : "Fullscreen"}
          style={{
            width: "22px",
            height: "22px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            borderRadius: "3px",
            background: "transparent",
            color: "var(--text-tertiary)",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-tertiary)";
          }}
        >
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  );
};

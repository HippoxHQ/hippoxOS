import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
export interface DropdownOption {
  value: string;
  label: string;
}
export interface WordDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  width?: number;
  placeholder?: string;
}
/** Custom scrollbar geometry constants. */
const SCROLLBAR_THICKNESS = 5;
const SCROLLBAR_MIN_LENGTH = 20;
export const WordDropdown: React.FC<WordDropdownProps> = ({ options, value, onChange, width = 90, placeholder }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [metrics, setMetrics] = useState({ thumbHeight: 0, trackHeight: 0, canScroll: false });
  const selected = options.find((o) => o.value === value);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  useEffect(() => {
    const el = listRef.current;
    if (!el || !open) return;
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
  }, [open]);
  const handleScroll = () => {
    if (listRef.current) setScrollTop(listRef.current.scrollTop);
  };
  const maxScrollTop = Math.max((listRef.current?.scrollHeight ?? 0) - (listRef.current?.clientHeight ?? 0), 1);
  const movable = Math.max(metrics.trackHeight - metrics.thumbHeight, 0);
  const thumbTop = (scrollTop / maxScrollTop) * movable;
  return (
    <div ref={containerRef} style={{ position: "relative", width: `${width}px`, flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          height: "22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "4px",
          padding: "0 6px",
          background: "var(--bg-primary)",
          border: "1px solid var(--border-color)",
          borderRadius: "3px",
          color: "var(--text-primary)",
          fontSize: "11px",
          cursor: "pointer",
          outline: "none",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selected?.label || placeholder || value}</span>
        <ChevronDown size={10} style={{ flexShrink: 0, color: "var(--text-tertiary)" }} />
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            marginTop: "2px",
            minWidth: "100%",
            maxHeight: "200px",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            borderRadius: "4px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            zIndex: 1300,
            overflow: "hidden",
          }}
        >
          <div
            ref={listRef}
            onScroll={handleScroll}
            style={{
              maxHeight: "200px",
              overflowY: "auto",
              overflowX: "hidden",
              paddingRight: `${SCROLLBAR_THICKNESS}px`,
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            className="word-dropdown-list"
          >
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  padding: "5px 8px",
                  fontSize: "11px",
                  color: opt.value === value ? "var(--accent-color)" : "var(--text-primary)",
                  background: opt.value === value ? "var(--hover-bg)" : "transparent",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                onMouseEnter={(e) => {
                  if (opt.value !== value) e.currentTarget.style.background = "var(--hover-bg)";
                }}
                onMouseLeave={(e) => {
                  if (opt.value !== value) e.currentTarget.style.background = "transparent";
                }}
              >
                {opt.label}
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
            .word-dropdown-list::-webkit-scrollbar { display: none; width: 0; height: 0; }
          `}</style>
        </div>
      )}
    </div>
  );
};

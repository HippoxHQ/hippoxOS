import React, { useState, useMemo, useRef, useEffect } from "react";
import { NumberInput } from "./NumberInput";
export interface CommonColorPickerProps {
  /** Current color value in hex format (#rrggbb) */
  color: string;
  /** Callback when color changes */
  onChange: (color: string) => void;
  /** Alpha value (0-255), optional */
  alpha?: number;
  /** Callback when alpha changes, optional */
  onAlphaChange?: (alpha: number) => void;
  /** Show alpha slider, default true if alpha props provided */
  showAlpha?: boolean;
  /** Optional className for the outer container */
  className?: string;
  /** Optional style override for the outer container */
  style?: React.CSSProperties;
}
/**
 * Slider style ID and CSS.
 */
const SLIDER_STYLE_ID = "common-color-picker-slider-styles";
const SLIDER_CSS = `
  input[type="range"].common-color-picker-slider {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 100% !important;
    height: 18px !important;
    border-radius: 5px !important;
    outline: none !important;
    cursor: pointer !important;
    border: 1px solid var(--border-color) !important;
  }
  input[type="range"].common-color-picker-slider::-webkit-slider-runnable-track {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 100% !important;
    height: 18px !important;
    border-radius: 5px !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
  }
  input[type="range"].common-color-picker-slider::-webkit-slider-thumb {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 10px !important;
    height: 16px !important;
    border-radius: 3px !important;
    background: #ffffff !important;
    border: 1px solid rgba(0, 0, 0, 0.6) !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
    cursor: pointer !important;
    margin-top: 1px !important;
  }
  input[type="range"].common-color-picker-slider::-moz-range-track {
    height: 18px !important;
    border-radius: 5px !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
  }
  input[type="range"].common-color-picker-slider::-moz-range-thumb {
    width: 10px !important;
    height: 16px !important;
    border-radius: 3px !important;
    background: #ffffff !important;
    border: 1px solid rgba(0, 0, 0, 0.6) !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5) !important;
    cursor: pointer !important;
  }
`;
/**
 * Convert an "#rrggbb" string into its r/g/b components (0-255).
 */
const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const int = parseInt(full || "000000", 16);
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
};
/**
 * Convert r/g/b (0-255) into an "#rrggbb" string.
 */
const rgbToHex = (r: number, g: number, b: number): string => {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};
/**
 * Convert HSV (h 0-360, s/v 0-100) back into an rgb triple.
 */
const hsvToRgb = (h: number, s: number, v: number) => {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (h < 60) {
    rp = c;
    gp = x;
  } else if (h < 120) {
    rp = x;
    gp = c;
  } else if (h < 180) {
    gp = c;
    bp = x;
  } else if (h < 240) {
    gp = x;
    bp = c;
  } else if (h < 300) {
    rp = x;
    bp = c;
  } else {
    rp = c;
    bp = x;
  }
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
};
/**
 * Convert an "#rrggbb" hex into HSV.
 */
const hexToHsv = (hex: string): { h: number; s: number; v: number } => {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h: Math.round(h), s: Math.round(s * 100), v: Math.round(max * 100) };
};
/**
 * Reusable color picker panel with full color selection tools.
 */
const CommonColorPicker: React.FC<CommonColorPickerProps> = ({ color, onChange, alpha, onAlphaChange, showAlpha = true, className, style }) => {
  const pickerDraggingRef = useRef(false);
  const [activeTab, setActiveTab] = useState<"rgb" | "hsb" | "gray">("rgb");
  const { r, g, b } = useMemo(() => hexToRgb(color), [color]);
  const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  const finalHex = useMemo(() => rgbToHex(r, g, b), [r, g, b]);
  const [localHsv, setLocalHsv] = useState<{ h: number; s: number; v: number }>(() => hexToHsv(color));
  // Sync localHsv when color changes externally
  useEffect(() => {
    setLocalHsv(hexToHsv(color));
  }, [color]);
  // Inject slider styles
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!document.getElementById(SLIDER_STYLE_ID)) {
      const el = document.createElement("style");
      el.id = SLIDER_STYLE_ID;
      el.textContent = SLIDER_CSS;
      document.head.appendChild(el);
    }
  }, []);
  const commitRgb = (next: { r?: number; g?: number; b?: number }) => {
    const nr = next.r ?? r;
    const ng = next.g ?? g;
    const nb = next.b ?? b;
    const hex = rgbToHex(nr, ng, nb);
    onChange(hex);
  };
  const commitHsv = (next: { h?: number; s?: number; v?: number }) => {
    const merged = {
      h: next.h ?? localHsv.h,
      s: next.s ?? localHsv.s,
      v: next.v ?? localHsv.v,
    };
    setLocalHsv(merged);
    const rgb = hsvToRgb(merged.h, merged.s, merged.v);
    onChange(rgbToHex(rgb.r, rgb.g, rgb.b));
  };
  const commitGray = (value: number) => {
    const v = Math.max(0, Math.min(255, Math.round(value)));
    onChange(rgbToHex(v, v, v));
    setLocalHsv({ h: localHsv.h, s: localHsv.s, v: Math.round((v / 255) * 100) });
  };
  const handlePickerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const pointerId = e.pointerId;
    try {
      el.setPointerCapture(pointerId);
    } catch {
      // Ignore.
    }
    pickerDraggingRef.current = true;
    const update = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      const s = Math.round((x / rect.width) * 100);
      const v = Math.round(100 - (y / rect.height) * 100);
      commitHsv({ s, v });
    };
    update(e.clientX, e.clientY);
    const stopDrag = () => {
      pickerDraggingRef.current = false;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", stopDrag);
      window.removeEventListener("pointercancel", stopDrag);
      window.removeEventListener("blur", stopDrag);
      try {
        if (el.hasPointerCapture?.(pointerId)) {
          el.releasePointerCapture(pointerId);
        }
      } catch {}
    };
    const handleMove = (ev: PointerEvent) => {
      if (!pickerDraggingRef.current) return;
      if ((ev.buttons & 1) === 0) {
        stopDrag();
        return;
      }
      update(ev.clientX, ev.clientY);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", stopDrag);
    window.addEventListener("pointercancel", stopDrag);
    window.addEventListener("blur", stopDrag);
  };
  const rowLabelStyle: React.CSSProperties = {
    width: "14px",
    flexShrink: 0,
    fontSize: "11px",
    color: "var(--text-secondary)",
    textAlign: "center",
  };
  const renderSliderRow = (label: string, value: number, min: number, max: number, background: string, onChangeRow: (v: number) => void) => (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <span style={rowLabelStyle}>{label}</span>
      <input className="common-color-picker-slider" type="range" min={min} max={max} value={value} onChange={(e) => onChangeRow(Number(e.target.value))} style={{ flex: 1, background }} />
      <NumberInput
        value={String(value)}
        onChange={(v) => {
          const parsed = Number(v);
          if (!Number.isNaN(parsed)) onChangeRow(parsed);
        }}
        min={min}
        max={max}
        step={1}
        width={64}
        align="right"
      />
    </div>
  );
  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
        background: "var(--bg-secondary)",
        ...style,
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          padding: "10px",
          display: "flex",
          flexDirection: "column",
          gap: "5px",
        }}
      >
        <div
          onPointerDown={handlePickerPointerDown}
          style={{
            position: "relative",
            width: "100%",
            height: "120px",
            borderRadius: "5px",
            border: "1px solid var(--border-color)",
            flexShrink: 0,
            cursor: "crosshair",
            background: "linear-gradient(to top, #000, rgba(0,0,0,0)), " + "linear-gradient(to right, #fff, rgba(255,255,255,0)), " + `hsl(${localHsv.h}, 100%, 50%)`,
            touchAction: "none",
            userSelect: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: `${localHsv.s}%`,
              top: `${100 - localHsv.v}%`,
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              border: "2px solid #fff",
              boxShadow: "0 0 0 1px rgba(0,0,0,0.6)",
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
            }}
          />
        </div>
        <input
          className="common-color-picker-slider"
          type="range"
          min={0}
          max={360}
          value={localHsv.h}
          onChange={(e) => commitHsv({ h: Number(e.target.value) })}
          style={{
            width: "100%",
            background: "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
          }}
        />
        <div style={{ display: "flex", gap: "4px" }}>
          {(["rgb", "hsb", "gray"] as const).map((tab) => {
            const isActive = activeTab === tab;
            const label = tab === "rgb" ? "RGBA" : tab === "hsb" ? "HSBA" : "灰度";
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  height: "24px",
                  borderRadius: "5px",
                  border: isActive ? "1px solid var(--accent-color)" : "1px solid var(--border-color)",
                  background: isActive ? "var(--accent-glow, rgba(0,102,204,0.18))" : "transparent",
                  color: isActive ? "var(--accent-color)" : "var(--text-secondary)",
                  cursor: "pointer",
                  fontSize: "12px",
                  outline: "none",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            padding: "6px",
            borderRadius: "5px",
            border: "1px solid var(--border-color)",
            background: "var(--bg-secondary)",
          }}
        >
          {activeTab === "rgb" && (
            <>
              {renderSliderRow("R", r, 0, 255, "linear-gradient(to right, #000, #f00)", (v) => commitRgb({ r: v }))}
              {renderSliderRow("G", g, 0, 255, "linear-gradient(to right, #000, #0f0)", (v) => commitRgb({ g: v }))}
              {renderSliderRow("B", b, 0, 255, "linear-gradient(to right, #000, #00f)", (v) => commitRgb({ b: v }))}
              {showAlpha && alpha !== undefined && onAlphaChange && renderSliderRow("A", alpha, 0, 255, "linear-gradient(to right, transparent, #000)", (v) => onAlphaChange(v))}
            </>
          )}
          {activeTab === "hsb" && (
            <>
              {renderSliderRow("H", localHsv.h, 0, 360, "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)", (v) => commitHsv({ h: v }))}
              {renderSliderRow("S", localHsv.s, 0, 100, "linear-gradient(to right, #808080, #ff0000)", (v) => commitHsv({ s: v }))}
              {renderSliderRow("B", localHsv.v, 0, 100, "linear-gradient(to right, #000000, #ffffff)", (v) => commitHsv({ v: v }))}
              {showAlpha && alpha !== undefined && onAlphaChange && renderSliderRow("A", alpha, 0, 255, "linear-gradient(to right, transparent, #000)", (v) => onAlphaChange(v))}
            </>
          )}
          {activeTab === "gray" && (
            <>
              {renderSliderRow("v", gray, 0, 255, "linear-gradient(to right, #000000, #ffffff)", (v) => commitGray(v))}
              {showAlpha && alpha !== undefined && onAlphaChange && renderSliderRow("A", alpha, 0, 255, "linear-gradient(to right, transparent, #000)", (v) => onAlphaChange(v))}
            </>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)", width: "64px", flexShrink: 0 }}>Color</span>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flex: 1 }}>
            <div
              title={finalHex}
              style={{
                width: "24px",
                height: "24px",
                flexShrink: 0,
                borderRadius: "5px",
                border: "1px solid var(--border-color)",
                background: finalHex,
              }}
            />
            <span
              style={{
                fontSize: "11px",
                color: "var(--text-secondary)",
                fontFamily: "monospace",
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap",
              }}
            >
              {finalHex}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CommonColorPicker;

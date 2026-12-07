import React, { useEffect, useRef } from "react";
export interface RibbonColorPickerProps {
  /** Whether the picker is open. */
  open: boolean;
  /** Close callback. */
  onClose: () => void;
  /** Color select callback. */
  onSelect: (color: string) => void;
  /** Currently selected color. */
  currentColor: string;
  /** i18n flag. */
  isZh: boolean;
}
/** Standard color palette. */
const STANDARD_COLORS = ["#000000", "#444444", "#666666", "#999999", "#CCCCCC", "#FFFFFF", "#FF0000", "#FF6600", "#FF9900", "#FFCC00", "#FFFF00", "#CCFF00", "#00FF00", "#00CC66", "#00CCCC", "#0099FF", "#0066FF", "#0000FF", "#6600FF", "#9900FF", "#CC00FF", "#FF00FF", "#FF0099", "#FF0066"];
/** Theme color palette. */
const THEME_COLORS = ["#C00000", "#FF0000", "#FFC000", "#FFD966", "#70AD47", "#00B050", "#00B0F0", "#0070C0", "#002060", "#7030A0", "#C55A11", "#843C0C"];
/**
 * Color picker popup with standard and theme palettes plus custom color.
 */
export const RibbonColorPicker: React.FC<RibbonColorPickerProps> = ({ open, onClose, onSelect, currentColor, isZh }) => {
  const popupRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      ref={popupRef}
      style={{
        position: "absolute",
        top: "100%",
        left: 0,
        marginTop: "4px",
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "6px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        zIndex: 1400,
        padding: "12px",
        width: "240px",
      }}
    >
      <div style={{ marginBottom: "10px" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>{isZh ? "标准色" : "Standard Colors"}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "4px" }}>
          {STANDARD_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => {
                onSelect(color);
                onClose();
              }}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "4px",
                border: currentColor === color ? "2px solid var(--accent-color)" : "1px solid var(--border-color)",
                background: color,
                cursor: "pointer",
                padding: 0,
              }}
              title={color}
            />
          ))}
        </div>
      </div>
      <div style={{ marginBottom: "10px" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>{isZh ? "主题色" : "Theme Colors"}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "4px" }}>
          {THEME_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => {
                onSelect(color);
                onClose();
              }}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "4px",
                border: currentColor === color ? "2px solid var(--accent-color)" : "1px solid var(--border-color)",
                background: color,
                cursor: "pointer",
                padding: 0,
              }}
              title={color}
            />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", borderTop: "1px solid var(--border-color)", paddingTop: "10px" }}>
        <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{isZh ? "自定义:" : "Custom:"}</span>
        <input type="color" value={currentColor} onChange={(e) => onSelect(e.target.value)} style={{ width: "40px", height: "28px", border: "1px solid var(--border-color)", borderRadius: "4px", cursor: "pointer" }} />
        <button
          type="button"
          onClick={() => {
            onSelect("");
            onClose();
          }}
          style={{
            padding: "4px 12px",
            fontSize: "13px",
            border: "1px solid var(--border-color)",
            borderRadius: "4px",
            background: "var(--bg-primary)",
            color: "var(--text-primary)",
            cursor: "pointer",
          }}
        >
          {isZh ? "无填充" : "No Fill"}
        </button>
      </div>
    </div>
  );
};

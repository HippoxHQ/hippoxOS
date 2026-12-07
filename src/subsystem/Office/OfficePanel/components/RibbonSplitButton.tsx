import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
export interface RibbonSplitButtonProps {
  /** Icon element to display. */
  icon: React.ReactNode;
  /** Optional label below icon. */
  label?: string;
  /** Whether the button is in active state. */
  active?: boolean;
  /** Whether the button is disabled. */
  disabled?: boolean;
  /** Callback when left half (apply action) is clicked. */
  onApply?: () => void;
  /** Callback when right half (select value) is clicked. Receives button rect for positioning. */
  onSelect?: (rect: DOMRect) => void;
  /** Whether the right dropdown is currently open. */
  dropdownOpen?: boolean;
}
/**
 * Split button with left apply-action half and right select-value half.
 */
export const RibbonSplitButton: React.FC<RibbonSplitButtonProps> = ({ icon, label, active, disabled, onApply, onSelect, dropdownOpen }) => {
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const baseHeight = label ? "44px" : "32px";
  const halfBase: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "2px",
    height: baseHeight,
    padding: label ? "3px 4px" : "3px 5px",
    border: "1px solid transparent",
    background: "transparent",
    color: disabled ? "var(--text-tertiary)" : "var(--text-primary)",
    cursor: disabled ? "not-allowed" : "pointer",
    fontSize: "11px",
    lineHeight: 1,
    opacity: disabled ? 0.4 : 1,
  };
  const getHalfBg = (side: "left" | "right"): string => {
    if (active || dropdownOpen) return "var(--hover-bg)";
    if (hoverSide === side) return "var(--hover-bg)";
    return "transparent";
  };
  const handleRightClick = () => {
    if (disabled || !onSelect || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    onSelect(rect);
  };
  return (
    <div
      ref={containerRef}
      style={{ display: "flex", alignItems: "stretch", position: "relative" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoverSide(null);
      }}
    >
      <button
        type="button"
        title={label}
        disabled={disabled}
        onClick={onApply}
        style={{
          ...halfBase,
          minWidth: label ? "36px" : "24px",
          borderRadius: "4px 0 0 4px",
          borderRight: isHovered ? "1px solid var(--border-color)" : "1px solid transparent",
          borderColor: isHovered ? "var(--border-color)" : "transparent",
          background: getHalfBg("left"),
        }}
        onMouseEnter={() => setHoverSide("left")}
      >
        <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
        {label && <span style={{ whiteSpace: "nowrap" }}>{label}</span>}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={handleRightClick}
        style={{
          ...halfBase,
          width: "16px",
          padding: 0,
          borderRadius: "0 4px 4px 0",
          borderLeft: "none",
          borderColor: isHovered ? "var(--border-color)" : "transparent",
          background: getHalfBg("right"),
        }}
        onMouseEnter={() => setHoverSide("right")}
      >
        <ChevronDown size={10} />
      </button>
    </div>
  );
};

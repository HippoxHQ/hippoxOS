import React, { useRef } from "react";
import { ChevronDown } from "lucide-react";
export interface RibbonMenuButtonProps {
  /** Icon element to display. */
  icon: React.ReactNode;
  /** Label below icon. */
  label: string;
  /** Whether the button is in active state. */
  active?: boolean;
  /** Whether the button is disabled. */
  disabled?: boolean;
  /** Callback when button is clicked. Receives button rect for positioning. */
  onClick?: (rect: DOMRect) => void;
  /** Whether this specific button's dropdown is currently open. */
  dropdownOpen?: boolean;
}
/**
 * Ribbon button with dropdown indicator. Clicking anywhere opens the dropdown.
 */
export const RibbonMenuButton: React.FC<RibbonMenuButtonProps> = ({ icon, label, active, disabled, onClick, dropdownOpen }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const handleClick = () => {
    if (disabled || !onClick || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    onClick(rect);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        disabled={disabled}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "40px",
          height: "32px",
          borderRadius: "4px",
          border: "1px solid transparent",
          background: active || dropdownOpen ? "var(--hover-bg)" : "transparent",
          color: disabled ? "var(--text-tertiary)" : "var(--text-primary)",
          cursor: disabled ? "not-allowed" : "pointer",
          position: "relative",
          opacity: disabled ? 0.4 : 1,
        }}
        onMouseEnter={(e) => {
          if (!disabled && !active && !dropdownOpen) e.currentTarget.style.background = "var(--hover-bg)";
        }}
        onMouseLeave={(e) => {
          if (!active && !dropdownOpen) e.currentTarget.style.background = "transparent";
        }}
      >
        {icon}
        <span
          style={{
            position: "absolute",
            bottom: "2px",
            right: "2px",
            width: "10px",
            height: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--text-tertiary)",
          }}
        >
          <ChevronDown size={8} />
        </span>
      </button>
      <span style={{ fontSize: "11px", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{label}</span>
    </div>
  );
};

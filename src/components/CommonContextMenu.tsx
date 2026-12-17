import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
/**
 * A single item in the context menu.
 */
export interface CommonContextMenuItem {
  /** Unique identifier */
  id: string;
  /** Display icon */
  icon?: React.ReactNode;
  /** Display label (already localized by caller) */
  label: string;
  /** Nested submenu items */
  children?: CommonContextMenuItem[];
  /** Whether the item is disabled */
  disabled?: boolean;
  /** Whether the item is a divider line */
  divider?: boolean;
  /** Danger styling (e.g., delete actions) */
  danger?: boolean;
}
/**
 * Props for the reusable CommonContextMenu component.
 */
export interface CommonContextMenuProps {
  /** Menu items to render at the top level */
  items: CommonContextMenuItem[];
  /** Anchor position (viewport coordinates) where the menu should open */
  position: { top: number; left: number };
  /** Callback fired when a leaf item is clicked */
  onItemClick?: (item: CommonContextMenuItem) => void;
  /** Callback fired when the menu should close */
  onClose: () => void;
  /** When true, automatically insert divider lines between items */
  showDividers?: boolean;
}
/** Horizontal offset applied to the menu anchor position (pixels). */
const MENU_OFFSET_X = 12;
/**
 * Generic context menu with support for submenus, dividers, and viewport clamping.
 * All labels and icons are provided by the caller.
 */
const CommonContextMenu: React.FC<CommonContextMenuProps> = ({ items, position, onItemClick, onClose, showDividers = false }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [adjusted, setAdjusted] = useState<{ top: number; left: number }>({
    top: position.top,
    left: position.left + MENU_OFFSET_X,
  });
  const [openSubId, setOpenSubId] = useState<string | null>(null);
  const [subPosition, setSubPosition] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    let top = position.top;
    let left = position.left + MENU_OFFSET_X;
    if (top + rect.height > window.innerHeight - gap) {
      top = Math.max(gap, window.innerHeight - rect.height - gap);
    }
    if (left + rect.width > window.innerWidth - gap) {
      left = Math.max(gap, window.innerWidth - rect.width - gap);
    }
    setAdjusted({ top, left });
  }, [position]);
  /**
   * Close the menu when clicking outside or pressing Escape.
   */
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);
  /**
   * Build the final render list with optional auto dividers.
   */
  const buildRenderList = (rawItems: CommonContextMenuItem[]): CommonContextMenuItem[] => {
    if (!showDividers) return rawItems;
    const result: CommonContextMenuItem[] = [];
    rawItems.forEach((item, index) => {
      if (index > 0) {
        result.push({
          id: `auto-divider-${index}`,
          label: "",
          divider: true,
        });
      }
      result.push(item);
    });
    return result;
  };
  /**
   * Render a single menu item.
   */
  const renderMenuItem = (item: CommonContextMenuItem) => {
    if (item.divider) {
      return (
        <div
          key={item.id}
          style={{
            height: "1px",
            background: "var(--border-color)",
            margin: "4px 4px",
            opacity: 0.5,
            pointerEvents: "none",
            userSelect: "none",
          }}
        />
      );
    }
    const hasChildren = !!(item.children && item.children.length);
    const isSubOpen = openSubId === item.id;
    const textColor = item.danger ? "#e5484d" : isSubOpen ? "var(--text-primary)" : "var(--text-secondary)";
    return (
      <React.Fragment key={item.id}>
        <div
          style={{ position: "relative" }}
          onMouseEnter={(e) => {
            if (hasChildren) {
              setOpenSubId(item.id);
              const rowRect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
              setSubPosition({
                top: rowRect.top,
                left: rowRect.right + 2,
              });
            } else {
              setOpenSubId(null);
            }
          }}
        >
          <button
            className="common-context-menu-item"
            disabled={item.disabled}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              width: "100%",
              padding: "5px 8px",
              border: "none",
              background: isSubOpen ? "var(--hover-bg)" : "transparent",
              color: textColor,
              borderRadius: "3px",
              cursor: item.disabled ? "not-allowed" : "pointer",
              fontSize: "12px",
              textAlign: "left",
              outline: "none",
              opacity: item.disabled ? 0.4 : 1,
            }}
            onMouseEnter={(e) => {
              if (!item.disabled) {
                e.currentTarget.style.background = "var(--hover-bg)";
                e.currentTarget.style.color = item.danger ? "#e5484d" : "var(--text-primary)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isSubOpen) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = textColor;
              }
            }}
            onClick={() => {
              if (item.disabled) return;
              if (hasChildren) {
                setOpenSubId(isSubOpen ? null : item.id);
              } else {
                onItemClick?.(item);
                onClose();
              }
            }}
          >
            {item.icon && (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "14px",
                  height: "14px",
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </span>
            )}
            <span
              style={{
                flex: 1,
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
            </span>
            {hasChildren && <ChevronRight size={11} style={{ flexShrink: 0, color: "var(--text-secondary)" }} />}
          </button>
          {hasChildren && isSubOpen && (
            <div
              className="common-context-menu-submenu"
              style={{
                position: "fixed",
                top: subPosition.top,
                left: subPosition.left,
                minWidth: "114px",
                width: "max-content",
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-color)",
                borderRadius: "4px",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
                padding: "3px",
                zIndex: 1201,
              }}
              onMouseEnter={() => setOpenSubId(item.id)}
              onMouseLeave={() => setOpenSubId(null)}
            >
              {buildRenderList(item.children!).map((sub) => renderMenuItem(sub))}
            </div>
          )}
        </div>
      </React.Fragment>
    );
  };
  const renderItems = buildRenderList(items);
  return (
    <div
      ref={menuRef}
      className="common-context-menu"
      style={{
        position: "fixed",
        top: adjusted.top,
        left: adjusted.left,
        minWidth: "140px",
        width: "max-content",
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "4px",
        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
        padding: "3px",
        zIndex: 1200,
        userSelect: "none",
      }}
    >
      {renderItems.map((item) => renderMenuItem(item))}
    </div>
  );
};
export default CommonContextMenu;

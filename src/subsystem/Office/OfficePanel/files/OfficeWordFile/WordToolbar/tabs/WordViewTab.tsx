import React, { useEffect, useRef, useState } from "react";
import { Maximize, BookOpen, List, Map, Ruler, Grid3x3, LayoutPanelLeft, ZoomIn, FileText, Columns2, Eye, Moon, GitCompare, Type, ChevronDown, Brain } from "lucide-react";
export interface WordViewTabProps {
  isZh: boolean;
}
/** Dropdown menu item. */
interface MenuItem {
  label: string;
  sublabel?: string;
  onClick?: () => void;
}
/** Dropdown menu state. */
interface DropdownState {
  open: boolean;
  x: number;
  y: number;
  items: MenuItem[];
}
/** A ribbon button with optional dropdown. */
const RibbonButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  onDropdown?: (e: React.MouseEvent) => void;
  showDropdown?: boolean;
}> = ({ icon, label, onClick, onDropdown, showDropdown }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
      <button
        type="button"
        onClick={onClick}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "40px",
          height: "32px",
          borderRadius: "4px",
          border: "1px solid transparent",
          background: "transparent",
          color: "var(--text-primary)",
          cursor: "pointer",
          position: "relative",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--hover-bg)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
        }}
      >
        {icon}
        {showDropdown && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              if (onDropdown) onDropdown(e);
            }}
            style={{
              position: "absolute",
              bottom: "2px",
              right: "2px",
              width: "10px",
              height: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "var(--text-tertiary)",
            }}
          >
            <ChevronDown size={8} />
          </span>
        )}
      </button>
      <span style={{ fontSize: "11px", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{label}</span>
    </div>
  );
};
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/** Dropdown menu component. */
const DropdownMenu: React.FC<{
  state: DropdownState;
  onClose: () => void;
}> = ({ state, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!state.open) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [state.open, onClose]);
  if (!state.open) return null;
  return (
    <div
      ref={menuRef}
      style={{
        position: "fixed",
        left: state.x,
        top: state.y,
        minWidth: "160px",
        background: "var(--bg-secondary)",
        border: "1px solid var(--border-color)",
        borderRadius: "6px",
        boxShadow: "0 6px 20px rgba(0,0,0,0.24), 0 2px 6px rgba(0,0,0,0.12)",
        zIndex: 1300,
        overflow: "hidden",
        userSelect: "none",
        padding: "4px",
      }}
    >
      {state.items.map((item, idx) => (
        <div
          key={idx}
          onClick={() => {
            item.onClick?.();
            onClose();
          }}
          style={{
            padding: "6px 10px",
            fontSize: "12px",
            color: "var(--text-primary)",
            cursor: "pointer",
            borderRadius: "4px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <span>{item.label}</span>
          {item.sublabel && <span style={{ fontSize: "10px", color: "var(--text-tertiary)" }}>{item.sublabel}</span>}
        </div>
      ))}
    </div>
  );
};
/**
 * View tab of the Word ribbon.
 */
const WordViewTab: React.FC<WordViewTabProps> = ({ isZh }) => {
  const [dropdown, setDropdown] = useState<DropdownState>({ open: false, x: 0, y: 0, items: [] });
  const openDropdown = (e: React.MouseEvent, items: MenuItem[]) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setDropdown({ open: true, x: rect.left, y: rect.bottom + 4, items });
  };
  const closeDropdown = () => setDropdown((prev) => ({ ...prev, open: false }));
  return (
    <>
      <RibbonGroup>
        <RibbonButton icon={<Maximize size={18} />} label={isZh ? "全屏" : "Full"} />
        <RibbonButton icon={<BookOpen size={18} />} label={isZh ? "阅读版式" : "Read"} />
        <RibbonButton icon={<FileText size={18} />} label={isZh ? "页面" : "Page"} />
        <RibbonButton icon={<Type size={18} />} label={isZh ? "Web版式" : "Web"} />
        <RibbonButton icon={<Type size={18} />} label={isZh ? "写作模式" : "Write"} />
        <RibbonButton icon={<List size={18} />} label={isZh ? "大纲" : "Outline"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Map size={18} />} label={isZh ? "导航窗格" : "Nav"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "标题导航" : "Heading Navigation" }, { label: isZh ? "搜索结果导航" : "Search Results Navigation" }])} showDropdown />
        <RibbonButton icon={<Brain size={18} />} label={isZh ? "AI脑图" : "AI Map"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Ruler size={18} />} label={isZh ? "标尺" : "Ruler"} />
        <RibbonButton icon={<Eye size={18} />} label={isZh ? "标记" : "Mark"} />
        <RibbonButton icon={<Grid3x3 size={18} />} label={isZh ? "表格虚框" : "Grid"} />
        <RibbonButton icon={<Grid3x3 size={18} />} label={isZh ? "网格线" : "Lines"} />
        <RibbonButton icon={<LayoutPanelLeft size={18} />} label={isZh ? "任务窗格" : "Panel"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<ZoomIn size={18} />} label={isZh ? "显示比例" : "Zoom"} onDropdown={(e) => openDropdown(e, [{ label: "200%" }, { label: "150%" }, { label: "125%" }, { label: "100%" }, { label: "75%" }, { label: "50%" }, { label: isZh ? "自定义缩放" : "Custom Zoom" }])} showDropdown />
        <RibbonButton icon={<Type size={18} />} label="100%" />
        <RibbonButton icon={<FileText size={18} />} label={isZh ? "页宽" : "Width"} />
        <RibbonButton icon={<FileText size={18} />} label={isZh ? "单页" : "1 Page"} />
        <RibbonButton icon={<Columns2 size={18} />} label={isZh ? "多页" : "Multi"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Moon size={18} />} label={isZh ? "护眼模式" : "Eye Care"} />
        <RibbonButton icon={<GitCompare size={18} />} label={isZh ? "重排窗口" : "Arrange"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "新建窗口" : "New Window" }, { label: isZh ? "并排查看" : "View Side by Side" }, { label: isZh ? "拆分窗口" : "Split Window" }])} showDropdown />
        <RibbonButton icon={<GitCompare size={18} />} label={isZh ? "并排比较" : "Compare"} />
      </RibbonGroup>
      <DropdownMenu state={dropdown} onClose={closeDropdown} />
    </>
  );
};
export default WordViewTab;

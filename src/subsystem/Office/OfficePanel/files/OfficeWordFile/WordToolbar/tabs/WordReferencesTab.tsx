import React, { useEffect, useRef, useState } from "react";
import { TableOfContents, Footprints, BookMarked, BookOpen, Sparkles, RefreshCw, ArrowUp, ArrowDown, Minus, Tag, Mail, Send, ChevronDown } from "lucide-react";
export interface WordReferencesTabProps {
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
 * References tab of the Word ribbon.
 */
const WordReferencesTab: React.FC<WordReferencesTabProps> = ({ isZh }) => {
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
        <RibbonButton icon={<TableOfContents size={18} />} label={isZh ? "目录" : "TOC"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "自动目录" : "Automatic TOC" }, { label: isZh ? "手动目录" : "Manual TOC" }, { label: isZh ? "自定义目录" : "Custom TOC" }])} showDropdown />
        <RibbonButton icon={<Sparkles size={18} />} label={isZh ? "AI目录" : "AI TOC"} />
        <RibbonButton
          icon={<BookOpen size={18} />}
          label={isZh ? "目录级别" : "Level"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "1 级" : "Level 1" }, { label: isZh ? "2 级" : "Level 2" }, { label: isZh ? "3 级" : "Level 3" }, { label: isZh ? "4 级" : "Level 4" }, { label: isZh ? "5 级" : "Level 5" }])}
          showDropdown
        />
        <RibbonButton icon={<RefreshCw size={18} />} label={isZh ? "更新目录" : "Update"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "只更新页码" : "Update page numbers only" }, { label: isZh ? "更新整个目录" : "Update entire table" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Footprints size={18} />} label={isZh ? "插入脚注" : "Footnote"} />
        <RibbonButton icon={<ArrowUp size={18} />} label={isZh ? "上一条" : "Prev"} />
        <RibbonButton icon={<ArrowDown size={18} />} label={isZh ? "下一条" : "Next"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<BookMarked size={18} />} label={isZh ? "插入尾注" : "Endnote"} />
        <RibbonButton icon={<ArrowUp size={18} />} label={isZh ? "上一条" : "Prev"} />
        <RibbonButton icon={<ArrowDown size={18} />} label={isZh ? "下一条" : "Next"} />
        <RibbonButton icon={<Minus size={18} />} label={isZh ? "分隔线" : "Divider"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "默认分隔线" : "Default Separator" }, { label: isZh ? "自定义分隔线" : "Custom Separator" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<BookOpen size={18} />} label={isZh ? "题注" : "Caption"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "插入题注" : "Insert Caption" }, { label: isZh ? "题注编号" : "Caption Numbering" }, { label: isZh ? "自动插入题注" : "AutoCaption" }])} showDropdown />
        <RibbonButton icon={<TableOfContents size={18} />} label={isZh ? "表目录" : "Table TOC"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Tag size={18} />} label={isZh ? "标记索引" : "Mark"} />
        <RibbonButton icon={<RefreshCw size={18} />} label={isZh ? "更新索引" : "Update"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Mail size={18} />}
          label={isZh ? "邮件合并" : "Merge"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "信函" : "Letters" }, { label: isZh ? "电子邮件" : "E-mail Messages" }, { label: isZh ? "信封" : "Envelopes" }, { label: isZh ? "标签" : "Labels" }, { label: isZh ? "目录" : "Directory" }])}
          showDropdown
        />
        <RibbonButton icon={<Send size={18} />} label={isZh ? "群发工具" : "Batch"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "批量输出" : "Batch Output" }, { label: isZh ? "批量分发" : "Batch Distribution" }])} showDropdown />
      </RibbonGroup>
      <DropdownMenu state={dropdown} onClose={closeDropdown} />
    </>
  );
};
export default WordReferencesTab;

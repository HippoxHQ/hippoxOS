import React, { useEffect, useRef, useState } from "react";
import { Sparkles, FileCheck, Wand2, Volume2, GitCompare, SpellCheck, BarChart3, MessageSquare, Trash2, GitBranch, Eye, Check, X, Paintbrush, Languages, Type, Lock, ChevronDown } from "lucide-react";
export interface WordReviewTabProps {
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
 * Review tab of the Word ribbon.
 */
const WordReviewTab: React.FC<WordReviewTabProps> = ({ isZh }) => {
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
        <RibbonButton icon={<Sparkles size={18} />} label={isZh ? "AI校对" : "AI Check"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "检查错别字" : "Check Typos" }, { label: isZh ? "检查语病" : "Check Grammar" }, { label: isZh ? "全文校对" : "Full Proofread" }])} showDropdown />
        <RibbonButton icon={<FileCheck size={18} />} label={isZh ? "AI合同" : "AI Contract"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "合同风险审查" : "Contract Risk Review" }, { label: isZh ? "条款比对" : "Clause Comparison" }])} showDropdown />
        <RibbonButton icon={<Wand2 size={18} />} label={isZh ? "AI润色" : "AI Polish"} />
        <RibbonButton icon={<Volume2 size={18} />} label={isZh ? "AI朗读" : "AI Read"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "朗读文档" : "Read Document" }, { label: isZh ? "朗读选中文字" : "Read Selection" }, { label: isZh ? "朗读设置" : "Read Settings" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<GitCompare size={18} />} label={isZh ? "比较" : "Compare"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "比较文档" : "Compare Documents" }, { label: isZh ? "合并文档" : "Combine Documents" }])} showDropdown />
        <RibbonButton icon={<BarChart3 size={18} />} label={isZh ? "字数统计" : "Stats"} />
        <RibbonButton icon={<SpellCheck size={18} />} label={isZh ? "拼写检查" : "Spell"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "拼写检查" : "Spelling Check" }, { label: isZh ? "语法检查" : "Grammar Check" }, { label: isZh ? "检查选项" : "Check Options" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<MessageSquare size={18} />} label={isZh ? "插入批注" : "Comment"} />
        <RibbonButton icon={<Trash2 size={18} />} label={isZh ? "删除批注" : "Del Cmt"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "删除当前批注" : "Delete Current Comment" }, { label: isZh ? "删除所有批注" : "Delete All Comments" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<GitBranch size={18} />} label={isZh ? "修订" : "Track"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "开启修订" : "Track Changes On" }, { label: isZh ? "修订选项" : "Track Changes Options" }, { label: isZh ? "更改用户名" : "Change User Name" }])} showDropdown />
        <RibbonButton
          icon={<Eye size={18} />}
          label={isZh ? "显示标记" : "Show"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "显示批注" : "Show Comments" }, { label: isZh ? "显示插入" : "Show Insertions" }, { label: isZh ? "显示删除" : "Show Deletions" }, { label: isZh ? "显示格式修改" : "Show Formatting" }])}
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Check size={18} />} label={isZh ? "接受" : "Accept"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "接受此修订" : "Accept This Change" }, { label: isZh ? "接受所有修订" : "Accept All Changes" }])} showDropdown />
        <RibbonButton icon={<X size={18} />} label={isZh ? "拒绝" : "Reject"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "拒绝此修订" : "Reject This Change" }, { label: isZh ? "拒绝所有修订" : "Reject All Changes" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Paintbrush size={18} />} label={isZh ? "画笔" : "Brush"} />
        <RibbonButton icon={<Languages size={18} />} label={isZh ? "翻译" : "Translate"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "翻译选中文字" : "Translate Selection" }, { label: isZh ? "翻译文档" : "Translate Document" }])} showDropdown />
        <RibbonButton icon={<Type size={18} />} label={isZh ? "繁简" : "Trad/Simp"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "繁体转简体" : "Traditional to Simplified" }, { label: isZh ? "简体转繁体" : "Simplified to Traditional" }])} showDropdown />
        <RibbonButton icon={<Lock size={18} />} label={isZh ? "限制编辑" : "Restrict"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "限制修改" : "Restrict Editing" }, { label: isZh ? "仅批注" : "Comments Only" }, { label: isZh ? "设置密码保护" : "Set Password Protection" }])} showDropdown />
      </RibbonGroup>
      <DropdownMenu state={dropdown} onClose={closeDropdown} />
    </>
  );
};
export default WordReviewTab;

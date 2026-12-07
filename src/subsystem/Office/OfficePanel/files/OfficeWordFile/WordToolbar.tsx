import React, { useEffect, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentDecrease,
  IndentIncrease,
  List,
  ListOrdered,
  Table,
  Image as ImageIcon,
  Link,
  Undo2,
  Redo2,
  Save,
  Printer,
  Search,
  Type,
  Scissors,
  Copy,
  ClipboardPaste,
} from "lucide-react";
import { WordDropdown } from "./WordDropdown";
import { OFFICE_WORD_EVENTS, dispatchOfficeWordEvent } from "../../../OfficeWindowEventManager";
export interface WordToolbarProps {
  isZh: boolean;
}
const FONT_OPTIONS = [
  { value: "SimSun", label: "宋体" },
  { value: "Microsoft YaHei", label: "微软雅黑" },
  { value: "SimHei", label: "黑体" },
  { value: "Arial", label: "Arial" },
  { value: "Times New Roman", label: "Times New Roman" },
  { value: "Courier New", label: "Courier New" },
  { value: "Georgia", label: "Georgia" },
  { value: "Verdana", label: "Verdana" },
];
const SIZE_OPTIONS = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72].map((s) => ({
  value: String(s),
  label: String(s),
}));
const COLOR_OPTIONS = [
  { value: "#222222", label: "黑色" },
  { value: "#ff0000", label: "红色" },
  { value: "#0000ff", label: "蓝色" },
  { value: "#00aa00", label: "绿色" },
  { value: "#ff8800", label: "橙色" },
  { value: "#8800ff", label: "紫色" },
  { value: "#888888", label: "灰色" },
];
/** Highlight options. */
const HIGHLIGHT_OPTIONS = [
  { value: "", label: "无" },
  { value: "#ffff00", label: "黄色" },
  { value: "#00ff00", label: "绿色" },
  { value: "#00ffff", label: "青色" },
  { value: "#ff00ff", label: "品红" },
  { value: "#ffcccc", label: "浅红" },
];
/** A single ribbon button. */
const RibbonButton: React.FC<{
  icon: React.ReactNode;
  label?: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}> = ({ icon, label, active, disabled, onClick }) => (
  <button
    type="button"
    title={label}
    disabled={disabled}
    onClick={onClick}
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "2px",
      minWidth: label ? "40px" : "24px",
      height: "40px",
      padding: "2px 4px",
      borderRadius: "4px",
      border: "1px solid transparent",
      background: active ? "var(--hover-bg)" : "transparent",
      color: disabled ? "var(--text-tertiary)" : "var(--text-primary)",
      cursor: disabled ? "not-allowed" : "pointer",
      fontSize: "9px",
      lineHeight: 1,
      opacity: disabled ? 0.4 : 1,
    }}
    onMouseEnter={(e) => {
      if (!disabled && !active) e.currentTarget.style.background = "var(--hover-bg)";
    }}
    onMouseLeave={(e) => {
      if (!active) e.currentTarget.style.background = "transparent";
    }}
  >
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
    {label && <span style={{ whiteSpace: "nowrap" }}>{label}</span>}
  </button>
);
/** A vertical divider between ribbon groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "32px", background: "var(--border-color)", margin: "0 4px", flexShrink: 0 }} />;
/**
 * Word ribbon toolbar (Home tab) with custom dropdowns.
 */
export const WordToolbar: React.FC<WordToolbarProps> = ({ isZh }) => {
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<any>(null);
  /** Sync state from editor events. */
  useEffect(() => {
    const handleStateChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setCanUndo(detail.canUndo || false);
        setCanRedo(detail.canRedo || false);
        setSelectedBlock(detail.selectedBlock || null);
      }
    };
    window.addEventListener(OFFICE_WORD_EVENTS.STATE_CHANGE, handleStateChange);
    return () => window.removeEventListener(OFFICE_WORD_EVENTS.STATE_CHANGE, handleStateChange);
  }, []);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "2px",
        padding: "4px 8px",
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border-color)",
        flexShrink: 0,
        minHeight: "48px",
      }}
    >
      <RibbonButton icon={<ClipboardPaste size={15} />} label={isZh ? "粘贴" : "Paste"} />
      <RibbonButton icon={<Scissors size={15} />} label={isZh ? "剪切" : "Cut"} />
      <RibbonButton icon={<Copy size={15} />} label={isZh ? "复制" : "Copy"} />
      <RibbonDivider />
      <WordDropdown options={FONT_OPTIONS} value={selectedBlock?.fontFamily || "SimSun"} onChange={(v) => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.FONT_FAMILY, { fontFamily: v })} width={100} />
      <WordDropdown options={SIZE_OPTIONS} value={String(selectedBlock?.fontSize || 14)} onChange={(v) => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.FONT_SIZE, { fontSize: Number(v) })} width={50} />
      <RibbonDivider />
      <RibbonButton icon={<Bold size={15} />} active={selectedBlock?.bold} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.BOLD)} />
      <RibbonButton icon={<Italic size={15} />} active={selectedBlock?.italic} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ITALIC)} />
      <RibbonButton icon={<Underline size={15} />} active={selectedBlock?.underline} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.UNDERLINE)} />
      <RibbonButton icon={<Strikethrough size={15} />} active={selectedBlock?.strikethrough} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.STRIKETHROUGH)} />
      <RibbonButton icon={<Subscript size={15} />} />
      <RibbonButton icon={<Superscript size={15} />} />
      <RibbonDivider />
      <WordDropdown options={COLOR_OPTIONS} value={selectedBlock?.color || "#222222"} onChange={(v) => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.COLOR, { color: v })} width={70} />
      <WordDropdown options={HIGHLIGHT_OPTIONS} value={selectedBlock?.highlight || ""} onChange={(v) => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.HIGHLIGHT, { highlight: v })} width={70} />
      <RibbonDivider />
      <RibbonButton icon={<AlignLeft size={15} />} active={selectedBlock?.alignment === "left"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ALIGN, { alignment: "left" })} />
      <RibbonButton icon={<AlignCenter size={15} />} active={selectedBlock?.alignment === "center"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ALIGN, { alignment: "center" })} />
      <RibbonButton icon={<AlignRight size={15} />} active={selectedBlock?.alignment === "right"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ALIGN, { alignment: "right" })} />
      <RibbonButton icon={<AlignJustify size={15} />} active={selectedBlock?.alignment === "justify"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ALIGN, { alignment: "justify" })} />
      <RibbonButton icon={<IndentDecrease size={15} />} />
      <RibbonButton icon={<IndentIncrease size={15} />} />
      <RibbonButton icon={<List size={15} />} />
      <RibbonButton icon={<ListOrdered size={15} />} />
      <RibbonDivider />
      <RibbonButton icon={<Table size={15} />} label={isZh ? "表格" : "Table"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_TABLE)} />
      <RibbonButton icon={<ImageIcon size={15} />} label={isZh ? "图片" : "Image"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_IMAGE)} />
      <RibbonButton icon={<Link size={15} />} label={isZh ? "链接" : "Link"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_LINK)} />
      <RibbonDivider />
      <RibbonButton icon={<Undo2 size={15} />} disabled={!canUndo} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.UNDO)} />
      <RibbonButton icon={<Redo2 size={15} />} disabled={!canRedo} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.REDO)} />
      <RibbonButton icon={<Save size={15} />} label={isZh ? "保存" : "Save"} onClick={() => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.SAVE)} />
      <RibbonButton icon={<Printer size={15} />} label={isZh ? "打印" : "Print"} />
      <RibbonButton icon={<Search size={15} />} />
      <RibbonButton icon={<Type size={15} />} />
    </div>
  );
};

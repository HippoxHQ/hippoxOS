import React, { useEffect, useRef, useState } from "react";
import { Bold, Italic, Underline, Strikethrough, Subscript, Superscript, AlignLeft, AlignCenter, AlignRight, AlignJustify, IndentDecrease, IndentIncrease, List, ListOrdered, Paintbrush, ClipboardPaste, Type, Eraser, Search, Replace, Grid3x3, ChevronDown } from "lucide-react";
import { subscribeWordFileState, getCurrentBlock, setFontFamily, setFontSize, toggleBold, toggleItalic, toggleUnderline, toggleStrikethrough, toggleSubscript, toggleSuperscript, setColor, setHighlight, setAlignment } from "../../OfficeWordFileState";
import { WordDropdown } from "../../WordDropdown";
export interface WordHomeTabProps {
  isZh: boolean;
}
const FONT_OPTIONS = [
  { value: "SimSun", label: "宋体" },
  { value: "Microsoft YaHei", label: "微软雅黑" },
  { value: "SimHei", label: "黑体" },
  { value: "KaiTi", label: "楷体" },
  { value: "FangSong", label: "仿宋" },
  { value: "Arial", label: "Arial" },
  { value: "Times New Roman", label: "Times New Roman" },
  { value: "Courier New", label: "Courier New" },
  { value: "Georgia", label: "Georgia" },
  { value: "Verdana", label: "Verdana" },
  { value: "Tahoma", label: "Tahoma" },
  { value: "Consolas", label: "Consolas" },
];
const SIZE_OPTIONS = [
  { value: "42", label: "初号" },
  { value: "36", label: "小初" },
  { value: "26", label: "一号" },
  { value: "24", label: "小一" },
  { value: "22", label: "二号" },
  { value: "18", label: "小二" },
  { value: "16", label: "三号" },
  { value: "15", label: "小三" },
  { value: "14", label: "四号" },
  { value: "12", label: "小四" },
  { value: "10.5", label: "五号" },
  { value: "9", label: "小五" },
  { value: "7.5", label: "六号" },
  { value: "6.5", label: "小六" },
  { value: "5.5", label: "七号" },
  { value: "5", label: "八号" },
];
const STYLE_OPTIONS = [
  { value: "normal", label: "正文" },
  { value: "title", label: "标题" },
  { value: "heading1", label: "标题 1" },
  { value: "heading2", label: "标题 2" },
  { value: "heading3", label: "标题 3" },
  { value: "quote", label: "引用" },
];
/** Standard color palette. */
const STANDARD_COLORS = ["#000000", "#444444", "#666666", "#999999", "#CCCCCC", "#FFFFFF", "#FF0000", "#FF6600", "#FF9900", "#FFCC00", "#FFFF00", "#CCFF00", "#00FF00", "#00CC66", "#00CCCC", "#0099FF", "#0066FF", "#0000FF", "#6600FF", "#9900FF", "#CC00FF", "#FF00FF", "#FF0099", "#FF0066"];
/** Theme color palette. */
const THEME_COLORS = ["#C00000", "#FF0000", "#FFC000", "#FFD966", "#70AD47", "#00B050", "#00B0F0", "#0070C0", "#002060", "#7030A0", "#C55A11", "#843C0C"];
/** Color picker popup component. */
const ColorPickerPopup: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelect: (color: string) => void;
  currentColor: string;
  isZh: boolean;
}> = ({ isOpen, onClose, onSelect, currentColor, isZh }) => {
  const popupRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);
  if (!isOpen) return null;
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
/** Split button with icon and dropdown arrow. */
const SplitButton: React.FC<{
  icon: React.ReactNode;
  label?: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  onDropdownClick?: () => void;
  showDropdown?: boolean;
  dropdownOpen?: boolean;
}> = ({ icon, label, active, disabled, onClick, onDropdownClick, showDropdown, dropdownOpen }) => (
  <div style={{ display: "flex", alignItems: "stretch", position: "relative" }}>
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
        minWidth: label ? "40px" : "28px",
        height: "44px",
        padding: "3px 5px",
        borderRadius: "4px 0 0 4px",
        border: "1px solid transparent",
        borderRight: showDropdown ? "none" : undefined,
        background: active ? "var(--hover-bg)" : "transparent",
        color: disabled ? "var(--text-tertiary)" : "var(--text-primary)",
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: "11px",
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
    {showDropdown && (
      <button
        type="button"
        onClick={onDropdownClick}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "16px",
          height: "44px",
          padding: 0,
          borderRadius: "0 4px 4px 0",
          border: "1px solid transparent",
          borderLeft: "1px solid var(--border-color)",
          background: dropdownOpen ? "var(--hover-bg)" : "transparent",
          color: "var(--text-tertiary)",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--hover-bg)";
          e.currentTarget.style.color = "var(--text-primary)";
        }}
        onMouseLeave={(e) => {
          if (!dropdownOpen) {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-tertiary)";
          }
        }}
      >
        <ChevronDown size={10} />
      </button>
    )}
  </div>
);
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
      minWidth: label ? "40px" : "28px",
      height: "44px",
      padding: "3px 5px",
      borderRadius: "4px",
      border: "1px solid transparent",
      background: active ? "var(--hover-bg)" : "transparent",
      color: disabled ? "var(--text-tertiary)" : "var(--text-primary)",
      cursor: disabled ? "not-allowed" : "pointer",
      fontSize: "11px",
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
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "36px", background: "var(--border-color)", margin: "0 4px", flexShrink: 0, alignSelf: "center" }} />;
/** A ribbon group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "center", gap: "2px", flexShrink: 0, flexWrap: "nowrap" }}>{children}</div>;
/**
 * Home tab of the Word ribbon.
 */
const WordHomeTab: React.FC<WordHomeTabProps> = ({ isZh }) => {
  const [, setForceUpdate] = useState(0);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [highlightPickerOpen, setHighlightPickerOpen] = useState(false);
  /** Subscribe to state changes for button active states. */
  useEffect(() => {
    const unsubscribe = subscribeWordFileState(() => {
      setForceUpdate((v) => v + 1);
    });
    return unsubscribe;
  }, []);
  const currentBlock = getCurrentBlock();
  const isParagraph = currentBlock?.type === "paragraph";
  const firstRun = isParagraph && currentBlock.runs.length > 0 ? currentBlock.runs[0] : null;
  const alignment = isParagraph ? currentBlock.alignment : "left";
  const fontFamily = firstRun?.fontFamily || "SimSun";
  const fontSize = firstRun?.fontSize || 14;
  const color = firstRun?.color || "#222222";
  const highlight = firstRun?.highlight || "";
  return (
    <>
      <RibbonGroup>
        <RibbonButton icon={<Paintbrush size={16} />} label={isZh ? "格式刷" : "Format"} />
        <SplitButton icon={<ClipboardPaste size={16} />} label={isZh ? "粘贴" : "Paste"} showDropdown onClick={() => {}} onDropdownClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <WordDropdown options={FONT_OPTIONS} value={fontFamily} onChange={(v) => setFontFamily(v)} width={100} />
        <WordDropdown options={SIZE_OPTIONS} value={String(fontSize)} onChange={(v) => setFontSize(Number(v))} width={60} />
        <RibbonButton icon={<Type size={16} />} label="A+" onClick={() => setFontSize(fontSize + 1)} />
        <RibbonButton icon={<Type size={13} />} label="A-" onClick={() => setFontSize(Math.max(1, fontSize - 1))} />
        <div style={{ position: "relative" }}>
          <SplitButton
            icon={
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                <Type size={16} style={{ color: color }} />
                <span style={{ width: "20px", height: "3px", background: color, borderRadius: "1px" }} />
              </span>
            }
            label={isZh ? "文字颜色" : "Color"}
            showDropdown
            dropdownOpen={colorPickerOpen}
            onClick={() => setColorPickerOpen(!colorPickerOpen)}
            onDropdownClick={() => setColorPickerOpen(!colorPickerOpen)}
          />
          <ColorPickerPopup isOpen={colorPickerOpen} onClose={() => setColorPickerOpen(false)} onSelect={(c) => setColor(c)} currentColor={color} isZh={isZh} />
        </div>
        <div style={{ position: "relative" }}>
          <SplitButton
            icon={
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                <Type size={16} />
                <span style={{ width: "20px", height: "3px", background: highlight || "transparent", borderRadius: "1px", border: highlight ? "none" : "1px dashed var(--text-tertiary)" }} />
              </span>
            }
            label={isZh ? "高亮" : "Highlight"}
            showDropdown
            dropdownOpen={highlightPickerOpen}
            onClick={() => setHighlightPickerOpen(!highlightPickerOpen)}
            onDropdownClick={() => setHighlightPickerOpen(!highlightPickerOpen)}
          />
          <ColorPickerPopup isOpen={highlightPickerOpen} onClose={() => setHighlightPickerOpen(false)} onSelect={(c) => setHighlight(c)} currentColor={highlight} isZh={isZh} />
        </div>
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Bold size={16} />} active={firstRun?.bold} onClick={toggleBold} />
        <RibbonButton icon={<Italic size={16} />} active={firstRun?.italic} onClick={toggleItalic} />
        <SplitButton icon={<Underline size={16} />} active={firstRun?.underline} showDropdown onClick={toggleUnderline} onDropdownClick={() => {}} />
        <SplitButton icon={<Strikethrough size={16} />} active={firstRun?.strikethrough} showDropdown onClick={toggleStrikethrough} onDropdownClick={() => {}} />
        <SplitButton icon={<Superscript size={16} />} active={firstRun?.superscript} showDropdown onClick={toggleSuperscript} onDropdownClick={() => {}} />
        <RibbonButton icon={<Subscript size={16} />} active={firstRun?.subscript} onClick={toggleSubscript} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <SplitButton icon={<List size={16} />} label={isZh ? "项目符号" : "Bullet"} showDropdown onClick={() => {}} onDropdownClick={() => {}} />
        <SplitButton icon={<ListOrdered size={16} />} label={isZh ? "编号" : "Number"} showDropdown onClick={() => {}} onDropdownClick={() => {}} />
        <RibbonButton icon={<IndentDecrease size={16} />} label={isZh ? "减少缩进" : "Outdent"} />
        <RibbonButton icon={<IndentIncrease size={16} />} label={isZh ? "增加缩进" : "Indent"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<AlignLeft size={16} />} active={alignment === "left"} onClick={() => setAlignment("left")} />
        <RibbonButton icon={<AlignCenter size={16} />} active={alignment === "center"} onClick={() => setAlignment("center")} />
        <RibbonButton icon={<AlignRight size={16} />} active={alignment === "right"} onClick={() => setAlignment("right")} />
        <RibbonButton icon={<AlignJustify size={16} />} active={alignment === "justify"} onClick={() => setAlignment("justify")} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <WordDropdown options={STYLE_OPTIONS} value="normal" onChange={() => {}} width={80} />
        <RibbonButton icon={<Eraser size={16} />} label={isZh ? "清除格式" : "Clear"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <SplitButton icon={<Search size={16} />} label={isZh ? "查找" : "Find"} showDropdown onClick={() => {}} onDropdownClick={() => {}} />
        <SplitButton icon={<Replace size={16} />} label={isZh ? "替换" : "Replace"} showDropdown onClick={() => {}} onDropdownClick={() => {}} />
        <SplitButton icon={<Grid3x3 size={16} />} label={isZh ? "选择" : "Select"} showDropdown onClick={() => {}} onDropdownClick={() => {}} />
      </RibbonGroup>
    </>
  );
};
export default WordHomeTab;

import React, { useEffect, useState } from "react";
import { Bold, Italic, Underline, Strikethrough, Subscript, Superscript, AlignLeft, AlignCenter, AlignRight, AlignJustify, IndentDecrease, IndentIncrease, List, ListOrdered, Paintbrush, ClipboardPaste, Type, Eraser, Search, Replace, Grid3x3 } from "lucide-react";
import { subscribeWordFileState, getWordFileState } from "../../OfficeWordFileState";
import { WordDropdown } from "../../WordDropdown";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonSplitButton } from "../../../../components/RibbonSplitButton";
import { RibbonColorPicker } from "../../../../components/RibbonColorPicker";
import { dispatchOfficeWordEvent, OFFICE_WORD_EVENTS } from "../../../../../OfficeWindowEventManager";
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
  const [openPicker, setOpenPicker] = useState<string | null>(null);
  const [pickerPos, setPickerPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dropdownItems, setDropdownItems] = useState<RibbonDropdownItem[]>([]);
  /** Subscribe to state changes for button active states. */
  useEffect(() => {
    const unsubscribe = subscribeWordFileState(() => {
      setForceUpdate((v) => v + 1);
    });
    return unsubscribe;
  }, []);
  const state = getWordFileState();
  const alignment = state.currentAlignment;
  const fontFamily = state.currentFontFamily;
  const fontSize = state.currentFontSize;
  const color = state.currentColor;
  const highlight = state.currentHighlight;
  const bold = state.currentBold;
  const italic = state.currentItalic;
  const underline = state.currentUnderline;
  const strikethrough = state.currentStrikethrough;
  const superscript = state.currentSuperscript;
  const subscript = state.currentSubscript;
  const bulletList = state.currentBulletList;
  const numberList = state.currentNumberList;
  const handleOpenDropdown = (id: string, rect: DOMRect, items: RibbonDropdownItem[]) => {
    setOpenDropdown(id);
    setDropdownPos({ x: rect.left, y: rect.bottom + 4 });
    setDropdownItems(items);
    setOpenPicker(null);
  };
  const handleOpenPicker = (id: string, rect: DOMRect) => {
    setOpenPicker(id);
    setPickerPos({ x: rect.left, y: rect.bottom + 4 });
    setOpenDropdown(null);
  };
  /** Dispatch font family event. */
  const handleFontFamilyChange = (value: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.FONT_FAMILY, { fontFamily: value });
  };
  /** Dispatch font size event. */
  const handleFontSizeChange = (value: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.FONT_SIZE, { fontSize: Number(value) });
  };
  /** Dispatch bold event. */
  const handleBold = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.BOLD);
  };
  /** Dispatch italic event. */
  const handleItalic = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ITALIC);
  };
  /** Dispatch underline event. */
  const handleUnderline = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.UNDERLINE);
  };
  /** Dispatch strikethrough event. */
  const handleStrikethrough = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.STRIKETHROUGH);
  };
  /** Dispatch superscript event. */
  const handleSuperscript = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.SUPERSCRIPT);
  };
  /** Dispatch subscript event. */
  const handleSubscript = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.SUBSCRIPT);
  };
  /** Dispatch alignment event. */
  const handleAlignment = (align: "left" | "center" | "right" | "justify") => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.ALIGN, { alignment: align });
  };
  /** Dispatch color event. */
  const handleColorChange = (c: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.COLOR, { color: c });
  };
  /** Dispatch highlight event. */
  const handleHighlightChange = (c: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.HIGHLIGHT, { highlight: c });
  };
  /** Dispatch bullet list event. */
  const handleBulletList = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.BULLET_LIST, { enabled: !bulletList });
  };
  /** Dispatch number list event. */
  const handleNumberList = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.NUMBER_LIST, { enabled: !numberList });
  };
  /** Dispatch indent change event. */
  const handleIndentChange = (type: "increase" | "decrease") => {
    const currentIndent = state.currentIndentLeft;
    const delta = type === "increase" ? 24 : -24;
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INDENT_CHANGE, { indentLeft: Math.max(0, currentIndent + delta) });
  };
  /** Dispatch clear formatting event. */
  const handleClearFormatting = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.CLEAR_FORMATTING);
  };
  /** Dispatch style change event. */
  const handleStyleChange = (value: string) => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.STYLE_CHANGE, { styleId: value === "normal" ? null : value });
  };
  return (
    <>
      <RibbonGroup>
        <RibbonButton icon={<Paintbrush size={16} />} label={isZh ? "格式刷" : "Format"} />
        <RibbonSplitButton
          icon={<ClipboardPaste size={16} />}
          label={isZh ? "粘贴" : "Paste"}
          onApply={() => {}}
          onSelect={(rect) =>
            openDropdown === "paste"
              ? setOpenDropdown(null)
              : handleOpenDropdown("paste", rect, [{ label: isZh ? "保留源格式" : "Keep Source Formatting" }, { label: isZh ? "合并格式" : "Merge Formatting" }, { label: isZh ? "只保留文本" : "Keep Text Only" }, { label: isZh ? "选择性粘贴" : "Paste Special" }])
          }
          dropdownOpen={openDropdown === "paste"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <WordDropdown options={FONT_OPTIONS} value={fontFamily} onChange={handleFontFamilyChange} width={100} />
        <WordDropdown options={SIZE_OPTIONS} value={String(fontSize)} onChange={handleFontSizeChange} width={60} />
        <RibbonButton icon={<Type size={16} />} label="A+" onClick={() => handleFontSizeChange(String(fontSize + 1))} />
        <RibbonButton icon={<Type size={13} />} label="A-" onClick={() => handleFontSizeChange(String(Math.max(1, fontSize - 1)))} />
        <div style={{ position: "relative" }}>
          <RibbonSplitButton
            icon={
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                <Type size={16} style={{ color: color }} />
                <span style={{ width: "20px", height: "3px", background: color, borderRadius: "1px" }} />
              </span>
            }
            label={isZh ? "文字颜色" : "Color"}
            onApply={() => handleColorChange(color)}
            onSelect={(rect) => (openPicker === "color" ? setOpenPicker(null) : handleOpenPicker("color", rect))}
            dropdownOpen={openPicker === "color"}
          />
        </div>
        <div style={{ position: "relative" }}>
          <RibbonSplitButton
            icon={
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                <Type size={16} />
                <span style={{ width: "20px", height: "3px", background: highlight || "transparent", borderRadius: "1px", border: highlight ? "none" : "1px dashed var(--text-tertiary)" }} />
              </span>
            }
            label={isZh ? "高亮" : "Highlight"}
            onApply={() => handleHighlightChange(highlight)}
            onSelect={(rect) => (openPicker === "highlight" ? setOpenPicker(null) : handleOpenPicker("highlight", rect))}
            dropdownOpen={openPicker === "highlight"}
          />
        </div>
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<Bold size={16} />} active={bold} onClick={handleBold} />
        <RibbonButton icon={<Italic size={16} />} active={italic} onClick={handleItalic} />
        <RibbonSplitButton
          icon={<Underline size={16} />}
          active={underline}
          onApply={handleUnderline}
          onSelect={(rect) =>
            openDropdown === "underline"
              ? setOpenDropdown(null)
              : handleOpenDropdown("underline", rect, [
                  { label: isZh ? "单下划线" : "Single Underline" },
                  { label: isZh ? "双下划线" : "Double Underline" },
                  { label: isZh ? "点线下划线" : "Dotted Underline" },
                  { label: isZh ? "虚线下划线" : "Dashed Underline" },
                  { label: isZh ? "波浪线下划线" : "Wavy Underline" },
                ])
          }
          dropdownOpen={openDropdown === "underline"}
        />
        <RibbonSplitButton
          icon={<Strikethrough size={16} />}
          active={strikethrough}
          onApply={handleStrikethrough}
          onSelect={(rect) => (openDropdown === "strike" ? setOpenDropdown(null) : handleOpenDropdown("strike", rect, [{ label: isZh ? "删除线" : "Strikethrough" }, { label: isZh ? "双删除线" : "Double Strikethrough" }]))}
          dropdownOpen={openDropdown === "strike"}
        />
        <RibbonSplitButton
          icon={<Superscript size={16} />}
          active={superscript}
          onApply={handleSuperscript}
          onSelect={(rect) => (openDropdown === "script" ? setOpenDropdown(null) : handleOpenDropdown("script", rect, [{ label: isZh ? "上标" : "Superscript" }, { label: isZh ? "下标" : "Subscript" }]))}
          dropdownOpen={openDropdown === "script"}
        />
        <RibbonButton icon={<Subscript size={16} />} active={subscript} onClick={handleSubscript} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonSplitButton
          icon={<List size={16} />}
          label={isZh ? "项目符号" : "Bullet"}
          active={bulletList}
          onApply={handleBulletList}
          onSelect={(rect) =>
            openDropdown === "bullet" ? setOpenDropdown(null) : handleOpenDropdown("bullet", rect, [{ label: isZh ? "圆点符号" : "Bullet" }, { label: isZh ? "方块符号" : "Square Bullet" }, { label: isZh ? "箭头符号" : "Arrow Bullet" }, { label: isZh ? "定义新项目符号" : "Define New Bullet" }])
          }
          dropdownOpen={openDropdown === "bullet"}
        />
        <RibbonSplitButton
          icon={<ListOrdered size={16} />}
          label={isZh ? "编号" : "Number"}
          active={numberList}
          onApply={handleNumberList}
          onSelect={(rect) =>
            openDropdown === "number"
              ? setOpenDropdown(null)
              : handleOpenDropdown("number", rect, [{ label: isZh ? "数字编号" : "Numbered" }, { label: isZh ? "字母编号" : "Alphabetical" }, { label: isZh ? "罗马数字编号" : "Roman Numeral" }, { label: isZh ? "定义新编号格式" : "Define New Number Format" }])
          }
          dropdownOpen={openDropdown === "number"}
        />
        <RibbonButton icon={<IndentDecrease size={16} />} label={isZh ? "减少缩进" : "Outdent"} onClick={() => handleIndentChange("decrease")} />
        <RibbonButton icon={<IndentIncrease size={16} />} label={isZh ? "增加缩进" : "Indent"} onClick={() => handleIndentChange("increase")} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<AlignLeft size={16} />} active={alignment === "left"} onClick={() => handleAlignment("left")} />
        <RibbonButton icon={<AlignCenter size={16} />} active={alignment === "center"} onClick={() => handleAlignment("center")} />
        <RibbonButton icon={<AlignRight size={16} />} active={alignment === "right"} onClick={() => handleAlignment("right")} />
        <RibbonButton icon={<AlignJustify size={16} />} active={alignment === "justify"} onClick={() => handleAlignment("justify")} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <WordDropdown options={STYLE_OPTIONS} value={state.currentStyleId || "normal"} onChange={handleStyleChange} width={80} />
        <RibbonButton icon={<Eraser size={16} />} label={isZh ? "清除格式" : "Clear"} onClick={handleClearFormatting} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonSplitButton
          icon={<Search size={16} />}
          label={isZh ? "查找" : "Find"}
          onApply={() => {}}
          onSelect={(rect) => (openDropdown === "find" ? setOpenDropdown(null) : handleOpenDropdown("find", rect, [{ label: isZh ? "查找" : "Find" }, { label: isZh ? "高级查找" : "Advanced Find" }]))}
          dropdownOpen={openDropdown === "find"}
        />
        <RibbonSplitButton
          icon={<Replace size={16} />}
          label={isZh ? "替换" : "Replace"}
          onApply={() => {}}
          onSelect={(rect) => (openDropdown === "replace" ? setOpenDropdown(null) : handleOpenDropdown("replace", rect, [{ label: isZh ? "替换" : "Replace" }, { label: isZh ? "高级替换" : "Advanced Replace" }]))}
          dropdownOpen={openDropdown === "replace"}
        />
        <RibbonSplitButton
          icon={<Grid3x3 size={16} />}
          label={isZh ? "选择" : "Select"}
          onApply={() => {}}
          onSelect={(rect) => (openDropdown === "select" ? setOpenDropdown(null) : handleOpenDropdown("select", rect, [{ label: isZh ? "选择全部" : "Select All" }, { label: isZh ? "选择格式相似文本" : "Select Text with Similar Formatting" }]))}
          dropdownOpen={openDropdown === "select"}
        />
      </RibbonGroup>
      <div style={{ position: "fixed", left: pickerPos.x, top: pickerPos.y, zIndex: 1400 }}>
        <RibbonColorPicker open={openPicker === "color"} onClose={() => setOpenPicker(null)} onSelect={handleColorChange} currentColor={color} isZh={isZh} />
        <RibbonColorPicker open={openPicker === "highlight"} onClose={() => setOpenPicker(null)} onSelect={handleHighlightChange} currentColor={highlight} isZh={isZh} />
      </div>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordHomeTab;

import React, { useEffect, useState } from "react";
import { Bold, Italic, Underline, Strikethrough, Subscript, Superscript, AlignLeft, AlignCenter, AlignRight, AlignJustify, IndentDecrease, IndentIncrease, List, ListOrdered, Paintbrush, ClipboardPaste, Type, Eraser, Search, Replace, Grid3x3 } from "lucide-react";
import { subscribeWordFileState, getWordFileState } from "../../OfficeWordFileState";
import { WordDropdown } from "../../WordDropdown";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonSplitButton } from "../../../../components/RibbonSplitButton";
import { RibbonColorPicker } from "../../../../components/RibbonColorPicker";
import { dispatchOfficeWordEvent, OFFICE_WORD_EVENTS } from "../../../../../WindowEvent/OfficeWordWindowEventManager";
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
/** Underline style options. */
const UNDERLINE_STYLES = [
  { value: "single", label: "单下划线" },
  { value: "double", label: "双下划线" },
  { value: "dotted", label: "点线下划线" },
  { value: "dashed", label: "虚线下划线" },
  { value: "wavy", label: "波浪线下划线" },
];
/** Strikethrough style options. */
const STRIKETHROUGH_STYLES = [
  { value: "single", label: "删除线" },
  { value: "double", label: "双删除线" },
];
/** Bullet list style options. */
const BULLET_STYLES = [
  { value: "dot", label: "圆点符号" },
  { value: "square", label: "方块符号" },
  { value: "arrow", label: "箭头符号" },
];
/** Number list style options. */
const NUMBER_STYLES = [
  { value: "decimal", label: "数字编号" },
  { value: "alpha", label: "字母编号" },
  { value: "roman", label: "罗马数字编号" },
];
/** Custom scrollbar geometry constants. */
const SCROLLBAR_THICKNESS = 5;
const SCROLLBAR_MIN_LENGTH = 20;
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
/** Font dropdown with preview and custom scrollbar. */
const FontDropdown: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  width?: number;
}> = ({ options, value, onChange, width = 110 }) => {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [metrics, setMetrics] = useState({ thumbHeight: 0, trackHeight: 0, canScroll: false });
  const selected = options.find((o) => o.value === value);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  useEffect(() => {
    const el = listRef.current;
    if (!el || !open) return;
    const update = () => {
      const { scrollHeight, clientHeight } = el;
      const trackHeight = Math.max(clientHeight, 0);
      const canScroll = scrollHeight > clientHeight;
      const thumbHeight = canScroll ? Math.max(Math.min((clientHeight / scrollHeight) * trackHeight, trackHeight), SCROLLBAR_MIN_LENGTH) : 0;
      setMetrics({ thumbHeight, trackHeight: canScroll ? trackHeight : 0, canScroll });
      setScrollTop(el.scrollTop);
    };
    update();
    el.addEventListener("scroll", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [open]);
  const handleScroll = () => {
    if (listRef.current) setScrollTop(listRef.current.scrollTop);
  };
  const maxScrollTop = Math.max((listRef.current?.scrollHeight ?? 0) - (listRef.current?.clientHeight ?? 0), 1);
  const movable = Math.max(metrics.trackHeight - metrics.thumbHeight, 0);
  const thumbTop = (scrollTop / maxScrollTop) * movable;
  return (
    <div ref={containerRef} style={{ position: "relative", width: `${width}px`, flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          height: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "4px",
          padding: "0 8px",
          background: "var(--bg-primary)",
          border: "1px solid var(--border-color)",
          borderRadius: "3px",
          color: "var(--text-primary)",
          fontSize: "12px",
          cursor: "pointer",
          outline: "none",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: value }}>{selected?.label || value}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, color: "var(--text-tertiary)" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            marginTop: "2px",
            minWidth: "100%",
            maxHeight: "220px",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            borderRadius: "4px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            zIndex: 1300,
            overflow: "hidden",
          }}
        >
          <div
            ref={listRef}
            onScroll={handleScroll}
            style={{
              maxHeight: "220px",
              overflowY: "auto",
              overflowX: "hidden",
              paddingRight: `${SCROLLBAR_THICKNESS}px`,
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            className="font-dropdown-list"
          >
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  padding: "6px 10px",
                  fontSize: "12px",
                  fontFamily: opt.value,
                  color: opt.value === value ? "var(--accent-color)" : "var(--text-primary)",
                  background: opt.value === value ? "var(--hover-bg)" : "transparent",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                onMouseEnter={(e) => {
                  if (opt.value !== value) e.currentTarget.style.background = "var(--hover-bg)";
                }}
                onMouseLeave={(e) => {
                  if (opt.value !== value) e.currentTarget.style.background = "transparent";
                }}
              >
                {opt.label}
              </div>
            ))}
          </div>
          {metrics.canScroll && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                bottom: 0,
                width: `${SCROLLBAR_THICKNESS}px`,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: `${thumbTop}px`,
                  right: 0,
                  width: `${SCROLLBAR_THICKNESS}px`,
                  height: `${metrics.thumbHeight}px`,
                  background: "var(--border-color)",
                  borderRadius: "4px",
                }}
              />
            </div>
          )}
          <style>{`
            .font-dropdown-list::-webkit-scrollbar { display: none; width: 0; height: 0; }
          `}</style>
        </div>
      )}
    </div>
  );
};
/** Size dropdown with font size preview and custom scrollbar. */
const SizeDropdown: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  width?: number;
}> = ({ options, value, onChange, width = 70 }) => {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [metrics, setMetrics] = useState({ thumbHeight: 0, trackHeight: 0, canScroll: false });
  const selected = options.find((o) => o.value === value);
  /** Calculate preview font size based on option value. */
  const getPreviewFontSize = (val: string): number => {
    const num = parseFloat(val);
    if (isNaN(num)) return 12;
    return Math.max(8, Math.min(28, num));
  };
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  useEffect(() => {
    const el = listRef.current;
    if (!el || !open) return;
    const update = () => {
      const { scrollHeight, clientHeight } = el;
      const trackHeight = Math.max(clientHeight, 0);
      const canScroll = scrollHeight > clientHeight;
      const thumbHeight = canScroll ? Math.max(Math.min((clientHeight / scrollHeight) * trackHeight, trackHeight), SCROLLBAR_MIN_LENGTH) : 0;
      setMetrics({ thumbHeight, trackHeight: canScroll ? trackHeight : 0, canScroll });
      setScrollTop(el.scrollTop);
    };
    update();
    el.addEventListener("scroll", update);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [open]);
  const handleScroll = () => {
    if (listRef.current) setScrollTop(listRef.current.scrollTop);
  };
  const maxScrollTop = Math.max((listRef.current?.scrollHeight ?? 0) - (listRef.current?.clientHeight ?? 0), 1);
  const movable = Math.max(metrics.trackHeight - metrics.thumbHeight, 0);
  const thumbTop = (scrollTop / maxScrollTop) * movable;
  return (
    <div ref={containerRef} style={{ position: "relative", width: `${width}px`, flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          height: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "4px",
          padding: "0 8px",
          background: "var(--bg-primary)",
          border: "1px solid var(--border-color)",
          borderRadius: "3px",
          color: "var(--text-primary)",
          fontSize: "12px",
          cursor: "pointer",
          outline: "none",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selected?.label || value}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, color: "var(--text-tertiary)" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            marginTop: "2px",
            minWidth: "100%",
            maxHeight: "220px",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            borderRadius: "4px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
            zIndex: 1300,
            overflow: "hidden",
          }}
        >
          <div
            ref={listRef}
            onScroll={handleScroll}
            style={{
              maxHeight: "220px",
              overflowY: "auto",
              overflowX: "hidden",
              paddingRight: `${SCROLLBAR_THICKNESS}px`,
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            className="size-dropdown-list"
          >
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  padding: "6px 10px",
                  fontSize: `${getPreviewFontSize(opt.value)}px`,
                  color: opt.value === value ? "var(--accent-color)" : "var(--text-primary)",
                  background: opt.value === value ? "var(--hover-bg)" : "transparent",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  lineHeight: 1.4,
                }}
                onMouseEnter={(e) => {
                  if (opt.value !== value) e.currentTarget.style.background = "var(--hover-bg)";
                }}
                onMouseLeave={(e) => {
                  if (opt.value !== value) e.currentTarget.style.background = "transparent";
                }}
              >
                {opt.label}
              </div>
            ))}
          </div>
          {metrics.canScroll && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                bottom: 0,
                width: `${SCROLLBAR_THICKNESS}px`,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: `${thumbTop}px`,
                  right: 0,
                  width: `${SCROLLBAR_THICKNESS}px`,
                  height: `${metrics.thumbHeight}px`,
                  background: "var(--border-color)",
                  borderRadius: "4px",
                }}
              />
            </div>
          )}
          <style>{`
            .size-dropdown-list::-webkit-scrollbar { display: none; width: 0; height: 0; }
          `}</style>
        </div>
      )}
    </div>
  );
};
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
  /** Increase font size by 1. */
  const handleIncreaseFontSize = () => {
    const newSize = Math.min(72, fontSize + 1);
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.FONT_SIZE, { fontSize: newSize });
  };
  /** Decrease font size by 1. */
  const handleDecreaseFontSize = () => {
    const newSize = Math.max(1, fontSize - 1);
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.FONT_SIZE, { fontSize: newSize });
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
  /** Get underline style indicator. */
  const getUnderlineIndicator = () => {
    if (!underline) return "none";
    return "single";
  };
  /** Get strikethrough indicator. */
  const getStrikethroughIndicator = () => {
    if (!strikethrough) return "none";
    return "single";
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
        <FontDropdown options={FONT_OPTIONS} value={fontFamily} onChange={handleFontFamilyChange} width={110} />
        <SizeDropdown options={SIZE_OPTIONS} value={String(fontSize)} onChange={handleFontSizeChange} width={70} />
        <RibbonButton icon={<Type size={16} />} label="A+" onClick={handleIncreaseFontSize} />
        <RibbonButton icon={<Type size={13} />} label="A-" onClick={handleDecreaseFontSize} />
        <div style={{ position: "relative" }}>
          <RibbonSplitButton
            icon={
              <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                <Type size={16} style={{ color: "var(--text-primary)" }} />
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
                <Type size={16} style={{ color: "var(--text-primary)" }} />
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
          icon={
            <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1px" }}>
              <Underline size={16} />
              <span style={{ width: "20px", height: "2px", background: underline ? "var(--accent-color)" : "transparent", borderRadius: "1px" }} />
            </span>
          }
          active={underline}
          onApply={handleUnderline}
          onSelect={(rect) =>
            openDropdown === "underline"
              ? setOpenDropdown(null)
              : handleOpenDropdown(
                  "underline",
                  rect,
                  UNDERLINE_STYLES.map((s) => ({ label: s.label, onClick: () => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.UNDERLINE, { style: s.value }) })),
                )
          }
          dropdownOpen={openDropdown === "underline"}
        />
        <RibbonSplitButton
          icon={
            <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1px" }}>
              <Strikethrough size={16} />
              <span style={{ width: "20px", height: "2px", background: strikethrough ? "var(--accent-color)" : "transparent", borderRadius: "1px" }} />
            </span>
          }
          active={strikethrough}
          onApply={handleStrikethrough}
          onSelect={(rect) =>
            openDropdown === "strike"
              ? setOpenDropdown(null)
              : handleOpenDropdown(
                  "strike",
                  rect,
                  STRIKETHROUGH_STYLES.map((s) => ({ label: s.label, onClick: () => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.STRIKETHROUGH, { style: s.value }) })),
                )
          }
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
          icon={
            <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1px" }}>
              <List size={16} />
              <span style={{ width: "20px", height: "2px", background: bulletList ? "var(--accent-color)" : "transparent", borderRadius: "1px" }} />
            </span>
          }
          label={isZh ? "项目符号" : "Bullet"}
          active={bulletList}
          onApply={handleBulletList}
          onSelect={(rect) =>
            openDropdown === "bullet"
              ? setOpenDropdown(null)
              : handleOpenDropdown(
                  "bullet",
                  rect,
                  BULLET_STYLES.map((s) => ({ label: s.label, onClick: () => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.BULLET_LIST, { enabled: true, style: s.value }) })),
                )
          }
          dropdownOpen={openDropdown === "bullet"}
        />
        <RibbonSplitButton
          icon={
            <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1px" }}>
              <ListOrdered size={16} />
              <span style={{ width: "20px", height: "2px", background: numberList ? "var(--accent-color)" : "transparent", borderRadius: "1px" }} />
            </span>
          }
          label={isZh ? "编号" : "Number"}
          active={numberList}
          onApply={handleNumberList}
          onSelect={(rect) =>
            openDropdown === "number"
              ? setOpenDropdown(null)
              : handleOpenDropdown(
                  "number",
                  rect,
                  NUMBER_STYLES.map((s) => ({ label: s.label, onClick: () => dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.NUMBER_LIST, { enabled: true, style: s.value }) })),
                )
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

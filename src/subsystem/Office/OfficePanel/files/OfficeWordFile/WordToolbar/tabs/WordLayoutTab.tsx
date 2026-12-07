import React, { useEffect, useRef, useState } from "react";
import { FileText, RotateCw, LayoutGrid, Type, Columns, Palette, Grid3x3, Square, Droplets, ListOrdered, Minus, LayoutTemplate, TableOfContents, Navigation, ChevronDown } from "lucide-react";
export interface WordLayoutTabProps {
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
 * Layout tab of the Word ribbon.
 */
const WordLayoutTab: React.FC<WordLayoutTabProps> = ({ isZh }) => {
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
        <RibbonButton
          icon={<FileText size={18} />}
          label={isZh ? "页边距" : "Margins"}
          onDropdown={(e) =>
            openDropdown(e, [
              { label: isZh ? "普通" : "Normal", sublabel: isZh ? "上下左右 2.54cm" : "Top/Bottom/Left/Right 2.54cm" },
              { label: isZh ? "窄" : "Narrow", sublabel: isZh ? "上下左右 1.27cm" : "Top/Bottom/Left/Right 1.27cm" },
              { label: isZh ? "宽" : "Wide", sublabel: isZh ? "上下 2.54cm 左右 5.08cm" : "Top/Bottom 2.54cm Left/Right 5.08cm" },
              { label: isZh ? "自定义边距" : "Custom Margins" },
            ])
          }
          showDropdown
        />
        <RibbonButton icon={<RotateCw size={18} />} label={isZh ? "纸张方向" : "Orient"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "纵向" : "Portrait" }, { label: isZh ? "横向" : "Landscape" }])} showDropdown />
        <RibbonButton
          icon={<LayoutGrid size={18} />}
          label={isZh ? "纸张大小" : "Size"}
          onDropdown={(e) =>
            openDropdown(e, [
              { label: "A4", sublabel: "21cm x 29.7cm" },
              { label: "A3", sublabel: "29.7cm x 42cm" },
              { label: "A5", sublabel: "14.8cm x 21cm" },
              { label: "B5", sublabel: "17.6cm x 25cm" },
              { label: isZh ? "信纸" : "Letter", sublabel: "21.6cm x 27.9cm" },
              { label: isZh ? "法律专用纸" : "Legal", sublabel: "21.6cm x 35.6cm" },
              { label: isZh ? "自定义大小" : "Custom Size" },
            ])
          }
          showDropdown
        />
        <RibbonButton
          icon={<Type size={18} />}
          label={isZh ? "文字方向" : "Text Dir"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "水平" : "Horizontal" }, { label: isZh ? "垂直" : "Vertical" }, { label: isZh ? "将所有文字旋转 90°" : "Rotate all text 90°" }, { label: isZh ? "将所有文字旋转 270°" : "Rotate all text 270°" }])}
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Columns size={18} />}
          label={isZh ? "分栏" : "Columns"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "一栏" : "One Column" }, { label: isZh ? "两栏" : "Two Columns" }, { label: isZh ? "三栏" : "Three Columns" }, { label: isZh ? "偏左" : "Left" }, { label: isZh ? "偏右" : "Right" }, { label: isZh ? "更多分栏" : "More Columns" }])}
          showDropdown
        />
        <RibbonButton
          icon={<Palette size={18} />}
          label={isZh ? "主题" : "Theme"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "Office 主题" : "Office Theme" }, { label: isZh ? "怀旧主题" : "Retro Theme" }, { label: isZh ? "现代主题" : "Modern Theme" }, { label: isZh ? "简洁主题" : "Minimal Theme" }])}
          showDropdown
        />
        <RibbonButton icon={<Grid3x3 size={18} />} label={isZh ? "稿纸" : "Grid"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Square size={18} />}
          label={isZh ? "页面边框" : "Border"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "无边框" : "No Border" }, { label: isZh ? "方框" : "Box" }, { label: isZh ? "阴影" : "Shadow" }, { label: isZh ? "三维" : "3-D" }, { label: isZh ? "自定义边框" : "Custom Border" }])}
          showDropdown
        />
        <RibbonButton
          icon={<Droplets size={18} />}
          label={isZh ? "水印" : "Watermark"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "无水印" : "No Watermark" }, { label: isZh ? "文字水印" : "Text Watermark" }, { label: isZh ? "图片水印" : "Picture Watermark" }, { label: isZh ? "自定义水印" : "Custom Watermark" }])}
          showDropdown
        />
        <RibbonButton
          icon={<ListOrdered size={18} />}
          label={isZh ? "行号" : "Line #"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "无行号" : "No Line Numbers" }, { label: isZh ? "连续编号" : "Continuous" }, { label: isZh ? "每页重新编号" : "Restart Each Page" }, { label: isZh ? "每节重新编号" : "Restart Each Section" }])}
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Minus size={18} />}
          label={isZh ? "分隔符" : "Break"}
          onDropdown={(e) =>
            openDropdown(e, [
              { label: isZh ? "分页符" : "Page Break", sublabel: "Ctrl+Enter" },
              { label: isZh ? "分栏符" : "Column Break" },
              { label: isZh ? "分节符（下一页）" : "Section Break (Next Page)" },
              { label: isZh ? "分节符（连续）" : "Section Break (Continuous)" },
              { label: isZh ? "分节符（偶数页）" : "Section Break (Even Page)" },
              { label: isZh ? "分节符（奇数页）" : "Section Break (Odd Page)" },
            ])
          }
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<LayoutTemplate size={18} />} label={isZh ? "套模板" : "Template"} />
        <RibbonButton
          icon={<LayoutTemplate size={18} />}
          label={isZh ? "封面" : "Cover"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "传统型封面" : "Traditional Cover" }, { label: isZh ? "现代型封面" : "Modern Cover" }, { label: isZh ? "简洁型封面" : "Simple Cover" }, { label: isZh ? "商务型封面" : "Business Cover" }])}
          showDropdown
        />
        <RibbonButton
          icon={<Palette size={18} />}
          label={isZh ? "背景" : "Background"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "无背景" : "No Background" }, { label: isZh ? "纯色背景" : "Solid Color" }, { label: isZh ? "图片背景" : "Picture Background" }, { label: isZh ? "渐变背景" : "Gradient Background" }])}
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton icon={<FileText size={18} />} label={isZh ? "空白页" : "Blank"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "插入空白页" : "Insert Blank Page" }, { label: isZh ? "插入分页符" : "Insert Page Break" }])} showDropdown />
        <RibbonButton icon={<TableOfContents size={18} />} label={isZh ? "目录页" : "TOC"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "自动目录" : "Automatic TOC" }, { label: isZh ? "手动目录" : "Manual TOC" }, { label: isZh ? "自定义目录" : "Custom TOC" }])} showDropdown />
        <RibbonButton icon={<Navigation size={18} />} label={isZh ? "章节导航" : "Nav"} />
        <RibbonButton icon={<Type size={18} />} label={isZh ? "页眉页脚" : "Header"} />
        <RibbonButton
          icon={<FileText size={18} />}
          label={isZh ? "页码" : "Page #"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "页面顶端" : "Top of Page" }, { label: isZh ? "页面底端" : "Bottom of Page" }, { label: isZh ? "页边距" : "Page Margins" }, { label: isZh ? "当前位置" : "Current Position" }])}
          showDropdown
        />
      </RibbonGroup>
      <DropdownMenu state={dropdown} onClose={closeDropdown} />
    </>
  );
};
export default WordLayoutTab;

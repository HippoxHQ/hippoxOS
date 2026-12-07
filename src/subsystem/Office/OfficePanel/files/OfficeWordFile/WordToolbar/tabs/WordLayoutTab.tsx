import React, { useEffect, useState } from "react";
import { FileText, RotateCw, LayoutGrid, Type, Columns, Palette, Grid3x3, Square, Droplets, ListOrdered, Minus, LayoutTemplate, TableOfContents, Navigation } from "lucide-react";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonMenuButton } from "../../../../components/RibbonMenuButton";
import { getWordFileState, subscribeWordFileState, setPageSetup, PageOrientation } from "../../OfficeWordFileState";
export interface WordLayoutTabProps {
  isZh: boolean;
}
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/** Margin presets in pixels. */
const MARGIN_PRESETS: Record<string, { top: number; bottom: number; left: number; right: number; label: string }> = {
  normal: { top: 72, bottom: 72, left: 72, right: 72, label: "普通" },
  narrow: { top: 36, bottom: 36, left: 36, right: 36, label: "窄" },
  wide: { top: 72, bottom: 72, left: 144, right: 144, label: "宽" },
};
/**
 * Layout tab of the Word ribbon.
 */
const WordLayoutTab: React.FC<WordLayoutTabProps> = ({ isZh }) => {
  const [, setForceUpdate] = useState(0);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dropdownItems, setDropdownItems] = useState<RibbonDropdownItem[]>([]);
  /** Subscribe to state changes. */
  useEffect(() => {
    const unsubscribe = subscribeWordFileState(() => {
      setForceUpdate((v) => v + 1);
    });
    return unsubscribe;
  }, []);
  const pageSetup = getWordFileState().pageSetup;
  const handleOpenDropdown = (id: string, rect: DOMRect, items: RibbonDropdownItem[]) => {
    setOpenDropdown(id);
    setDropdownPos({ x: rect.left, y: rect.bottom + 4 });
    setDropdownItems(items);
  };
  const handleMarginChange = (preset: string) => {
    const margins = MARGIN_PRESETS[preset];
    if (margins) {
      setPageSetup({ marginTop: margins.top, marginBottom: margins.bottom, marginLeft: margins.left, marginRight: margins.right });
    }
  };
  const handleOrientationChange = (orientation: PageOrientation) => {
    setPageSetup({ orientation });
  };
  const handlePaperSizeChange = (size: string) => {
    setPageSetup({ paperSize: size });
  };
  return (
    <>
      <RibbonGroup>
        <RibbonMenuButton
          icon={<FileText size={18} />}
          label={isZh ? "页边距" : "Margins"}
          onClick={(rect) =>
            openDropdown === "margins"
              ? setOpenDropdown(null)
              : handleOpenDropdown("margins", rect, [
                  { label: isZh ? "普通" : "Normal", sublabel: isZh ? "上下左右 2.54cm" : "Top/Bottom/Left/Right 2.54cm", onClick: () => handleMarginChange("normal") },
                  { label: isZh ? "窄" : "Narrow", sublabel: isZh ? "上下左右 1.27cm" : "Top/Bottom/Left/Right 1.27cm", onClick: () => handleMarginChange("narrow") },
                  { label: isZh ? "宽" : "Wide", sublabel: isZh ? "上下 2.54cm 左右 5.08cm" : "Top/Bottom 2.54cm Left/Right 5.08cm", onClick: () => handleMarginChange("wide") },
                  { label: isZh ? "自定义边距" : "Custom Margins" },
                ])
          }
          dropdownOpen={openDropdown === "margins"}
        />
        <RibbonMenuButton
          icon={<RotateCw size={18} />}
          label={isZh ? "纸张方向" : "Orient"}
          onClick={(rect) =>
            openDropdown === "orient"
              ? setOpenDropdown(null)
              : handleOpenDropdown("orient", rect, [
                  { label: isZh ? "纵向" : "Portrait", onClick: () => handleOrientationChange("portrait") },
                  { label: isZh ? "横向" : "Landscape", onClick: () => handleOrientationChange("landscape") },
                ])
          }
          dropdownOpen={openDropdown === "orient"}
        />
        <RibbonMenuButton
          icon={<LayoutGrid size={18} />}
          label={isZh ? "纸张大小" : "Size"}
          onClick={(rect) =>
            openDropdown === "size"
              ? setOpenDropdown(null)
              : handleOpenDropdown("size", rect, [
                  { label: "A4", sublabel: "21cm x 29.7cm", onClick: () => handlePaperSizeChange("A4") },
                  { label: "A3", sublabel: "29.7cm x 42cm", onClick: () => handlePaperSizeChange("A3") },
                  { label: "A5", sublabel: "14.8cm x 21cm", onClick: () => handlePaperSizeChange("A5") },
                  { label: "B5", sublabel: "17.6cm x 25cm", onClick: () => handlePaperSizeChange("B5") },
                  { label: isZh ? "信纸" : "Letter", sublabel: "21.6cm x 27.9cm", onClick: () => handlePaperSizeChange("Letter") },
                  { label: isZh ? "法律专用纸" : "Legal", sublabel: "21.6cm x 35.6cm", onClick: () => handlePaperSizeChange("Legal") },
                  { label: isZh ? "自定义大小" : "Custom Size" },
                ])
          }
          dropdownOpen={openDropdown === "size"}
        />
        <RibbonMenuButton
          icon={<Type size={18} />}
          label={isZh ? "文字方向" : "Text Dir"}
          onClick={(rect) =>
            openDropdown === "textdir"
              ? setOpenDropdown(null)
              : handleOpenDropdown("textdir", rect, [{ label: isZh ? "水平" : "Horizontal" }, { label: isZh ? "垂直" : "Vertical" }, { label: isZh ? "将所有文字旋转 90°" : "Rotate all text 90°" }, { label: isZh ? "将所有文字旋转 270°" : "Rotate all text 270°" }])
          }
          dropdownOpen={openDropdown === "textdir"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Columns size={18} />}
          label={isZh ? "分栏" : "Columns"}
          onClick={(rect) =>
            openDropdown === "columns"
              ? setOpenDropdown(null)
              : handleOpenDropdown("columns", rect, [{ label: isZh ? "一栏" : "One Column" }, { label: isZh ? "两栏" : "Two Columns" }, { label: isZh ? "三栏" : "Three Columns" }, { label: isZh ? "偏左" : "Left" }, { label: isZh ? "偏右" : "Right" }, { label: isZh ? "更多分栏" : "More Columns" }])
          }
          dropdownOpen={openDropdown === "columns"}
        />
        <RibbonMenuButton
          icon={<Palette size={18} />}
          label={isZh ? "主题" : "Theme"}
          onClick={(rect) =>
            openDropdown === "theme" ? setOpenDropdown(null) : handleOpenDropdown("theme", rect, [{ label: isZh ? "Office 主题" : "Office Theme" }, { label: isZh ? "怀旧主题" : "Retro Theme" }, { label: isZh ? "现代主题" : "Modern Theme" }, { label: isZh ? "简洁主题" : "Minimal Theme" }])
          }
          dropdownOpen={openDropdown === "theme"}
        />
        <RibbonMenuButton icon={<Grid3x3 size={18} />} label={isZh ? "稿纸" : "Grid"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Square size={18} />}
          label={isZh ? "页面边框" : "Border"}
          onClick={(rect) =>
            openDropdown === "border" ? setOpenDropdown(null) : handleOpenDropdown("border", rect, [{ label: isZh ? "无边框" : "No Border" }, { label: isZh ? "方框" : "Box" }, { label: isZh ? "阴影" : "Shadow" }, { label: isZh ? "三维" : "3-D" }, { label: isZh ? "自定义边框" : "Custom Border" }])
          }
          dropdownOpen={openDropdown === "border"}
        />
        <RibbonMenuButton
          icon={<Droplets size={18} />}
          label={isZh ? "水印" : "Watermark"}
          onClick={(rect) =>
            openDropdown === "watermark"
              ? setOpenDropdown(null)
              : handleOpenDropdown("watermark", rect, [{ label: isZh ? "无水印" : "No Watermark" }, { label: isZh ? "文字水印" : "Text Watermark" }, { label: isZh ? "图片水印" : "Picture Watermark" }, { label: isZh ? "自定义水印" : "Custom Watermark" }])
          }
          dropdownOpen={openDropdown === "watermark"}
        />
        <RibbonMenuButton
          icon={<ListOrdered size={18} />}
          label={isZh ? "行号" : "Line #"}
          onClick={(rect) =>
            openDropdown === "linenum"
              ? setOpenDropdown(null)
              : handleOpenDropdown("linenum", rect, [{ label: isZh ? "无行号" : "No Line Numbers" }, { label: isZh ? "连续编号" : "Continuous" }, { label: isZh ? "每页重新编号" : "Restart Each Page" }, { label: isZh ? "每节重新编号" : "Restart Each Section" }])
          }
          dropdownOpen={openDropdown === "linenum"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Minus size={18} />}
          label={isZh ? "分隔符" : "Break"}
          onClick={(rect) =>
            openDropdown === "break"
              ? setOpenDropdown(null)
              : handleOpenDropdown("break", rect, [
                  { label: isZh ? "分页符" : "Page Break", sublabel: "Ctrl+Enter" },
                  { label: isZh ? "分栏符" : "Column Break" },
                  { label: isZh ? "分节符（下一页）" : "Section Break (Next Page)" },
                  { label: isZh ? "分节符（连续）" : "Section Break (Continuous)" },
                  { label: isZh ? "分节符（偶数页）" : "Section Break (Even Page)" },
                  { label: isZh ? "分节符（奇数页）" : "Section Break (Odd Page)" },
                ])
          }
          dropdownOpen={openDropdown === "break"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<LayoutTemplate size={18} />} label={isZh ? "套模板" : "Template"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<LayoutTemplate size={18} />}
          label={isZh ? "封面" : "Cover"}
          onClick={(rect) =>
            openDropdown === "cover"
              ? setOpenDropdown(null)
              : handleOpenDropdown("cover", rect, [{ label: isZh ? "传统型封面" : "Traditional Cover" }, { label: isZh ? "现代型封面" : "Modern Cover" }, { label: isZh ? "简洁型封面" : "Simple Cover" }, { label: isZh ? "商务型封面" : "Business Cover" }])
          }
          dropdownOpen={openDropdown === "cover"}
        />
        <RibbonMenuButton
          icon={<Palette size={18} />}
          label={isZh ? "背景" : "Background"}
          onClick={(rect) =>
            openDropdown === "background"
              ? setOpenDropdown(null)
              : handleOpenDropdown("background", rect, [{ label: isZh ? "无背景" : "No Background" }, { label: isZh ? "纯色背景" : "Solid Color" }, { label: isZh ? "图片背景" : "Picture Background" }, { label: isZh ? "渐变背景" : "Gradient Background" }])
          }
          dropdownOpen={openDropdown === "background"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<FileText size={18} />}
          label={isZh ? "空白页" : "Blank"}
          onClick={(rect) => (openDropdown === "blank" ? setOpenDropdown(null) : handleOpenDropdown("blank", rect, [{ label: isZh ? "插入空白页" : "Insert Blank Page" }, { label: isZh ? "插入分页符" : "Insert Page Break" }]))}
          dropdownOpen={openDropdown === "blank"}
        />
        <RibbonMenuButton
          icon={<TableOfContents size={18} />}
          label={isZh ? "目录页" : "TOC"}
          onClick={(rect) => (openDropdown === "toc" ? setOpenDropdown(null) : handleOpenDropdown("toc", rect, [{ label: isZh ? "自动目录" : "Automatic TOC" }, { label: isZh ? "手动目录" : "Manual TOC" }, { label: isZh ? "自定义目录" : "Custom TOC" }]))}
          dropdownOpen={openDropdown === "toc"}
        />
        <RibbonMenuButton icon={<Navigation size={18} />} label={isZh ? "章节导航" : "Nav"} onClick={() => {}} />
        <RibbonMenuButton icon={<Type size={18} />} label={isZh ? "页眉页脚" : "Header"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<FileText size={18} />}
          label={isZh ? "页码" : "Page #"}
          onClick={(rect) =>
            openDropdown === "pagenum" ? setOpenDropdown(null) : handleOpenDropdown("pagenum", rect, [{ label: isZh ? "页面顶端" : "Top of Page" }, { label: isZh ? "页面底端" : "Bottom of Page" }, { label: isZh ? "页边距" : "Page Margins" }, { label: isZh ? "当前位置" : "Current Position" }])
          }
          dropdownOpen={openDropdown === "pagenum"}
        />
      </RibbonGroup>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordLayoutTab;

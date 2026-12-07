import React, { useState } from "react";
import { Maximize, BookOpen, List, Map, Ruler, Grid3x3, LayoutPanelLeft, ZoomIn, FileText, Columns2, Eye, Moon, GitCompare, Type, Brain } from "lucide-react";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonMenuButton } from "../../../../components/RibbonMenuButton";
export interface WordViewTabProps {
  isZh: boolean;
}
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/**
 * View tab of the Word ribbon.
 */
const WordViewTab: React.FC<WordViewTabProps> = ({ isZh }) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dropdownItems, setDropdownItems] = useState<RibbonDropdownItem[]>([]);
  const handleOpenDropdown = (id: string, rect: DOMRect, items: RibbonDropdownItem[]) => {
    setOpenDropdown(id);
    setDropdownPos({ x: rect.left, y: rect.bottom + 4 });
    setDropdownItems(items);
  };
  return (
    <>
      <RibbonGroup>
        <RibbonMenuButton icon={<Maximize size={18} />} label={isZh ? "全屏" : "Full"} onClick={() => {}} />
        <RibbonMenuButton icon={<BookOpen size={18} />} label={isZh ? "阅读版式" : "Read"} onClick={() => {}} />
        <RibbonMenuButton icon={<FileText size={18} />} label={isZh ? "页面" : "Page"} onClick={() => {}} />
        <RibbonMenuButton icon={<Type size={18} />} label={isZh ? "Web版式" : "Web"} onClick={() => {}} />
        <RibbonMenuButton icon={<Type size={18} />} label={isZh ? "写作模式" : "Write"} onClick={() => {}} />
        <RibbonMenuButton icon={<List size={18} />} label={isZh ? "大纲" : "Outline"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Map size={18} />} label={isZh ? "导航窗格" : "Nav"} onClick={(rect) => handleOpenDropdown("nav", rect, [{ label: isZh ? "标题导航" : "Heading Navigation" }, { label: isZh ? "搜索结果导航" : "Search Results Navigation" }])} dropdownOpen={openDropdown === "nav"} />
        <RibbonMenuButton icon={<Brain size={18} />} label={isZh ? "AI脑图" : "AI Map"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Ruler size={18} />} label={isZh ? "标尺" : "Ruler"} onClick={() => {}} />
        <RibbonMenuButton icon={<Eye size={18} />} label={isZh ? "标记" : "Mark"} onClick={() => {}} />
        <RibbonMenuButton icon={<Grid3x3 size={18} />} label={isZh ? "表格虚框" : "Grid"} onClick={() => {}} />
        <RibbonMenuButton icon={<Grid3x3 size={18} />} label={isZh ? "网格线" : "Lines"} onClick={() => {}} />
        <RibbonMenuButton icon={<LayoutPanelLeft size={18} />} label={isZh ? "任务窗格" : "Panel"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<ZoomIn size={18} />}
          label={isZh ? "显示比例" : "Zoom"}
          onClick={(rect) => handleOpenDropdown("zoom", rect, [{ label: "200%" }, { label: "150%" }, { label: "125%" }, { label: "100%" }, { label: "75%" }, { label: "50%" }, { label: isZh ? "自定义缩放" : "Custom Zoom" }])}
          dropdownOpen={openDropdown === "zoom"}
        />
        <RibbonMenuButton icon={<Type size={18} />} label="100%" onClick={() => {}} />
        <RibbonMenuButton icon={<FileText size={18} />} label={isZh ? "页宽" : "Width"} onClick={() => {}} />
        <RibbonMenuButton icon={<FileText size={18} />} label={isZh ? "单页" : "1 Page"} onClick={() => {}} />
        <RibbonMenuButton icon={<Columns2 size={18} />} label={isZh ? "多页" : "Multi"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Moon size={18} />} label={isZh ? "护眼模式" : "Eye Care"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<GitCompare size={18} />}
          label={isZh ? "重排窗口" : "Arrange"}
          onClick={(rect) => handleOpenDropdown("arrange", rect, [{ label: isZh ? "新建窗口" : "New Window" }, { label: isZh ? "并排查看" : "View Side by Side" }, { label: isZh ? "拆分窗口" : "Split Window" }])}
          dropdownOpen={openDropdown === "arrange"}
        />
        <RibbonMenuButton icon={<GitCompare size={18} />} label={isZh ? "并排比较" : "Compare"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordViewTab;

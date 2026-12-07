import React, { useState } from "react";
import { Save, Printer, Search, Settings, Download, FileJson } from "lucide-react";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonMenuButton } from "../../../../components/RibbonMenuButton";
export interface WordToolsTabProps {
  isZh: boolean;
}
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/**
 * Tools tab of the Word ribbon.
 */
const WordToolsTab: React.FC<WordToolsTabProps> = ({ isZh }) => {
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
        <RibbonMenuButton icon={<Save size={18} />} label={isZh ? "保存" : "Save"} onClick={() => {}} />
        <RibbonMenuButton icon={<Printer size={18} />} label={isZh ? "打印" : "Print"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Search size={18} />} label={isZh ? "查找" : "Find"} onClick={(rect) => handleOpenDropdown("find", rect, [{ label: isZh ? "查找" : "Find" }, { label: isZh ? "高级查找" : "Advanced Find" }])} dropdownOpen={openDropdown === "find"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Download size={18} />}
          label={isZh ? "导出" : "Export"}
          onClick={(rect) => handleOpenDropdown("export", rect, [{ label: isZh ? "导出为 PDF" : "Export as PDF" }, { label: isZh ? "导出为 Word" : "Export as Word" }, { label: isZh ? "导出为图片" : "Export as Image" }])}
          dropdownOpen={openDropdown === "export"}
        />
        <RibbonMenuButton icon={<FileJson size={18} />} label={isZh ? "源码" : "Source"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Settings size={18} />} label={isZh ? "设置" : "Settings"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordToolsTab;

import React, { useState } from "react";
import { TableOfContents, Footprints, BookMarked, BookOpen, Sparkles, RefreshCw, ArrowUp, ArrowDown, Minus, Tag, Mail, Send } from "lucide-react";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonMenuButton } from "../../../../components/RibbonMenuButton";
export interface WordReferencesTabProps {
  isZh: boolean;
}
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/**
 * References tab of the Word ribbon.
 */
const WordReferencesTab: React.FC<WordReferencesTabProps> = ({ isZh }) => {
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
        <RibbonMenuButton
          icon={<TableOfContents size={18} />}
          label={isZh ? "目录" : "TOC"}
          onClick={(rect) => handleOpenDropdown("toc", rect, [{ label: isZh ? "自动目录" : "Automatic TOC" }, { label: isZh ? "手动目录" : "Manual TOC" }, { label: isZh ? "自定义目录" : "Custom TOC" }])}
          dropdownOpen={openDropdown === "toc"}
        />
        <RibbonMenuButton icon={<Sparkles size={18} />} label={isZh ? "AI目录" : "AI TOC"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<BookOpen size={18} />}
          label={isZh ? "目录级别" : "Level"}
          onClick={(rect) => handleOpenDropdown("level", rect, [{ label: isZh ? "1 级" : "Level 1" }, { label: isZh ? "2 级" : "Level 2" }, { label: isZh ? "3 级" : "Level 3" }, { label: isZh ? "4 级" : "Level 4" }, { label: isZh ? "5 级" : "Level 5" }])}
          dropdownOpen={openDropdown === "level"}
        />
        <RibbonMenuButton
          icon={<RefreshCw size={18} />}
          label={isZh ? "更新目录" : "Update"}
          onClick={(rect) => handleOpenDropdown("update", rect, [{ label: isZh ? "只更新页码" : "Update page numbers only" }, { label: isZh ? "更新整个目录" : "Update entire table" }])}
          dropdownOpen={openDropdown === "update"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Footprints size={18} />} label={isZh ? "插入脚注" : "Footnote"} onClick={() => {}} />
        <RibbonMenuButton icon={<ArrowUp size={18} />} label={isZh ? "上一条" : "Prev"} onClick={() => {}} />
        <RibbonMenuButton icon={<ArrowDown size={18} />} label={isZh ? "下一条" : "Next"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<BookMarked size={18} />} label={isZh ? "插入尾注" : "Endnote"} onClick={() => {}} />
        <RibbonMenuButton icon={<ArrowUp size={18} />} label={isZh ? "上一条" : "Prev"} onClick={() => {}} />
        <RibbonMenuButton icon={<ArrowDown size={18} />} label={isZh ? "下一条" : "Next"} onClick={() => {}} />
        <RibbonMenuButton icon={<Minus size={18} />} label={isZh ? "分隔线" : "Divider"} onClick={(rect) => handleOpenDropdown("divider", rect, [{ label: isZh ? "默认分隔线" : "Default Separator" }, { label: isZh ? "自定义分隔线" : "Custom Separator" }])} dropdownOpen={openDropdown === "divider"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<BookOpen size={18} />}
          label={isZh ? "题注" : "Caption"}
          onClick={(rect) => handleOpenDropdown("caption", rect, [{ label: isZh ? "插入题注" : "Insert Caption" }, { label: isZh ? "题注编号" : "Caption Numbering" }, { label: isZh ? "自动插入题注" : "AutoCaption" }])}
          dropdownOpen={openDropdown === "caption"}
        />
        <RibbonMenuButton icon={<TableOfContents size={18} />} label={isZh ? "表目录" : "Table TOC"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Tag size={18} />} label={isZh ? "标记索引" : "Mark"} onClick={() => {}} />
        <RibbonMenuButton icon={<RefreshCw size={18} />} label={isZh ? "更新索引" : "Update"} onClick={() => {}} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Mail size={18} />}
          label={isZh ? "邮件合并" : "Merge"}
          onClick={(rect) => handleOpenDropdown("merge", rect, [{ label: isZh ? "信函" : "Letters" }, { label: isZh ? "电子邮件" : "E-mail Messages" }, { label: isZh ? "信封" : "Envelopes" }, { label: isZh ? "标签" : "Labels" }, { label: isZh ? "目录" : "Directory" }])}
          dropdownOpen={openDropdown === "merge"}
        />
        <RibbonMenuButton icon={<Send size={18} />} label={isZh ? "群发工具" : "Batch"} onClick={(rect) => handleOpenDropdown("batch", rect, [{ label: isZh ? "批量输出" : "Batch Output" }, { label: isZh ? "批量分发" : "Batch Distribution" }])} dropdownOpen={openDropdown === "batch"} />
      </RibbonGroup>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordReferencesTab;

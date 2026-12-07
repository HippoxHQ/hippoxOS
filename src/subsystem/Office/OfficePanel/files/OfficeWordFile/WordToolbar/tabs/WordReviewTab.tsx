import React, { useState } from "react";
import { Sparkles, FileCheck, Wand2, Volume2, GitCompare, SpellCheck, BarChart3, MessageSquare, Trash2, GitBranch, Eye, Check, X, Paintbrush, Languages, Type, Lock } from "lucide-react";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonMenuButton } from "../../../../components/RibbonMenuButton";
export interface WordReviewTabProps {
  isZh: boolean;
}
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/**
 * Review tab of the Word ribbon.
 */
const WordReviewTab: React.FC<WordReviewTabProps> = ({ isZh }) => {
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
          icon={<Sparkles size={18} />}
          label={isZh ? "AI校对" : "AI Check"}
          onClick={(rect) => handleOpenDropdown("aicheck", rect, [{ label: isZh ? "检查错别字" : "Check Typos" }, { label: isZh ? "检查语病" : "Check Grammar" }, { label: isZh ? "全文校对" : "Full Proofread" }])}
          dropdownOpen={openDropdown === "aicheck"}
        />
        <RibbonMenuButton
          icon={<FileCheck size={18} />}
          label={isZh ? "AI合同" : "AI Contract"}
          onClick={(rect) => handleOpenDropdown("aicontract", rect, [{ label: isZh ? "合同风险审查" : "Contract Risk Review" }, { label: isZh ? "条款比对" : "Clause Comparison" }])}
          dropdownOpen={openDropdown === "aicontract"}
        />
        <RibbonMenuButton icon={<Wand2 size={18} />} label={isZh ? "AI润色" : "AI Polish"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<Volume2 size={18} />}
          label={isZh ? "AI朗读" : "AI Read"}
          onClick={(rect) => handleOpenDropdown("airead", rect, [{ label: isZh ? "朗读文档" : "Read Document" }, { label: isZh ? "朗读选中文字" : "Read Selection" }, { label: isZh ? "朗读设置" : "Read Settings" }])}
          dropdownOpen={openDropdown === "airead"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<GitCompare size={18} />} label={isZh ? "比较" : "Compare"} onClick={(rect) => handleOpenDropdown("compare", rect, [{ label: isZh ? "比较文档" : "Compare Documents" }, { label: isZh ? "合并文档" : "Combine Documents" }])} dropdownOpen={openDropdown === "compare"} />
        <RibbonMenuButton icon={<BarChart3 size={18} />} label={isZh ? "字数统计" : "Stats"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<SpellCheck size={18} />}
          label={isZh ? "拼写检查" : "Spell"}
          onClick={(rect) => handleOpenDropdown("spell", rect, [{ label: isZh ? "拼写检查" : "Spelling Check" }, { label: isZh ? "语法检查" : "Grammar Check" }, { label: isZh ? "检查选项" : "Check Options" }])}
          dropdownOpen={openDropdown === "spell"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<MessageSquare size={18} />} label={isZh ? "插入批注" : "Comment"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<Trash2 size={18} />}
          label={isZh ? "删除批注" : "Del Cmt"}
          onClick={(rect) => handleOpenDropdown("delcomment", rect, [{ label: isZh ? "删除当前批注" : "Delete Current Comment" }, { label: isZh ? "删除所有批注" : "Delete All Comments" }])}
          dropdownOpen={openDropdown === "delcomment"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<GitBranch size={18} />}
          label={isZh ? "修订" : "Track"}
          onClick={(rect) => handleOpenDropdown("track", rect, [{ label: isZh ? "开启修订" : "Track Changes On" }, { label: isZh ? "修订选项" : "Track Changes Options" }, { label: isZh ? "更改用户名" : "Change User Name" }])}
          dropdownOpen={openDropdown === "track"}
        />
        <RibbonMenuButton
          icon={<Eye size={18} />}
          label={isZh ? "显示标记" : "Show"}
          onClick={(rect) => handleOpenDropdown("show", rect, [{ label: isZh ? "显示批注" : "Show Comments" }, { label: isZh ? "显示插入" : "Show Insertions" }, { label: isZh ? "显示删除" : "Show Deletions" }, { label: isZh ? "显示格式修改" : "Show Formatting" }])}
          dropdownOpen={openDropdown === "show"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Check size={18} />} label={isZh ? "接受" : "Accept"} onClick={(rect) => handleOpenDropdown("accept", rect, [{ label: isZh ? "接受此修订" : "Accept This Change" }, { label: isZh ? "接受所有修订" : "Accept All Changes" }])} dropdownOpen={openDropdown === "accept"} />
        <RibbonMenuButton icon={<X size={18} />} label={isZh ? "拒绝" : "Reject"} onClick={(rect) => handleOpenDropdown("reject", rect, [{ label: isZh ? "拒绝此修订" : "Reject This Change" }, { label: isZh ? "拒绝所有修订" : "Reject All Changes" }])} dropdownOpen={openDropdown === "reject"} />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton icon={<Paintbrush size={18} />} label={isZh ? "画笔" : "Brush"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<Languages size={18} />}
          label={isZh ? "翻译" : "Translate"}
          onClick={(rect) => handleOpenDropdown("translate", rect, [{ label: isZh ? "翻译选中文字" : "Translate Selection" }, { label: isZh ? "翻译文档" : "Translate Document" }])}
          dropdownOpen={openDropdown === "translate"}
        />
        <RibbonMenuButton
          icon={<Type size={18} />}
          label={isZh ? "繁简" : "Trad/Simp"}
          onClick={(rect) => handleOpenDropdown("tradsimp", rect, [{ label: isZh ? "繁体转简体" : "Traditional to Simplified" }, { label: isZh ? "简体转繁体" : "Simplified to Traditional" }])}
          dropdownOpen={openDropdown === "tradsimp"}
        />
        <RibbonMenuButton
          icon={<Lock size={18} />}
          label={isZh ? "限制编辑" : "Restrict"}
          onClick={(rect) => handleOpenDropdown("restrict", rect, [{ label: isZh ? "限制修改" : "Restrict Editing" }, { label: isZh ? "仅批注" : "Comments Only" }, { label: isZh ? "设置密码保护" : "Set Password Protection" }])}
          dropdownOpen={openDropdown === "restrict"}
        />
      </RibbonGroup>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordReviewTab;

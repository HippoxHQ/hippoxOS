import React, { useState } from "react";
import { FilePlus, LayoutTemplate, Type, Table, File, Square, Palette, Workflow, Smile, Image as ImageIcon, Camera, Shapes, ChartBar, Brain, Sigma, Link, MessageSquare, Paperclip, Bookmark, Package, TextQuote } from "lucide-react";
import { RibbonDropdownItem, RibbonDropdown } from "../../../../components/RibbonDropdown";
import { RibbonMenuButton } from "../../../../components/RibbonMenuButton";
import { dispatchOfficeWordEvent, OFFICE_WORD_EVENTS } from "../../../../../WindowEvent/OfficeWordWindowEventManager";
export interface WordInsertTabProps {
  isZh: boolean;
}
/** A group container that wraps as a unit. */
const RibbonGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ display: "flex", alignItems: "flex-start", gap: "4px", padding: "0 4px", flexShrink: 0 }}>{children}</div>;
/** Vertical divider between groups. */
const RibbonDivider: React.FC = () => <div style={{ width: "1px", height: "48px", background: "var(--border-color)", margin: "0 2px", flexShrink: 0, alignSelf: "center" }} />;
/**
 * Insert tab of the Word ribbon.
 */
const WordInsertTab: React.FC<WordInsertTabProps> = ({ isZh }) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dropdownItems, setDropdownItems] = useState<RibbonDropdownItem[]>([]);
  const handleOpenDropdown = (id: string, rect: DOMRect, items: RibbonDropdownItem[]) => {
    setOpenDropdown(id);
    setDropdownPos({ x: rect.left, y: rect.bottom + 4 });
    setDropdownItems(items);
  };
  /** Dispatch insert paragraph event. */
  const handleInsertParagraph = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_PARAGRAPH);
  };
  /** Dispatch insert table event. */
  const handleInsertTable = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_TABLE);
  };
  /** Dispatch insert image event. */
  const handleInsertImage = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_IMAGE);
  };
  /** Dispatch insert link event. */
  const handleInsertLink = () => {
    dispatchOfficeWordEvent(OFFICE_WORD_EVENTS.INSERT_LINK);
  };
  return (
    <>
      <RibbonGroup>
        <RibbonMenuButton icon={<FilePlus size={18} />} label={isZh ? "空白页" : "Blank"} onClick={(rect) => handleOpenDropdown("blank", rect, [{ label: isZh ? "插入空白页" : "Insert Blank Page" }, { label: isZh ? "插入分页符" : "Insert Page Break" }])} dropdownOpen={openDropdown === "blank"} />
        <RibbonMenuButton
          icon={<LayoutTemplate size={18} />}
          label={isZh ? "封面" : "Cover"}
          onClick={(rect) => handleOpenDropdown("cover", rect, [{ label: isZh ? "传统型封面" : "Traditional Cover" }, { label: isZh ? "现代型封面" : "Modern Cover" }, { label: isZh ? "简洁型封面" : "Simple Cover" }, { label: isZh ? "商务型封面" : "Business Cover" }])}
          dropdownOpen={openDropdown === "cover"}
        />
        <RibbonMenuButton
          icon={<FilePlus size={18} />}
          label={isZh ? "分页" : "Break"}
          onClick={(rect) =>
            handleOpenDropdown("break", rect, [{ label: isZh ? "分页符" : "Page Break", sublabel: "Ctrl+Enter" }, { label: isZh ? "分栏符" : "Column Break" }, { label: isZh ? "分节符（下一页）" : "Section Break (Next Page)" }, { label: isZh ? "分节符（连续）" : "Section Break (Continuous)" }])
          }
          dropdownOpen={openDropdown === "break"}
        />
        <RibbonMenuButton icon={<Type size={18} />} label={isZh ? "页眉页脚" : "Header"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<FilePlus size={18} />}
          label={isZh ? "页码" : "Page #"}
          onClick={(rect) => handleOpenDropdown("pagenum", rect, [{ label: isZh ? "页面顶端" : "Top of Page" }, { label: isZh ? "页面底端" : "Bottom of Page" }, { label: isZh ? "页边距" : "Page Margins" }, { label: isZh ? "当前位置" : "Current Position" }])}
          dropdownOpen={openDropdown === "pagenum"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Table size={18} />}
          label={isZh ? "表格" : "Table"}
          onClick={(rect) => handleOpenDropdown("table", rect, [{ label: isZh ? "插入表格" : "Insert Table", onClick: handleInsertTable }, { label: isZh ? "绘制表格" : "Draw Table" }, { label: isZh ? "快速表格" : "Quick Table" }])}
          dropdownOpen={openDropdown === "table"}
        />
        <RibbonMenuButton icon={<File size={18} />} label={isZh ? "文档" : "Doc"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<Square size={18} />}
          label={isZh ? "形状" : "Shape"}
          onClick={(rect) =>
            handleOpenDropdown("shape", rect, [
              { label: isZh ? "最近使用的形状" : "Recently Used Shapes" },
              { label: isZh ? "线条" : "Lines" },
              { label: isZh ? "矩形" : "Rectangles" },
              { label: isZh ? "基本形状" : "Basic Shapes" },
              { label: isZh ? "箭头" : "Arrows" },
              { label: isZh ? "流程图" : "Flowchart" },
            ])
          }
          dropdownOpen={openDropdown === "shape"}
        />
        <RibbonMenuButton icon={<Type size={18} />} label={isZh ? "文本框" : "TextBox"} onClick={(rect) => handleOpenDropdown("textbox", rect, [{ label: isZh ? "横排文本框" : "Horizontal Text Box" }, { label: isZh ? "竖排文本框" : "Vertical Text Box" }])} dropdownOpen={openDropdown === "textbox"} />
        <RibbonMenuButton
          icon={<Palette size={18} />}
          label={isZh ? "艺术字" : "Art"}
          onClick={(rect) => handleOpenDropdown("art", rect, [{ label: isZh ? "艺术字样式 1" : "WordArt Style 1" }, { label: isZh ? "艺术字样式 2" : "WordArt Style 2" }, { label: isZh ? "艺术字样式 3" : "WordArt Style 3" }, { label: isZh ? "艺术字样式 4" : "WordArt Style 4" }])}
          dropdownOpen={openDropdown === "art"}
        />
        <RibbonMenuButton
          icon={<Workflow size={18} />}
          label={isZh ? "流程图" : "Flow"}
          onClick={(rect) => handleOpenDropdown("flow", rect, [{ label: isZh ? "流程图：过程" : "Flowchart: Process" }, { label: isZh ? "流程图：决策" : "Flowchart: Decision" }, { label: isZh ? "流程图：开始/结束" : "Flowchart: Start/End" }, { label: isZh ? "流程图：数据" : "Flowchart: Data" }])}
          dropdownOpen={openDropdown === "flow"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Smile size={18} />}
          label={isZh ? "符号" : "Symbol"}
          onClick={(rect) => handleOpenDropdown("symbol", rect, [{ label: isZh ? "特殊符号" : "Special Symbols" }, { label: isZh ? "希腊字母" : "Greek Letters" }, { label: isZh ? "数学符号" : "Math Symbols" }, { label: isZh ? "单位符号" : "Unit Symbols" }])}
          dropdownOpen={openDropdown === "symbol"}
        />
        <RibbonMenuButton
          icon={<ImageIcon size={18} />}
          label={isZh ? "图片" : "Image"}
          onClick={(rect) => handleOpenDropdown("image", rect, [{ label: isZh ? "本地图片" : "Local Image", onClick: handleInsertImage }, { label: isZh ? "在线图片" : "Online Image" }, { label: isZh ? "从剪贴板" : "From Clipboard" }])}
          dropdownOpen={openDropdown === "image"}
        />
        <RibbonMenuButton icon={<Camera size={18} />} label={isZh ? "截屏" : "Capture"} onClick={(rect) => handleOpenDropdown("capture", rect, [{ label: isZh ? "屏幕截图" : "Screen Capture" }, { label: isZh ? "截取窗口" : "Window Capture" }])} dropdownOpen={openDropdown === "capture"} />
        <RibbonMenuButton
          icon={<Shapes size={18} />}
          label={isZh ? "图标" : "Icon"}
          onClick={(rect) => handleOpenDropdown("icon", rect, [{ label: isZh ? "常用图标" : "Common Icons" }, { label: isZh ? "商务图标" : "Business Icons" }, { label: isZh ? "教育图标" : "Education Icons" }])}
          dropdownOpen={openDropdown === "icon"}
        />
        <RibbonMenuButton
          icon={<LayoutTemplate size={18} />}
          label={isZh ? "内容块" : "Block"}
          onClick={(rect) => handleOpenDropdown("block", rect, [{ label: isZh ? "文本内容块" : "Text Block" }, { label: isZh ? "图文内容块" : "Image-Text Block" }, { label: isZh ? "表格内容块" : "Table Block" }])}
          dropdownOpen={openDropdown === "block"}
        />
        <RibbonMenuButton
          icon={<ChartBar size={18} />}
          label={isZh ? "图表" : "Chart"}
          onClick={(rect) => handleOpenDropdown("chart", rect, [{ label: isZh ? "柱状图" : "Bar Chart" }, { label: isZh ? "折线图" : "Line Chart" }, { label: isZh ? "饼图" : "Pie Chart" }, { label: isZh ? "散点图" : "Scatter Chart" }])}
          dropdownOpen={openDropdown === "chart"}
        />
        <RibbonMenuButton icon={<Brain size={18} />} label={isZh ? "思维导图" : "Mind"} onClick={(rect) => handleOpenDropdown("mind", rect, [{ label: isZh ? "插入思维导图" : "Insert Mind Map" }, { label: isZh ? "从模板创建" : "Create from Template" }])} dropdownOpen={openDropdown === "mind"} />
        <RibbonMenuButton
          icon={<Sigma size={18} />}
          label={isZh ? "公式" : "Formula"}
          onClick={(rect) => handleOpenDropdown("formula", rect, [{ label: isZh ? "内置公式" : "Built-in Formula" }, { label: isZh ? "手写公式" : "Handwritten Formula" }, { label: isZh ? "插入新公式" : "Insert New Formula" }])}
          dropdownOpen={openDropdown === "formula"}
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonMenuButton
          icon={<Link size={18} />}
          label={isZh ? "超链接" : "Link"}
          onClick={(rect) => handleOpenDropdown("link", rect, [{ label: isZh ? "链接到文件" : "Link to File", onClick: handleInsertLink }, { label: isZh ? "链接到网址" : "Link to URL" }, { label: isZh ? "本文档位置" : "Place in This Document" }])}
          dropdownOpen={openDropdown === "link"}
        />
        <RibbonMenuButton
          icon={<MessageSquare size={18} />}
          label={isZh ? "批注" : "Comment"}
          onClick={(rect) => handleOpenDropdown("comment", rect, [{ label: isZh ? "新建批注" : "New Comment" }, { label: isZh ? "删除批注" : "Delete Comment" }, { label: isZh ? "上一条批注" : "Previous Comment" }, { label: isZh ? "下一条批注" : "Next Comment" }])}
          dropdownOpen={openDropdown === "comment"}
        />
        <RibbonMenuButton icon={<Paperclip size={18} />} label={isZh ? "附件" : "Attach"} onClick={(rect) => handleOpenDropdown("attach", rect, [{ label: isZh ? "嵌入文件" : "Embed File" }, { label: isZh ? "链接文件" : "Link File" }])} dropdownOpen={openDropdown === "attach"} />
        <RibbonMenuButton icon={<Bookmark size={18} />} label={isZh ? "书签" : "Bookmark"} onClick={() => {}} />
        <RibbonMenuButton
          icon={<Package size={18} />}
          label={isZh ? "文档部件" : "Part"}
          onClick={(rect) => handleOpenDropdown("part", rect, [{ label: isZh ? "构建块" : "Building Blocks" }, { label: isZh ? "自动图文集" : "AutoText" }, { label: isZh ? "文档属性" : "Document Properties" }])}
          dropdownOpen={openDropdown === "part"}
        />
        <RibbonMenuButton
          icon={<TextQuote size={18} />}
          label={isZh ? "首字下沉" : "Drop"}
          onClick={(rect) => handleOpenDropdown("drop", rect, [{ label: isZh ? "下沉" : "Dropped" }, { label: isZh ? "悬挂下沉" : "In Margin" }, { label: isZh ? "无" : "None" }])}
          dropdownOpen={openDropdown === "drop"}
        />
      </RibbonGroup>
      <RibbonDropdown open={openDropdown !== null} x={dropdownPos.x} y={dropdownPos.y} items={dropdownItems} onClose={() => setOpenDropdown(null)} />
    </>
  );
};
export default WordInsertTab;

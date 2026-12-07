import React, { useEffect, useRef, useState } from "react";
import { FilePlus, LayoutTemplate, Type, Table, File, Square, Palette, Workflow, Smile, Image as ImageIcon, Camera, Shapes, ChartBar, Brain, Sigma, Link, MessageSquare, Paperclip, Bookmark, Package, TextQuote, ChevronDown } from "lucide-react";
import { insertTable, insertImage, insertLink, insertParagraph } from "../../OfficeWordFileState";
export interface WordInsertTabProps {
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
 * Insert tab of the Word ribbon.
 */
const WordInsertTab: React.FC<WordInsertTabProps> = ({ isZh }) => {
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
        <RibbonButton icon={<FilePlus size={18} />} label={isZh ? "空白页" : "Blank"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "插入空白页" : "Insert Blank Page" }, { label: isZh ? "插入分页符" : "Insert Page Break" }])} showDropdown />
        <RibbonButton
          icon={<LayoutTemplate size={18} />}
          label={isZh ? "封面" : "Cover"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "传统型封面" : "Traditional Cover" }, { label: isZh ? "现代型封面" : "Modern Cover" }, { label: isZh ? "简洁型封面" : "Simple Cover" }, { label: isZh ? "商务型封面" : "Business Cover" }])}
          showDropdown
        />
        <RibbonButton
          icon={<FilePlus size={18} />}
          label={isZh ? "分页" : "Break"}
          onDropdown={(e) =>
            openDropdown(e, [{ label: isZh ? "分页符" : "Page Break", sublabel: isZh ? "Ctrl+Enter" : "Ctrl+Enter" }, { label: isZh ? "分栏符" : "Column Break" }, { label: isZh ? "分节符（下一页）" : "Section Break (Next Page)" }, { label: isZh ? "分节符（连续）" : "Section Break (Continuous)" }])
          }
          showDropdown
        />
        <RibbonButton icon={<Type size={18} />} label={isZh ? "页眉页脚" : "Header"} />
        <RibbonButton
          icon={<FilePlus size={18} />}
          label={isZh ? "页码" : "Page #"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "页面顶端" : "Top of Page" }, { label: isZh ? "页面底端" : "Bottom of Page" }, { label: isZh ? "页边距" : "Page Margins" }, { label: isZh ? "当前位置" : "Current Position" }])}
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Table size={18} />}
          label={isZh ? "表格" : "Table"}
          onClick={() => insertTable()}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "插入表格" : "Insert Table" }, { label: isZh ? "绘制表格" : "Draw Table" }, { label: isZh ? "快速表格" : "Quick Table" }])}
          showDropdown
        />
        <RibbonButton icon={<File size={18} />} label={isZh ? "文档" : "Doc"} />
        <RibbonButton
          icon={<Square size={18} />}
          label={isZh ? "形状" : "Shape"}
          onDropdown={(e) =>
            openDropdown(e, [{ label: isZh ? "最近使用的形状" : "Recently Used Shapes" }, { label: isZh ? "线条" : "Lines" }, { label: isZh ? "矩形" : "Rectangles" }, { label: isZh ? "基本形状" : "Basic Shapes" }, { label: isZh ? "箭头" : "Arrows" }, { label: isZh ? "流程图" : "Flowchart" }])
          }
          showDropdown
        />
        <RibbonButton icon={<Type size={18} />} label={isZh ? "文本框" : "TextBox"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "横排文本框" : "Horizontal Text Box" }, { label: isZh ? "竖排文本框" : "Vertical Text Box" }])} showDropdown />
        <RibbonButton
          icon={<Palette size={18} />}
          label={isZh ? "艺术字" : "Art"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "艺术字样式 1" : "WordArt Style 1" }, { label: isZh ? "艺术字样式 2" : "WordArt Style 2" }, { label: isZh ? "艺术字样式 3" : "WordArt Style 3" }, { label: isZh ? "艺术字样式 4" : "WordArt Style 4" }])}
          showDropdown
        />
        <RibbonButton
          icon={<Workflow size={18} />}
          label={isZh ? "流程图" : "Flow"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "流程图：过程" : "Flowchart: Process" }, { label: isZh ? "流程图：决策" : "Flowchart: Decision" }, { label: isZh ? "流程图：开始/结束" : "Flowchart: Start/End" }, { label: isZh ? "流程图：数据" : "Flowchart: Data" }])}
          showDropdown
        />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Smile size={18} />}
          label={isZh ? "符号" : "Symbol"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "特殊符号" : "Special Symbols" }, { label: isZh ? "希腊字母" : "Greek Letters" }, { label: isZh ? "数学符号" : "Math Symbols" }, { label: isZh ? "单位符号" : "Unit Symbols" }])}
          showDropdown
        />
        <RibbonButton
          icon={<ImageIcon size={18} />}
          label={isZh ? "图片" : "Image"}
          onClick={insertImage}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "本地图片" : "Local Image" }, { label: isZh ? "在线图片" : "Online Image" }, { label: isZh ? "从剪贴板" : "From Clipboard" }])}
          showDropdown
        />
        <RibbonButton icon={<Camera size={18} />} label={isZh ? "截屏" : "Capture"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "屏幕截图" : "Screen Capture" }, { label: isZh ? "截取窗口" : "Window Capture" }])} showDropdown />
        <RibbonButton icon={<Shapes size={18} />} label={isZh ? "图标" : "Icon"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "常用图标" : "Common Icons" }, { label: isZh ? "商务图标" : "Business Icons" }, { label: isZh ? "教育图标" : "Education Icons" }])} showDropdown />
        <RibbonButton icon={<LayoutTemplate size={18} />} label={isZh ? "内容块" : "Block"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "文本内容块" : "Text Block" }, { label: isZh ? "图文内容块" : "Image-Text Block" }, { label: isZh ? "表格内容块" : "Table Block" }])} showDropdown />
        <RibbonButton
          icon={<ChartBar size={18} />}
          label={isZh ? "图表" : "Chart"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "柱状图" : "Bar Chart" }, { label: isZh ? "折线图" : "Line Chart" }, { label: isZh ? "饼图" : "Pie Chart" }, { label: isZh ? "散点图" : "Scatter Chart" }])}
          showDropdown
        />
        <RibbonButton icon={<Brain size={18} />} label={isZh ? "思维导图" : "Mind"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "插入思维导图" : "Insert Mind Map" }, { label: isZh ? "从模板创建" : "Create from Template" }])} showDropdown />
        <RibbonButton icon={<Sigma size={18} />} label={isZh ? "公式" : "Formula"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "内置公式" : "Built-in Formula" }, { label: isZh ? "手写公式" : "Handwritten Formula" }, { label: isZh ? "插入新公式" : "Insert New Formula" }])} showDropdown />
      </RibbonGroup>
      <RibbonDivider />
      <RibbonGroup>
        <RibbonButton
          icon={<Link size={18} />}
          label={isZh ? "超链接" : "Link"}
          onClick={insertLink}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "链接到文件" : "Link to File" }, { label: isZh ? "链接到网址" : "Link to URL" }, { label: isZh ? "本文档位置" : "Place in This Document" }])}
          showDropdown
        />
        <RibbonButton
          icon={<MessageSquare size={18} />}
          label={isZh ? "批注" : "Comment"}
          onDropdown={(e) => openDropdown(e, [{ label: isZh ? "新建批注" : "New Comment" }, { label: isZh ? "删除批注" : "Delete Comment" }, { label: isZh ? "上一条批注" : "Previous Comment" }, { label: isZh ? "下一条批注" : "Next Comment" }])}
          showDropdown
        />
        <RibbonButton icon={<Paperclip size={18} />} label={isZh ? "附件" : "Attach"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "嵌入文件" : "Embed File" }, { label: isZh ? "链接文件" : "Link File" }])} showDropdown />
        <RibbonButton icon={<Bookmark size={18} />} label={isZh ? "书签" : "Bookmark"} />
        <RibbonButton icon={<Package size={18} />} label={isZh ? "文档部件" : "Part"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "构建块" : "Building Blocks" }, { label: isZh ? "自动图文集" : "AutoText" }, { label: isZh ? "文档属性" : "Document Properties" }])} showDropdown />
        <RibbonButton icon={<TextQuote size={18} />} label={isZh ? "首字下沉" : "Drop"} onDropdown={(e) => openDropdown(e, [{ label: isZh ? "下沉" : "Dropped" }, { label: isZh ? "悬挂下沉" : "In Margin" }, { label: isZh ? "无" : "None" }])} showDropdown />
      </RibbonGroup>
      <DropdownMenu state={dropdown} onClose={closeDropdown} />
    </>
  );
};
export default WordInsertTab;

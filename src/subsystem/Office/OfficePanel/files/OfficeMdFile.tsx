import React from "react";
import { FileText, Bold, Italic, List, ListOrdered, Link, Image as ImageIcon, Code, Quote, Heading1, Heading2, Heading3, Save, Eye, Edit3 } from "lucide-react";
export interface OfficeMdFileProps {
  /** File name shown in the title bar. */
  fileName?: string;
  /** i18n translator */
  t?: (key: string, params?: Record<string, string | number>) => string;
  /** Language code */
  language?: "zh" | "en";
  /** Optional external className / style. */
  className?: string;
  style?: React.CSSProperties;
}
/** A single toolbar button. */
const MdButton: React.FC<{ icon: React.ReactNode; label?: string; active?: boolean; onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    type="button"
    title={label}
    onClick={onClick}
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "4px",
      height: "26px",
      padding: "0 8px",
      borderRadius: "4px",
      border: "1px solid transparent",
      background: active ? "var(--hover-bg)" : "transparent",
      color: "var(--text-primary)",
      cursor: "pointer",
      fontSize: "11px",
    }}
    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
    onMouseLeave={(e) => {
      if (!active) e.currentTarget.style.background = "transparent";
    }}
  >
    {icon}
    {label && <span>{label}</span>}
  </button>
);
/**
 * Markdown editor UI (toolbar + split preview placeholder).
 */
const OfficeMdFile: React.FC<OfficeMdFileProps> = ({ fileName = "Document.md", t = (key: string) => key, language = "en", className, style }) => {
  const isZh = language === "zh" || t("i18n") === "zh";
  const [mode, setMode] = React.useState<"edit" | "preview" | "split">("split");
  const [content, setContent] = React.useState(
    isZh
      ? "# Markdown 文档\n\n在这里开始编写 Markdown 内容……\n\n- 支持 **加粗**、*斜体*、`代码`\n- 支持列表、引用、链接、图片\n- 支持标题、代码块等"
      : "# Markdown Document\n\nStart writing Markdown here……\n\n- Supports **bold**, *italic*, `code`\n- Supports lists, quotes, links, images\n- Supports headings, code blocks, etc.",
  );
  return (
    <div className={className} style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "var(--bg-primary)", overflow: "hidden", ...style }}>
      <div
        style={{
          height: "28px",
          minHeight: "28px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "0 10px",
          background: "var(--bg-secondary)",
          borderBottom: "1px solid var(--border-color)",
          fontSize: "11px",
          color: "var(--text-secondary)",
          flexShrink: 0,
        }}
      >
        <FileText size={12} style={{ color: "#6366f1" }} />
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fileName}</span>
        <span style={{ marginLeft: "auto", fontSize: "10px", color: "var(--text-tertiary)" }}>{isZh ? "已保存" : "Saved"}</span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2px",
          padding: "4px 8px",
          background: "var(--bg-secondary)",
          borderBottom: "1px solid var(--border-color)",
          flexShrink: 0,
          minHeight: "34px",
          flexWrap: "wrap",
        }}
      >
        <MdButton icon={<Heading1 size={14} />} />
        <MdButton icon={<Heading2 size={14} />} />
        <MdButton icon={<Heading3 size={14} />} />
        <MdButton icon={<Bold size={14} />} />
        <MdButton icon={<Italic size={14} />} />
        <MdButton icon={<Code size={14} />} />
        <MdButton icon={<Quote size={14} />} />
        <MdButton icon={<List size={14} />} />
        <MdButton icon={<ListOrdered size={14} />} />
        <MdButton icon={<Link size={14} />} />
        <MdButton icon={<ImageIcon size={14} />} />
        <div style={{ width: "1px", height: "20px", background: "var(--border-color)", margin: "0 4px" }} />
        <MdButton icon={<Edit3 size={14} />} label={isZh ? "编辑" : "Edit"} active={mode === "edit"} onClick={() => setMode("edit")} />
        <MdButton icon={<Eye size={14} />} label={isZh ? "预览" : "Preview"} active={mode === "preview"} onClick={() => setMode("preview")} />
        <MdButton icon={<Save size={14} />} label={isZh ? "保存" : "Save"} />
      </div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "row", overflow: "hidden" }}>
        {(mode === "edit" || mode === "split") && (
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", borderRight: mode === "split" ? "1px solid var(--border-color)" : "none" }}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              style={{
                flex: 1,
                minHeight: 0,
                background: "var(--bg-primary)",
                border: "none",
                outline: "none",
                padding: "16px",
                fontSize: "13px",
                fontFamily: "'SF Mono', 'Fira Code', monospace",
                color: "var(--text-primary)",
                resize: "none",
                lineHeight: 1.7,
                boxSizing: "border-box",
              }}
            />
          </div>
        )}
        {(mode === "preview" || mode === "split") && (
          <div style={{ flex: 1, minWidth: 0, overflowY: "auto", background: "var(--bg-primary)", padding: "16px" }}>
            <div
              style={{
                fontSize: "13px",
                color: "var(--text-primary)",
                lineHeight: 1.8,
                fontFamily: "inherit",
              }}
            >
              <h1 style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 12px 0" }}>{isZh ? "Markdown 文档" : "Markdown Document"}</h1>
              <p style={{ margin: "0 0 8px 0" }}>{isZh ? "预览区域即将接入 Markdown 渲染引擎。" : "Preview area will integrate a Markdown rendering engine."}</p>
              <ul style={{ margin: "0", paddingLeft: "20px" }}>
                <li>{isZh ? "支持加粗、斜体、代码" : "Supports bold, italic, code"}</li>
                <li>{isZh ? "支持列表、引用、链接" : "Supports lists, quotes, links"}</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default OfficeMdFile;

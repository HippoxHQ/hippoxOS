import React from "react";
import { FileText, Save, Play, Sigma, FunctionSquare, Bold, Italic, Underline, List, Link, Image as ImageIcon, Code, Divide, Radical } from "lucide-react";
export interface OfficeTexFileProps {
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
const TexButton: React.FC<{ icon: React.ReactNode; label?: string; active?: boolean }> = ({ icon, label, active }) => (
  <button
    type="button"
    title={label}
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
 * LaTeX editor UI (toolbar + code editor placeholder).
 */
const OfficeTexFile: React.FC<OfficeTexFileProps> = ({ fileName = "Document.tex", t = (key: string) => key, language = "en", className, style }) => {
  const isZh = language === "zh" || t("i18n") === "zh";
  const [content, setContent] = React.useState(
    isZh
      ? "\\documentclass{article}\n\\usepackage{amsmath}\n\\usepackage{amssymb}\n\n\\title{LaTeX 文档}\n\\author{}\n\\date{\\today}\n\n\\begin{document}\n\n\\maketitle\n\n\\section{引言}\n在这里开始编写 LaTeX 内容……\n\n\\end{document}"
      : "\\documentclass{article}\n\\usepackage{amsmath}\n\\usepackage{amssymb}\n\n\\title{LaTeX Document}\n\\author{}\n\\date{\\today}\n\n\\begin{document}\n\n\\maketitle\n\n\\section{Introduction}\nStart writing LaTeX content here……\n\n\\end{document}",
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
        <FileText size={12} style={{ color: "#8b5cf6" }} />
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
        <TexButton icon={<Sigma size={14} />} label={isZh ? "数学" : "Math"} />
        <TexButton icon={<FunctionSquare size={14} />} label={isZh ? "函数" : "Func"} />
        <TexButton icon={<Divide size={14} />} label={isZh ? "分数" : "Frac"} />
        <TexButton icon={<Radical size={14} />} label={isZh ? "根号" : "Sqrt"} />
        <div style={{ width: "1px", height: "20px", background: "var(--border-color)", margin: "0 4px" }} />
        <TexButton icon={<Bold size={14} />} />
        <TexButton icon={<Italic size={14} />} />
        <TexButton icon={<Underline size={14} />} />
        <TexButton icon={<List size={14} />} />
        <TexButton icon={<Link size={14} />} />
        <TexButton icon={<ImageIcon size={14} />} />
        <TexButton icon={<Code size={14} />} />
        <div style={{ width: "1px", height: "20px", background: "var(--border-color)", margin: "0 4px" }} />
        <TexButton icon={<Save size={14} />} label={isZh ? "保存" : "Save"} />
        <TexButton icon={<Play size={14} />} label={isZh ? "编译" : "Compile"} />
      </div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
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
            fontFamily: "'SF Mono', 'Fira Code', 'Courier New', monospace",
            color: "var(--text-primary)",
            resize: "none",
            lineHeight: 1.7,
            boxSizing: "border-box",
            tabSize: 2,
          }}
          spellCheck={false}
        />
      </div>
      <div
        style={{
          height: "24px",
          minHeight: "24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 12px",
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border-color)",
          fontSize: "10px",
          color: "var(--text-tertiary)",
          flexShrink: 0,
        }}
      >
        <span>{isZh ? "LaTeX 源码" : "LaTeX Source"}</span>
        <span>{isZh ? "编译预览即将上线" : "Compile preview coming soon"}</span>
      </div>
    </div>
  );
};
export default OfficeTexFile;

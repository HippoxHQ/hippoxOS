import React, { useCallback, useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { officeEditorStateManager } from "../../../global";
import { WordEditor } from "./WordEditor";
import { WordRuler } from "./WordRuler";
import { WordToolbar } from "./WordToolbar";
export interface OfficeWordFileProps {
  /** File name shown in the title bar. */
  fileName?: string;
  /** i18n translator */
  t?: (key: string, params?: Record<string, string | number>) => string;
  /** Language code */
  language?: "zh" | "en";
  /** Current session id passed from parent. */
  sessionId?: string;
  /** Optional external className / style. */
  className?: string;
  style?: React.CSSProperties;
}
/** Ribbon tab ids for the Word toolbar. */
type WordTab = "home" | "insert" | "layout" | "review" | "view";
/**
 * Word-like document editor panel (WPS style).
 */
const OfficeWordFile: React.FC<OfficeWordFileProps> = ({ fileName = "Document.docx", t = (key: string) => key, language = "en", sessionId: propSessionId, className, style }) => {
  const isZh = language === "zh" || t("i18n") === "zh";
  const [activeTab, setActiveTab] = useState<WordTab>("home");
  const [dirty, setDirty] = useState(false);
  const [stats, setStats] = useState({ page: 1, totalPages: 1, wordCount: 0, charCount: 0 });
  const sessionId = propSessionId || "";
  const taskId = officeEditorStateManager.getCurrentTaskId() || "";
  const fileId = officeEditorStateManager.getCurrentFileId() || "";
  const tabs: { id: WordTab; label: string }[] = [
    { id: "home", label: isZh ? "开始" : "Home" },
    { id: "insert", label: isZh ? "插入" : "Insert" },
    { id: "layout", label: isZh ? "页面布局" : "Layout" },
    { id: "review", label: isZh ? "审阅" : "Review" },
    { id: "view", label: isZh ? "视图" : "View" },
  ];
  /** Handle stats update from editor. */
  const handleStatsChange = useCallback((s: { page: number; totalPages: number; wordCount: number; charCount: number }) => {
    setStats(s);
  }, []);
  return (
    <div className={className} style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "var(--bg-primary)", overflow: "hidden", ...style }}>
      {/* Title bar */}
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
        <FileText size={12} style={{ color: "var(--accent-color)" }} />
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fileName}</span>
        <span style={{ marginLeft: "auto", fontSize: "10px", color: dirty ? "var(--accent-color)" : "var(--text-tertiary)" }}>{dirty ? (isZh ? "未保存" : "Unsaved") : isZh ? "已保存" : "Saved"}</span>
      </div>
      {/* Ribbon tabs */}
      <div style={{ display: "flex", alignItems: "center", height: "28px", minHeight: "28px", background: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)", padding: "0 6px", gap: "2px", flexShrink: 0 }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              height: "24px",
              padding: "0 10px",
              fontSize: "11px",
              borderRadius: "3px",
              border: "none",
              background: activeTab === tab.id ? "var(--hover-bg)" : "transparent",
              color: activeTab === tab.id ? "var(--accent-color)" : "var(--text-secondary)",
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? 600 : 400,
            }}
            onMouseEnter={(e) => {
              if (activeTab !== tab.id) e.currentTarget.style.background = "var(--hover-bg)";
            }}
            onMouseLeave={(e) => {
              if (activeTab !== tab.id) e.currentTarget.style.background = "transparent";
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Toolbar */}
      <WordToolbar isZh={isZh} />
      {/* Ruler */}
      <WordRuler pageWidth={620} marginLeft={72} marginRight={72} />
      {/* Editor */}
      <WordEditor sessionId={sessionId} taskId={taskId} fileId={fileId} isZh={isZh} onDirtyChange={setDirty} onStatsChange={handleStatsChange} />
      {/* Status bar */}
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
        <span>
          {isZh ? "第" : "Page"} {stats.page} {isZh ? "页" : ""} / {stats.totalPages} {isZh ? "页" : "pages"}
        </span>
        <span>
          {isZh ? "字数" : "Words"}: {stats.wordCount} | {isZh ? "字符" : "Chars"}: {stats.charCount}
        </span>
        <span>{isZh ? "中文(中国)" : "Chinese (China)"}</span>
      </div>
    </div>
  );
};
export default OfficeWordFile;

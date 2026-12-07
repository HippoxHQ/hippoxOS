import React, { useCallback, useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { officeEditorStateManager } from "../../../global";
import { WordEditor } from "./WordEditor";
import { WordRuler } from "./WordRuler";
import { WordToolbar } from "./WordToolbar";
import { WordStatusBar } from "./WordStatusBar";
import { useWordShortcuts } from "./hooks/useWordShortcuts";
import { OFFICE_WORD_EVENTS } from "../../../OfficeWindowEventManager";
/**
 * Props for the OfficeWordFile component.
 */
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
 * Word-like document editor panel.
 */
const OfficeWordFile: React.FC<OfficeWordFileProps> = ({ fileName = "Document.docx", t = (key: string) => key, language = "en", sessionId: propSessionId, className, style }) => {
  const isZh = language === "zh" || t("i18n") === "zh";
  const [activeTab, setActiveTab] = useState<WordTab>("home");
  const [dirty, setDirty] = useState(false);
  const [stats, setStats] = useState({ page: 1, totalPages: 1, wordCount: 0, charCount: 0 });
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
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
  /** Handle zoom change. */
  const handleZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
  }, []);
  /** Toggle fullscreen for content area only. */
  const handleToggleFullscreen = useCallback(() => {
    setIsFullscreen((v) => !v);
  }, []);
  /** Setup shortcuts. */
  useWordShortcuts({
    containerRef,
    zoom,
  });
  /** Listen to editor events. */
  useEffect(() => {
    const handleDirtyChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.dirty === "boolean") {
        setDirty(detail.dirty);
      }
    };
    const handleStats = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setStats(detail);
      }
    };
    const handleZoom = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && typeof detail.zoom === "number") {
        setZoom(detail.zoom);
      }
    };
    const handleToggleFullscreenEvent = () => {
      setIsFullscreen((v) => !v);
    };
    window.addEventListener(OFFICE_WORD_EVENTS.DIRTY_CHANGE, handleDirtyChange);
    window.addEventListener(OFFICE_WORD_EVENTS.STATS_CHANGE, handleStats);
    window.addEventListener(OFFICE_WORD_EVENTS.ZOOM_CHANGE, handleZoom);
    window.addEventListener(OFFICE_WORD_EVENTS.TOGGLE_FULLSCREEN, handleToggleFullscreenEvent);
    return () => {
      window.removeEventListener(OFFICE_WORD_EVENTS.DIRTY_CHANGE, handleDirtyChange);
      window.removeEventListener(OFFICE_WORD_EVENTS.STATS_CHANGE, handleStats);
      window.removeEventListener(OFFICE_WORD_EVENTS.ZOOM_CHANGE, handleZoom);
      window.removeEventListener(OFFICE_WORD_EVENTS.TOGGLE_FULLSCREEN, handleToggleFullscreenEvent);
    };
  }, []);
  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-primary)",
        overflow: "hidden",
        ...style,
      }}
    >
      {!isFullscreen && (
        <>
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
        </>
      )}
      {/* Editor */}
      <WordEditor sessionId={sessionId} taskId={taskId} fileId={fileId} isZh={isZh} />
      {/* Status bar */}
      <WordStatusBar isZh={isZh} />
    </div>
  );
};
export default OfficeWordFile;

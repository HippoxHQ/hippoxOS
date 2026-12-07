import React from "react";
import { Clock, FolderOpen, ChevronRight, ChevronDown, Check, FileText, MoreVertical } from "lucide-react";
import { OfficeTask } from "../../../../../command/Office/types";
export interface OfficeTaskItemProps {
  /** The task to render. */
  task: OfficeTask;
  /** Whether this task is currently active. */
  isActive: boolean;
  /** Whether this task is expanded to show files. */
  isExpanded: boolean;
  /** Whether batch selection mode is on. */
  isBatchMode: boolean;
  /** Whether this task is selected in batch mode. */
  isSelected: boolean;
  /** Currently selected file id (for highlight). */
  activeFileId: string | null;
  /** Called when the task row is clicked. */
  onSelect: (task: OfficeTask) => void;
  /** Called when the expand/collapse toggle is clicked. */
  onToggleExpand: (taskId: string, e: React.MouseEvent) => void;
  /** Called when the three-dot menu button is clicked. */
  onOpenMenu: (e: React.MouseEvent, taskId: string) => void;
  /** Called when a file's three-dot menu button is clicked. */
  onOpenFileMenu: (e: React.MouseEvent, taskId: string, fileId: string) => void;
  /** Called when a file row is clicked. */
  onSelectFile: (fileId: string) => void;
}
/** Format an RFC3339 timestamp into yyyy-MM-dd HH:mm:ss. */
function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    const yyyy = d.getFullYear();
    const MM = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const HH = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`;
  } catch {
    return iso;
  }
}
/**
 * A single task row in the conversation overview list.
 */
const OfficeTaskItem: React.FC<OfficeTaskItemProps> = ({ task, isActive, isExpanded, isBatchMode, isSelected, activeFileId, onSelect, onToggleExpand, onOpenMenu, onOpenFileMenu, onSelectFile }) => {
  return (
    <div
      style={{
        borderBottom: "1px solid var(--border-color)",
        position: "relative",
      }}
    >
      {/* Active indicator bar - spans full height including expanded area */}
      {isActive && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "3px",
            background: "var(--accent-color)",
            zIndex: 1,
          }}
        />
      )}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(task)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onSelect(task);
        }}
        onContextMenu={(e) => onOpenMenu(e, task.id)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          width: "100%",
          padding: "8px 10px 8px 13px",
          background: "transparent",
          border: "none",
          color: isActive ? "var(--accent-color)" : "var(--text-primary)",
          cursor: "pointer",
          textAlign: "left",
        }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = "var(--hover-bg)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
        }}
      >
        {isBatchMode && (
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "5px",
              border: isSelected ? "none" : "2px solid var(--border-color)",
              background: isSelected ? "var(--accent-color)" : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.15s ease",
            }}
          >
            {isSelected && <Check size={10} color="white" strokeWidth={3} />}
          </div>
        )}
        <button
          type="button"
          onClick={(e) => onToggleExpand(task.id, e)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "20px",
            height: "20px",
            border: "none",
            borderRadius: "5px",
            background: "transparent",
            color: "var(--text-tertiary)",
            cursor: "pointer",
            padding: "0",
            flexShrink: 0,
            transition: "background 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-tertiary)";
          }}
        >
          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: isActive ? 600 : 500,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              color: isActive ? "var(--accent-color)" : "var(--text-primary)",
              lineHeight: 1.3,
            }}
          >
            {task.title}
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "11px",
              color: "var(--text-tertiary)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", flexShrink: 0 }}>
              <Clock size={11} />
              {formatTime(task.updatedAt)}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", flexShrink: 0 }}>
              <FolderOpen size={11} />
              {task.fileStack.length}
            </span>
          </span>
        </span>
        <button
          type="button"
          onClick={(e) => onOpenMenu(e, task.id)}
          title="More"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px",
            height: "24px",
            border: "none",
            borderRadius: "5px",
            background: "transparent",
            color: "var(--text-tertiary)",
            cursor: "pointer",
            flexShrink: 0,
            padding: "0",
            opacity: 0,
            transition: "opacity 0.15s ease, background 0.15s ease, color 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-tertiary)";
          }}
        >
          <MoreVertical size={14} />
        </button>
      </div>
      <style>{`
        div[role="button"]:hover button[title="More"] {
          opacity: 1 !important;
        }
      `}</style>
      {isExpanded && (
        <div
          style={{
            margin: "2px 10px 6px 10px",
            borderRadius: "5px",
            background: "var(--bg-tertiary)",
            overflow: "hidden",
          }}
        >
          {task.fileStack.length === 0 ? (
            <span style={{ fontSize: "12px", color: "var(--text-tertiary)", padding: "6px 10px", display: "block" }}>No files</span>
          ) : (
            task.fileStack.map((fileId) => {
              const isFileActive = fileId === activeFileId;
              return (
                <div
                  key={fileId}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectFile(fileId)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") onSelectFile(fileId);
                  }}
                  onContextMenu={(e) => onOpenFileMenu(e, task.id, fileId)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    padding: "4px 10px",
                    background: "transparent",
                    cursor: "pointer",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--hover-bg)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <FileText size={12} style={{ color: isFileActive ? "var(--accent-color)" : "var(--text-tertiary)", flexShrink: 0 }} />
                  <span
                    style={{
                      flex: 1,
                      minWidth: 0,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      color: isFileActive ? "var(--accent-color)" : "var(--text-secondary)",
                    }}
                  >
                    {fileId}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => onOpenFileMenu(e, task.id, fileId)}
                    title="File options"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "20px",
                      height: "20px",
                      border: "none",
                      borderRadius: "5px",
                      background: "transparent",
                      color: "var(--text-tertiary)",
                      cursor: "pointer",
                      flexShrink: 0,
                      padding: "0",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--hover-bg)";
                      e.currentTarget.style.color = "var(--text-primary)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "var(--text-tertiary)";
                    }}
                  >
                    <MoreVertical size={12} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
export default OfficeTaskItem;

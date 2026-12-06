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
        background: isActive ? "var(--hover-bg)" : "transparent",
        transition: "background 0.15s ease",
      }}
    >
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
          gap: "8px",
          width: "100%",
          padding: "10px 12px",
          background: "transparent",
          border: "none",
          borderLeft: isActive ? "3px solid var(--accent-color)" : "3px solid transparent",
          color: "var(--text-primary)",
          cursor: "pointer",
          textAlign: "left",
        }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.parentElement!.style.background = "var(--hover-bg)";
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.parentElement!.style.background = "transparent";
        }}
      >
        {isBatchMode && (
          <div
            style={{
              width: "18px",
              height: "18px",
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
            {isSelected && <Check size={12} color="white" strokeWidth={3} />}
          </div>
        )}
        <button
          type="button"
          onClick={(e) => onToggleExpand(task.id, e)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "24px",
            height: "24px",
            border: "none",
            borderRadius: "4px",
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
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "3px" }}>
          <span
            style={{
              fontSize: "14px",
              fontWeight: isActive ? 600 : 500,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              color: isActive ? "var(--accent-color)" : "var(--text-primary)",
              lineHeight: 1.4,
            }}
          >
            {task.title}
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              color: "var(--text-tertiary)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
              <Clock size={12} />
              {formatTime(task.updatedAt)}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
              <FolderOpen size={12} />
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
            width: "26px",
            height: "26px",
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
          <MoreVertical size={16} />
        </button>
      </div>
      <style>{`
        div[role="button"]:hover button[title="More"] {
          opacity: 1 !important;
        }
      `}</style>
      {isExpanded && (
        <div style={{ padding: "4px 0 8px 40px", display: "flex", flexDirection: "column", gap: "3px" }}>
          {task.fileStack.length === 0 ? (
            <span style={{ fontSize: "13px", color: "var(--text-tertiary)", padding: "3px 0" }}>No files</span>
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
                    gap: "7px",
                    fontSize: "13px",
                    color: isFileActive ? "var(--accent-color)" : "var(--text-secondary)",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    background: isFileActive ? "var(--hover-bg)" : "transparent",
                    cursor: "pointer",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!isFileActive) e.currentTarget.style.background = "var(--hover-bg)";
                  }}
                  onMouseLeave={(e) => {
                    if (!isFileActive) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <FileText size={14} style={{ color: isFileActive ? "var(--accent-color)" : "var(--text-tertiary)", flexShrink: 0 }} />
                  <span style={{ flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fileId}</span>
                  <button
                    type="button"
                    onClick={(e) => onOpenFileMenu(e, task.id, fileId)}
                    title="File options"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "22px",
                      height: "22px",
                      border: "none",
                      borderRadius: "4px",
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
                    <MoreVertical size={14} />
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

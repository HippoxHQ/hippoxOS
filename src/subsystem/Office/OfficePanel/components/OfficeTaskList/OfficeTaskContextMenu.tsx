import React, { useCallback, useEffect, useState } from "react";
import { FileText, FileSpreadsheet, FileImage, Presentation, Trash2, Upload, ChevronRight } from "lucide-react";
import { open } from "@tauri-apps/plugin-dialog";
import { officeFileCommands } from "../../../../../command/Office/File";
import { OfficeFileKind } from "../../../../../command/Office/types";
import { showDialog, DialogType } from "../../../../../components/Dialog";
import { showToast, ToastType } from "../../../../../components/Toast";
import { dispatchOfficeRefreshTaskList } from "../../../OfficeWindowEventManager";
export interface OfficeTaskContextMenuProps {
  /** Current session id. */
  sessionId: string;
  /** The task this menu belongs to. */
  taskId: string;
  /** Fixed X position of the menu. */
  x: number;
  /** Fixed Y position of the menu. */
  y: number;
  /** Whether the UI language is Chinese. */
  isZh: boolean;
  /** Called when the menu should close. */
  onClose: () => void;
  /** Called after a mutating action to refresh the task list. */
  onRefresh: () => void;
}
/** Icon for a file kind. */
function FileKindIcon({ kind }: { kind: OfficeFileKind }) {
  switch (kind) {
    case "word":
      return <FileText size={12} />;
    case "excel":
      return <FileSpreadsheet size={12} />;
    case "ppt":
      return <Presentation size={12} />;
    case "pdf":
      return <FileImage size={12} />;
    default:
      return <FileText size={12} />;
  }
}
/**
 * Context menu for a single task row: create empty file, import file, delete task.
 */
const OfficeTaskContextMenu: React.FC<OfficeTaskContextMenuProps> = ({ sessionId, taskId, x, y, isZh, onClose, onRefresh }) => {
  const [cascadeOpen, setCascadeOpen] = useState(false);
  /** Close the menu on outside click or resize. */
  useEffect(() => {
    const close = () => onClose();
    window.addEventListener("mousedown", close);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("resize", close);
    };
  }, [onClose]);
  const handleCreateEmptyFile = useCallback(
    async (kind: OfficeFileKind) => {
      onClose();
      const extMap: Record<OfficeFileKind, string> = {
        word: "docx",
        pdf: "pdf",
        ppt: "pptx",
        excel: "xlsx",
        md: "md",
        tex: "tex",
      };
      const nameMap: Record<OfficeFileKind, string> = {
        word: isZh ? "未命名文档" : "Untitled",
        pdf: isZh ? "未命名PDF" : "Untitled",
        ppt: isZh ? "未命名演示" : "Untitled",
        excel: isZh ? "未命名表格" : "Untitled",
        md: isZh ? "未命名文档" : "Untitled",
        tex: isZh ? "未命名文档" : "Untitled",
      };
      try {
        await officeFileCommands.createOfficeEmptyFile(sessionId, taskId, `${nameMap[kind]}.${extMap[kind]}`, kind);
        showToast(ToastType.SUCCESS, isZh ? "创建成功" : "Create successful");
        dispatchOfficeRefreshTaskList(sessionId);
        onRefresh();
      } catch (error) {
        console.error("[OfficeTaskContextMenu] Failed to create empty file:", error);
        showToast(ToastType.ERROR, isZh ? "创建失败" : "Create failed");
      }
    },
    [sessionId, taskId, isZh, onClose, onRefresh],
  );
  const handleImportFile = useCallback(async () => {
    onClose();
    try {
      const selected = await open({
        directory: false,
        multiple: false,
        title: isZh ? "导入文件" : "Import File",
      });
      if (selected && typeof selected === "string") {
        await officeFileCommands.importOfficeFile(sessionId, taskId, selected);
        showToast(ToastType.SUCCESS, isZh ? "导入成功" : "Import successful");
        dispatchOfficeRefreshTaskList(sessionId);
        onRefresh();
      }
    } catch (error) {
      console.error("[OfficeTaskContextMenu] Failed to import file:", error);
      showToast(ToastType.ERROR, isZh ? "导入失败" : "Import failed");
    }
  }, [sessionId, taskId, isZh, onClose, onRefresh]);
  const handleDeleteTask = useCallback(() => {
    onClose();
    showDialog(
      DialogType.WARNING,
      isZh ? "删除任务" : "Delete Task",
      isZh ? "确定要删除该任务吗？此操作不可恢复。" : "Are you sure you want to delete this task? This cannot be undone.",
      async () => {
        try {
          showToast(ToastType.INFO, isZh ? "删除功能即将上线" : "Delete coming soon");
          onRefresh();
        } catch (error) {
          console.error("[OfficeTaskContextMenu] Failed to delete task:", error);
        }
      },
      undefined,
      isZh ? "删除" : "Delete",
      isZh ? "取消" : "Cancel",
    );
  }, [isZh, onClose, onRefresh]);
  return (
    <>
      <div
        onMouseDown={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          left: x,
          top: y,
          minWidth: "140px",
          background: "var(--bg-secondary)",
          border: "1px solid var(--border-color)",
          borderRadius: "6px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.24), 0 2px 6px rgba(0,0,0,0.12)",
          zIndex: 1200,
          overflow: "hidden",
          userSelect: "none",
          padding: "4px",
        }}
      >
        <div
          style={{
            padding: "6px 8px",
            fontSize: "12px",
            color: "var(--text-primary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            borderRadius: "4px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            setCascadeOpen(true);
          }}
        >
          <FileText size={12} />
          {isZh ? "创建空文件" : "Create Empty File"}
          <ChevronRight size={10} style={{ marginLeft: "auto" }} />
        </div>
        <div
          style={{
            padding: "6px 8px",
            fontSize: "12px",
            color: "var(--text-primary)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            borderRadius: "4px",
          }}
          onClick={handleImportFile}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
        >
          <Upload size={12} />
          {isZh ? "导入文件" : "Import File"}
        </div>
        <div
          style={{
            padding: "6px 8px",
            fontSize: "12px",
            color: "#e5484d",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            borderTop: "1px solid var(--border-color)",
            borderRadius: "4px",
          }}
          onClick={handleDeleteTask}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(229,72,77,0.08)")}
        >
          <Trash2 size={12} />
          {isZh ? "删除任务" : "Delete Task"}
        </div>
      </div>
      {/* Cascade sub-menu for empty file kinds */}
      {cascadeOpen && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            left: x + 142,
            top: y,
            minWidth: "120px",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            borderRadius: "6px",
            boxShadow: "0 6px 20px rgba(0,0,0,0.24), 0 2px 6px rgba(0,0,0,0.12)",
            zIndex: 1201,
            overflow: "hidden",
            userSelect: "none",
            padding: "4px",
          }}
        >
          {(["word", "pdf", "ppt", "excel", "md", "tex"] as OfficeFileKind[]).map((kind) => (
            <div
              key={kind}
              style={{
                padding: "6px 8px",
                fontSize: "12px",
                color: "var(--text-primary)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                borderRadius: "4px",
              }}
              onClick={() => handleCreateEmptyFile(kind)}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
            >
              <FileKindIcon kind={kind} />
              {kind.toUpperCase()}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
export default OfficeTaskContextMenu;

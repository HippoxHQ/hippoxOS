import React, { useCallback, useEffect, useRef, useState } from "react";
import { Power, MessageSquare, Plus, Check, Trash2 } from "lucide-react";
import { officeTaskCommands } from "../../../../../command/Office/Task";
import { officeFileCommands } from "../../../../../command/Office/File";
import { OfficeTask } from "../../../../../command/Office/types";
import { showDialog, DialogType } from "../../../../../components/Dialog";
import { showToast, ToastType } from "../../../../../components/Toast";
import { onOfficeRefreshTaskList, onOfficeSelectFile, dispatchOfficeLoadCurrentTaskFileList, dispatchOfficeRefreshTaskList, dispatchOfficeSelectFile } from "../../../WindowEvent/OfficeWindowEventManager";
import { officeEditorStateManager } from "../../../global";
import OfficeTaskItem from "./OfficeTaskItem";
import OfficeTaskContextMenu from "./OfficeTaskContextMenu";
export interface OfficeTaskListProps {
  /** i18n translator */
  t?: (key: string, params?: Record<string, string | number>) => string;
  /** Language code */
  language?: "zh" | "en";
  /** Current session id, forwarded with the selected-conversation event. */
  sessionId?: string;
  /** Callback to navigate back to the welcome page. */
  onBackToWelcome?: () => void;
  /** Optional external className / style. */
  className?: string;
  style?: React.CSSProperties;
}
/** Custom scrollbar geometry constants. */
const SCROLLBAR_THICKNESS = 5;
const SCROLLBAR_MIN_LENGTH = 20;
/** localStorage key for expanded task ids. */
const LS_EXPANDED_TASKS = "office-overview:expanded-tasks";
/** Read the persisted expanded task id set. */
function readExpandedTasks(): Set<string> {
  try {
    const raw = localStorage.getItem(LS_EXPANDED_TASKS);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === "string"));
  } catch {
    return new Set();
  }
}
/** Persist the expanded task id set. */
function writeExpandedTasks(ids: Set<string>): void {
  try {
    localStorage.setItem(LS_EXPANDED_TASKS, JSON.stringify(Array.from(ids)));
  } catch {
    // Storage unavailable; keep the in-memory state.
  }
}
/**
 * Custom vertical scrollbar for an inner scroll container.
 */
const CustomVerticalScrollbar: React.FC<{ scrollRef: React.RefObject<HTMLDivElement | null> }> = ({ scrollRef }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [metrics, setMetrics] = useState({ thumbHeight: 0, trackHeight: 0, canScroll: false });
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const startScrollTopRef = useRef(0);
  const moveRef = useRef<(e: MouseEvent) => void>(() => {});
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      const { scrollHeight, clientHeight } = el;
      const trackHeight = Math.max(clientHeight, 0);
      const canScroll = scrollHeight > clientHeight;
      const thumbHeight = canScroll ? Math.max(Math.min((clientHeight / scrollHeight) * trackHeight, trackHeight), SCROLLBAR_MIN_LENGTH) : 0;
      setMetrics({ thumbHeight, trackHeight, canScroll });
      setScrollTop(el.scrollTop);
    };
    update();
    const onScroll = () => setScrollTop(el.scrollTop);
    el.addEventListener("scroll", onScroll);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
    };
  }, [scrollRef]);
  const onMove = useCallback(
    (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const el = scrollRef.current;
      if (!el) return;
      const deltaY = e.clientY - startYRef.current;
      const maxScrollTop = el.scrollHeight - el.clientHeight;
      const scrollableTrackHeight = Math.max(metrics.trackHeight - metrics.thumbHeight, 0);
      if (scrollableTrackHeight <= 0) return;
      const scrollDelta = (deltaY / scrollableTrackHeight) * maxScrollTop;
      el.scrollTop = Math.max(0, Math.min(maxScrollTop, startScrollTopRef.current + scrollDelta));
      setScrollTop(el.scrollTop);
    },
    [scrollRef, metrics],
  );
  useEffect(() => {
    moveRef.current = onMove;
  }, [onMove]);
  const onUp = useCallback(() => {
    draggingRef.current = false;
    document.removeEventListener("mousemove", moveRef.current);
    document.removeEventListener("mouseup", onUp);
  }, []);
  const onDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const el = scrollRef.current;
      if (!el) return;
      draggingRef.current = true;
      startYRef.current = e.clientY;
      startScrollTopRef.current = el.scrollTop;
      document.addEventListener("mousemove", moveRef.current);
      document.addEventListener("mouseup", onUp);
    },
    [scrollRef, onUp],
  );
  if (!metrics.canScroll) return null;
  const maxScrollTop = Math.max((scrollRef.current?.scrollHeight ?? 0) - (scrollRef.current?.clientHeight ?? 0), 1);
  const movable = Math.max(metrics.trackHeight - metrics.thumbHeight, 0);
  const thumbTop = (scrollTop / maxScrollTop) * movable;
  return (
    <div
      style={{
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
        width: `${SCROLLBAR_THICKNESS}px`,
        zIndex: 5,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: `${thumbTop}px`,
          right: 0,
          width: `${SCROLLBAR_THICKNESS}px`,
          height: `${metrics.thumbHeight}px`,
          background: "var(--border-color)",
          borderRadius: "4px",
          pointerEvents: "auto",
          cursor: "pointer",
          transition: "background 0.2s",
        }}
        onMouseDown={onDown}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--text-tertiary)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "var(--border-color)";
        }}
      />
    </div>
  );
};
/**
 * Conversation-turn overview for the office assistant session.
 */
const OfficeTaskList: React.FC<OfficeTaskListProps> = ({ t = (key: string) => key, language = "en", sessionId = "", onBackToWelcome, className, style }) => {
  const isZh = language === "zh" || t("i18n") === "zh";
  const [tasks, setTasks] = useState<OfficeTask[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => officeEditorStateManager.getCurrentTaskId());
  const [activeFileId, setActiveFileId] = useState<string | null>(() => officeEditorStateManager.getCurrentFileId());
  const [loading, setLoading] = useState<boolean>(false);
  const [isBatchMode, setIsBatchMode] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedTaskIds, setExpandedTaskIds] = useState<Set<string>>(() => readExpandedTasks());
  const [taskMenu, setTaskMenu] = useState<{ taskId: string; x: number; y: number } | null>(null);
  const [fileMenu, setFileMenu] = useState<{ taskId: string; fileId: string; x: number; y: number } | null>(null);
  const listScrollRef = useRef<HTMLDivElement>(null);
  /** Load the task list from the backend. */
  const loadTasks = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const list = await officeTaskCommands.getOfficeTaskList(sessionId);
      setTasks(list);
      const cached = officeEditorStateManager.getCurrentTaskId();
      let targetTaskId: string | null = null;
      if (cached && list.some((task) => task.id === cached)) {
        targetTaskId = cached;
      } else if (list.length > 0) {
        targetTaskId = list[0].id;
      }
      setActiveTaskId(targetTaskId);
      officeEditorStateManager.setCurrentTaskId(targetTaskId);
      if (targetTaskId) {
        dispatchOfficeLoadCurrentTaskFileList(sessionId, targetTaskId);
      }
    } catch (error) {
      console.error("[OfficeTaskList] Failed to load task list:", error);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);
  /** Listen for external refresh requests. */
  useEffect(() => {
    const unsubscribe = onOfficeRefreshTaskList((event) => {
      const { sessionId: eventSessionId } = event.detail || {};
      if (eventSessionId && sessionId && eventSessionId !== sessionId) return;
      loadTasks();
    });
    return unsubscribe;
  }, [sessionId, loadTasks]);
  /** Listen for file selection events to sync highlight. */
  useEffect(() => {
    const unsubscribe = onOfficeSelectFile((event) => {
      const { fileId } = event.detail || {};
      if (!fileId) return;
      setActiveFileId(fileId);
      officeEditorStateManager.setCurrentFileId(fileId);
    });
    return unsubscribe;
  }, []);
  /** Close the task menu on outside click. */
  useEffect(() => {
    if (!taskMenu) return;
    const close = () => setTaskMenu(null);
    window.addEventListener("mousedown", close);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("resize", close);
    };
  }, [taskMenu]);
  /** Close the file menu on outside click. */
  useEffect(() => {
    if (!fileMenu) return;
    const close = () => setFileMenu(null);
    window.addEventListener("mousedown", close);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("resize", close);
    };
  }, [fileMenu]);
  const handleSelectTask = useCallback(
    (task: OfficeTask) => {
      if (isBatchMode) {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          if (next.has(task.id)) next.delete(task.id);
          else next.add(task.id);
          return next;
        });
        return;
      }
      setActiveTaskId(task.id);
      officeEditorStateManager.setCurrentTaskId(task.id);
      dispatchOfficeLoadCurrentTaskFileList(sessionId, task.id);
    },
    [sessionId, isBatchMode],
  );
  const handleSelectFile = useCallback((fileId: string) => {
    setActiveFileId(fileId);
    officeEditorStateManager.setCurrentFileId(fileId);
    dispatchOfficeSelectFile(fileId);
  }, []);
  const handleToggleExpand = useCallback((taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      writeExpandedTasks(next);
      return next;
    });
  }, []);
  const handleAddTask = useCallback(async () => {
    if (!sessionId) return;
    try {
      await officeTaskCommands.createOfficeTask(sessionId, isZh ? "新任务" : "New Task");
      await loadTasks();
      dispatchOfficeRefreshTaskList(sessionId);
    } catch (error) {
      console.error("[OfficeTaskList] Failed to create task:", error);
      showToast(ToastType.ERROR, isZh ? "创建任务失败" : "Failed to create task");
    }
  }, [sessionId, isZh, loadTasks]);
  const handleDeleteTask = useCallback(
    (taskId: string) => {
      showDialog(
        DialogType.WARNING,
        isZh ? "删除任务" : "Delete Task",
        isZh ? "确定要删除该任务吗？此操作不可恢复。" : "Are you sure you want to delete this task? This cannot be undone.",
        async () => {
          try {
            await officeTaskCommands.deleteOfficeTask(sessionId, taskId);
            if (officeEditorStateManager.getCurrentTaskId() === taskId) {
              officeEditorStateManager.setCurrentTaskId(null);
              officeEditorStateManager.setCurrentFileId(null);
              setActiveTaskId(null);
              setActiveFileId(null);
            }
            await loadTasks();
            dispatchOfficeRefreshTaskList(sessionId);
            showToast(ToastType.SUCCESS, isZh ? "删除成功" : "Delete successful");
          } catch (error) {
            console.error("[OfficeTaskList] Failed to delete task:", error);
            showToast(ToastType.ERROR, isZh ? "删除失败" : "Delete failed");
          }
        },
        undefined,
        isZh ? "删除" : "Delete",
        isZh ? "取消" : "Cancel",
      );
    },
    [sessionId, isZh, loadTasks],
  );
  const handleDeleteFile = useCallback(
    (taskId: string, fileId: string) => {
      showDialog(
        DialogType.WARNING,
        isZh ? "删除文件" : "Delete File",
        isZh ? "确定要删除该文件吗？此操作不可恢复。" : "Are you sure you want to delete this file? This cannot be undone.",
        async () => {
          try {
            await officeFileCommands.deleteOfficeFile(sessionId, taskId, fileId);
            if (officeEditorStateManager.getCurrentFileId() === fileId) {
              officeEditorStateManager.setCurrentFileId(null);
              setActiveFileId(null);
            }
            await loadTasks();
            dispatchOfficeLoadCurrentTaskFileList(sessionId, taskId);
            showToast(ToastType.SUCCESS, isZh ? "删除成功" : "Delete successful");
          } catch (error) {
            console.error("[OfficeTaskList] Failed to delete file:", error);
            showToast(ToastType.ERROR, isZh ? "删除失败" : "Delete failed");
          }
        },
        undefined,
        isZh ? "删除" : "Delete",
        isZh ? "取消" : "Cancel",
      );
    },
    [sessionId, isZh, loadTasks],
  );
  const handleBatchDelete = useCallback(() => {
    if (selectedIds.size === 0) return;
    showDialog(
      DialogType.WARNING,
      isZh ? "批量删除任务" : "Batch Delete Tasks",
      isZh ? `确定要删除选中的 ${selectedIds.size} 个任务吗？此操作不可恢复。` : `Are you sure you want to delete ${selectedIds.size} selected task(s)? This cannot be undone.`,
      async () => {
        try {
          const currentId = officeEditorStateManager.getCurrentTaskId();
          await Promise.all(Array.from(selectedIds).map((id) => officeTaskCommands.deleteOfficeTask(sessionId, id)));
          if (currentId && selectedIds.has(currentId)) {
            officeEditorStateManager.setCurrentTaskId(null);
            officeEditorStateManager.setCurrentFileId(null);
            setActiveTaskId(null);
            setActiveFileId(null);
          }
          setSelectedIds(new Set());
          setIsBatchMode(false);
          await loadTasks();
          dispatchOfficeRefreshTaskList(sessionId);
          showToast(ToastType.SUCCESS, isZh ? "删除成功" : "Delete successful");
        } catch (error) {
          console.error("[OfficeTaskList] Failed to batch delete tasks:", error);
          showToast(ToastType.ERROR, isZh ? "删除失败" : "Delete failed");
        }
      },
      undefined,
      isZh ? "删除" : "Delete",
      isZh ? "取消" : "Cancel",
    );
  }, [selectedIds, sessionId, isZh, loadTasks]);
  const handleOpenTaskMenu = useCallback((e: React.MouseEvent, taskId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setTaskMenu({ taskId, x: e.clientX, y: e.clientY });
  }, []);
  const handleOpenFileMenu = useCallback((e: React.MouseEvent, taskId: string, fileId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setFileMenu({ taskId, fileId, x: e.clientX, y: e.clientY });
  }, []);
  const handleBackToWelcome = useCallback(() => {
    showDialog(
      DialogType.WARNING,
      isZh ? "返回欢迎页" : "Back to Welcome",
      isZh ? "确定要退出当前编辑并返回欢迎页吗？" : "Are you sure you want to exit editing and return to the welcome page?",
      () => {
        if (onBackToWelcome) {
          onBackToWelcome();
        }
      },
      undefined,
      isZh ? "确认退出" : "Confirm Exit",
      isZh ? "取消" : "Cancel",
    );
  }, [isZh, onBackToWelcome]);
  const allSelected = tasks.length > 0 && selectedIds.size === tasks.length;
  return (
    <div
      className={className}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border-color)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          height: "41px",
          minHeight: "41px",
          borderBottom: "1px solid var(--border-color)",
          display: "flex",
          alignItems: "stretch",
          flexShrink: 0,
          fontSize: "12px",
          fontWeight: 600,
          color: "var(--text-primary)",
        }}
      >
        <div
          style={{
            width: "41px",
            minWidth: "41px",
            height: "41px",
            borderRight: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={handleBackToWelcome}
            title={isZh ? "返回欢迎页" : "Back to welcome page"}
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              border: "none",
              background: "transparent",
              color: "var(--text-secondary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0",
              margin: "0",
              outline: "none",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--hover-bg)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Power size={16} strokeWidth={2} />
          </button>
        </div>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "0 12px",
          }}
        >
          <MessageSquare size={13} />
          <span
            style={{
              flex: 1,
              minWidth: 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {isZh ? "会话概览" : "Session Overview"}
          </span>
          <span style={{ fontSize: "10px", fontWeight: 400, color: "var(--text-tertiary)", flexShrink: 0 }}>{`${tasks.length} ${isZh ? "个任务" : "tasks"}`}</span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "6px 10px",
          borderBottom: "1px solid var(--border-color)",
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          onClick={handleAddTask}
          title={isZh ? "新增任务" : "Add Task"}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            height: "26px",
            padding: "0 5px",
            fontSize: "11px",
            borderRadius: "5px",
            border: "1px solid var(--border-color)",
            background: "transparent",
            color: "var(--text-secondary)",
            cursor: "pointer",
            fontWeight: 500,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
            e.currentTarget.style.borderColor = "var(--accent-color)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-secondary)";
            e.currentTarget.style.borderColor = "var(--border-color)";
          }}
        >
          <Plus size={13} />
          {/* {isZh ? "新增任务" : "Add"} */}
        </button>
        <div style={{ flex: 1 }} />
        <button
          type="button"
          onClick={() => {
            setIsBatchMode((prev) => !prev);
            setSelectedIds(new Set());
          }}
          title={isZh ? "批量操作" : "Batch"}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            height: "26px",
            padding: "0 5px",
            fontSize: "11px",
            borderRadius: "5px",
            border: isBatchMode ? "1px solid var(--accent-color)" : "1px solid var(--border-color)",
            background: isBatchMode ? "var(--hover-bg)" : "transparent",
            color: isBatchMode ? "var(--accent-color)" : "var(--text-secondary)",
            cursor: "pointer",
            fontWeight: isBatchMode ? 600 : 400,
          }}
        >
          <Check size={12} />
          {isBatchMode ? (isZh ? "退出" : "Exit") : isZh ? "批量" : "Batch"}
        </button>
        {isBatchMode && (
          <>
            <button
              type="button"
              onClick={() => {
                setSelectedIds(allSelected ? new Set() : new Set(tasks.map((t) => t.id)));
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                height: "26px",
                padding: "0 8px",
                fontSize: "11px",
                borderRadius: "5px",
                border: "1px solid var(--border-color)",
                background: "transparent",
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              {allSelected ? (isZh ? "取消全选" : "Deselect") : isZh ? "全选" : "All"}
            </button>
            <button
              type="button"
              onClick={handleBatchDelete}
              disabled={selectedIds.size === 0}
              title={isZh ? "批量删除" : "Batch Delete"}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                height: "26px",
                padding: "0 8px",
                fontSize: "11px",
                borderRadius: "5px",
                border: "1px solid var(--error-color, #e5484d)",
                background: selectedIds.size > 0 ? "rgba(229,72,77,0.08)" : "transparent",
                color: "var(--error-color, #e5484d)",
                cursor: selectedIds.size > 0 ? "pointer" : "not-allowed",
                opacity: selectedIds.size > 0 ? 1 : 0.5,
              }}
            >
              <Trash2 size={12} />
              {/* {isZh ? "删除" : "Delete"} */}
              {selectedIds.size > 0 && <span style={{ background: "var(--error-color, #e5484d)", color: "white", borderRadius: "50%", padding: "0 5px", fontSize: "9px", fontWeight: 600 }}>{selectedIds.size}</span>}
            </button>
          </>
        )}
      </div>
      <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
        <div
          ref={listScrollRef}
          style={{
            position: "absolute",
            inset: 0,
            overflowY: "auto",
            overflowX: "hidden",
            // padding: "6px 0",
            // paddingRight: `${SCROLLBAR_THICKNESS}px`,
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
          className="office-overview-scroll"
        >
          {loading ? (
            <div style={{ padding: "16px", fontSize: "12px", color: "var(--text-tertiary)", textAlign: "center" }}>{isZh ? "加载中..." : "Loading..."}</div>
          ) : tasks.length === 0 ? (
            <div style={{ padding: "16px", fontSize: "12px", color: "var(--text-tertiary)", textAlign: "center" }}>{isZh ? "暂无任务" : "No tasks"}</div>
          ) : (
            tasks.map((task) => (
              <OfficeTaskItem
                key={task.id}
                task={task}
                isActive={task.id === activeTaskId}
                isExpanded={expandedTaskIds.has(task.id)}
                isBatchMode={isBatchMode}
                isSelected={selectedIds.has(task.id)}
                activeFileId={activeFileId}
                onSelect={handleSelectTask}
                onToggleExpand={handleToggleExpand}
                onOpenMenu={handleOpenTaskMenu}
                onOpenFileMenu={handleOpenFileMenu}
                onSelectFile={handleSelectFile}
              />
            ))
          )}
        </div>
        <CustomVerticalScrollbar scrollRef={listScrollRef} />
        <style>{`
          .office-overview-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
        `}</style>
      </div>
      {taskMenu && <OfficeTaskContextMenu sessionId={sessionId} taskId={taskMenu.taskId} x={taskMenu.x} y={taskMenu.y} isZh={isZh} onClose={() => setTaskMenu(null)} onRefresh={loadTasks} onDeleteTask={handleDeleteTask} />}
      {fileMenu && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            left: fileMenu.x,
            top: fileMenu.y,
            minWidth: "120px",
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
              color: "#e5484d",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              borderRadius: "4px",
            }}
            onClick={() => {
              handleDeleteFile(fileMenu.taskId, fileMenu.fileId);
              setFileMenu(null);
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(229,72,77,0.08)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Trash2 size={12} />
            {isZh ? "删除文件" : "Delete File"}
          </div>
        </div>
      )}
    </div>
  );
};
export default OfficeTaskList;

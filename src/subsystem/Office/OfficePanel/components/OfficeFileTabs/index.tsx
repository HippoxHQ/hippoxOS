import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FileText, X, FolderOpen, FileSpreadsheet, FileImage, Presentation, ChevronLeft, ChevronRight } from "lucide-react";
import { officeFileCommands } from "../../../../../command/Office/File";
import { OfficeFileKind, OfficeFileEntry } from "../../../../../command/Office/types";
import { officeEditorStateManager } from "../../../global";
import { onOfficeLoadCurrentTaskFileList, onOfficeSelectFile, dispatchOfficeSelectFile } from "../../../WindowEvent/OfficeWindowEventManager";
import OfficeExcel from "../../files/OfficeExcel";
import OfficeMdFile from "../../files/OfficeMdFile";
import OfficePDFFile from "../../files/OfficePDFFile";
import OfficePPTFile from "../../files/OfficePPTFile";
import OfficeTexFile from "../../files/OfficeTexFile";
import OfficeWordFile from "../../files/OfficeWordFile";
export interface OfficeFileTabsProps {
  /** i18n translator */
  t?: (key: string, params?: Record<string, string | number>) => string;
  /** Language code */
  language?: "zh" | "en";
  /** Current session id; events from other sessions are ignored. */
  sessionId?: string;
  /** Optional external className / style. */
  className?: string;
  style?: React.CSSProperties;
}
/** localStorage key for tab state. */
const LS_TAB_STATE = "office-file-tabs:state";
/** Persisted tab state shape. */
interface TabState {
  openTabIds: string[];
  activeTabId: string | null;
}
/** Read the persisted tab state. */
function readTabState(): TabState {
  try {
    const raw = localStorage.getItem(LS_TAB_STATE);
    if (!raw) return { openTabIds: [], activeTabId: null };
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return { openTabIds: [], activeTabId: null };
    const openTabIds = Array.isArray((parsed as TabState).openTabIds) ? (parsed as TabState).openTabIds.filter((v): v is string => typeof v === "string") : [];
    const activeTabId = typeof (parsed as TabState).activeTabId === "string" ? (parsed as TabState).activeTabId : null;
    return { openTabIds, activeTabId };
  } catch {
    return { openTabIds: [], activeTabId: null };
  }
}
/** Persist the tab state. */
function writeTabState(state: TabState): void {
  try {
    localStorage.setItem(LS_TAB_STATE, JSON.stringify(state));
  } catch {
    // Storage unavailable; keep the in-memory state.
  }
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
/** Resolve the viewer component for a file kind. */
function resolveViewer(kind: OfficeFileKind): React.ComponentType<{ fileName?: string; t?: any; language?: "zh" | "en"; sessionId?: string; style?: React.CSSProperties }> | null {
  switch (kind) {
    case "word":
      return OfficeWordFile;
    case "pdf":
      return OfficePDFFile;
    case "ppt":
      return OfficePPTFile;
    case "excel":
      return OfficeExcel;
    case "md":
      return OfficeMdFile;
    case "tex":
      return OfficeTexFile;
    default:
      return null;
  }
}
/** Context menu state for a tab. */
interface TabContextMenuState {
  fileId: string;
  x: number;
  y: number;
}
/** Custom scrollbar geometry constants. */
const SCROLLBAR_THICKNESS = 5;
const SCROLLBAR_MIN_LENGTH = 20;
/**
 * Browser-style tabbed file viewer.
 */
const OfficeFileTabs: React.FC<OfficeFileTabsProps> = ({ t = (key: string) => key, language = "en", sessionId = "", className, style }) => {
  const isZh = language === "zh" || t("i18n") === "zh";
  /** All files of the current task (full data for re-opening tabs). */
  const [allFiles, setAllFiles] = useState<OfficeFileEntry[]>([]);
  /** Open tabs, resolved from the selected task's files. */
  const [openTabs, setOpenTabs] = useState<OfficeFileEntry[]>([]);
  /** Currently active tab file id. */
  const [activeTabId, setActiveTabId] = useState<string | null>(() => {
    const cached = readTabState().activeTabId;
    return cached ?? officeEditorStateManager.getCurrentFileId();
  });
  /** Tab right-click context menu. */
  const [tabMenu, setTabMenu] = useState<TabContextMenuState | null>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  const [scrollbarThumbWidth, setScrollbarThumbWidth] = useState(0);
  const [scrollbarThumbLeft, setScrollbarThumbLeft] = useState(0);
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const scrollbarTrackRef = useRef<HTMLDivElement>(null);
  const thumbDragStartRef = useRef<{ x: number; scrollLeft: number } | null>(null);
  /** Listen for the load-current-task-file-list event to open the task's files. */
  useEffect(() => {
    const unsubscribe = onOfficeLoadCurrentTaskFileList((event) => {
      const { sessionId: eventSessionId, taskId } = event.detail || {};
      if (eventSessionId && sessionId && eventSessionId !== sessionId) return;
      if (!taskId) return;
      officeFileCommands
        .getOfficeTaskFileList(sessionId, taskId)
        .then((files) => {
          setAllFiles(files);
          // Restore open tabs from localStorage.
          const cachedState = readTabState();
          const cachedTabIds = cachedState.openTabIds;
          const restoredTabs: OfficeFileEntry[] = [];
          for (const id of cachedTabIds) {
            const found = files.find((f) => f.id === id);
            if (found) restoredTabs.push(found);
          }
          // If no restored tabs, open the first file.
          const finalTabs = restoredTabs.length > 0 ? restoredTabs : files.length > 0 ? [files[0]] : [];
          setOpenTabs(finalTabs);
          // Resolve active tab.
          const cachedFileId = officeEditorStateManager.getCurrentFileId();
          let targetId: string | null = null;
          if (cachedFileId && finalTabs.some((f) => f.id === cachedFileId)) {
            targetId = cachedFileId;
          } else if (cachedState.activeTabId && finalTabs.some((f) => f.id === cachedState.activeTabId)) {
            targetId = cachedState.activeTabId;
          } else if (finalTabs.length > 0) {
            targetId = finalTabs[0].id;
          }
          setActiveTabId(targetId);
          officeEditorStateManager.setCurrentFileId(targetId);
          writeTabState({ openTabIds: finalTabs.map((f) => f.id), activeTabId: targetId });
        })
        .catch((error) => {
          console.error("[OfficeFileTabs] Failed to load task file list:", error);
          setAllFiles([]);
          setOpenTabs([]);
          setActiveTabId(null);
          officeEditorStateManager.setCurrentFileId(null);
          writeTabState({ openTabIds: [], activeTabId: null });
        });
    });
    return unsubscribe;
  }, [sessionId]);
  /** Listen for file selection events to open tab if needed and select. */
  useEffect(() => {
    const unsubscribe = onOfficeSelectFile((event) => {
      const { fileId } = event.detail || {};
      if (!fileId) return;
      setOpenTabs((prev) => {
        if (prev.some((f) => f.id === fileId)) {
          return prev;
        }
        // File not in tabs; find in allFiles and open it.
        const file = allFiles.find((f) => f.id === fileId);
        if (file) {
          const next = [...prev, file];
          writeTabState({ openTabIds: next.map((f) => f.id), activeTabId: fileId });
          return next;
        }
        return prev;
      });
      setActiveTabId(fileId);
      officeEditorStateManager.setCurrentFileId(fileId);
      writeTabState({ openTabIds: openTabs.map((f) => f.id), activeTabId: fileId });
    });
    return unsubscribe;
  }, [allFiles, openTabs]);
  /** Close the tab context menu on any outside click / resize / scroll. */
  useEffect(() => {
    if (!tabMenu) return;
    const close = () => setTabMenu(null);
    window.addEventListener("mousedown", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [tabMenu]);
  /** Update scrollbar thumb position and size. */
  const updateScrollbar = useCallback(() => {
    if (!tabBarRef.current) return;
    const { scrollWidth, clientWidth, scrollLeft } = tabBarRef.current;
    if (scrollWidth <= clientWidth) {
      setScrollbarThumbWidth(0);
      setScrollbarThumbLeft(0);
      return;
    }
    const thumbWidth = Math.max((clientWidth / scrollWidth) * clientWidth, SCROLLBAR_MIN_LENGTH);
    const maxScrollLeft = scrollWidth - clientWidth;
    const maxThumbLeft = clientWidth - thumbWidth;
    const thumbLeft = maxScrollLeft > 0 ? (scrollLeft / maxScrollLeft) * maxThumbLeft : 0;
    setScrollbarThumbWidth(thumbWidth);
    setScrollbarThumbLeft(thumbLeft);
  }, []);
  /** Check if scroll buttons are needed and update scrollbar. */
  useEffect(() => {
    const checkScroll = () => {
      if (tabBarRef.current) {
        const { scrollWidth, clientWidth } = tabBarRef.current;
        setShowScrollButtons(scrollWidth > clientWidth);
        updateScrollbar();
      }
    };
    checkScroll();
    window.addEventListener("resize", checkScroll);
    const observer = new MutationObserver(checkScroll);
    if (tabBarRef.current) {
      observer.observe(tabBarRef.current, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener("resize", checkScroll);
      observer.disconnect();
    };
  }, [openTabs, updateScrollbar]);
  /** Handle tab bar scroll event. */
  const handleTabBarScroll = useCallback(() => {
    updateScrollbar();
  }, [updateScrollbar]);
  /** Handle scrollbar thumb drag start. */
  const handleScrollbarMouseDown = useCallback((e: React.MouseEvent) => {
    if (!tabBarRef.current) return;
    e.preventDefault();
    setIsDraggingThumb(true);
    thumbDragStartRef.current = {
      x: e.clientX,
      scrollLeft: tabBarRef.current.scrollLeft,
    };
  }, []);
  /** Handle scrollbar thumb drag move. */
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingThumb || !thumbDragStartRef.current || !tabBarRef.current) return;
      const { scrollWidth, clientWidth } = tabBarRef.current;
      const maxScrollLeft = scrollWidth - clientWidth;
      const thumbWidth = Math.max((clientWidth / scrollWidth) * clientWidth, SCROLLBAR_MIN_LENGTH);
      const maxThumbLeft = clientWidth - thumbWidth;
      const deltaX = e.clientX - thumbDragStartRef.current.x;
      const scrollDelta = (deltaX / maxThumbLeft) * maxScrollLeft;
      tabBarRef.current.scrollLeft = thumbDragStartRef.current.scrollLeft + scrollDelta;
    };
    const handleMouseUp = () => {
      setIsDraggingThumb(false);
      thumbDragStartRef.current = null;
    };
    if (isDraggingThumb) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDraggingThumb]);
  /** Handle scrollbar track click. */
  const handleScrollbarTrackClick = useCallback((e: React.MouseEvent) => {
    if (!scrollbarTrackRef.current || !tabBarRef.current) return;
    if ((e.target as HTMLElement).style.cursor === "grab" || (e.target as HTMLElement).style.cursor === "grabbing") return;
    const rect = scrollbarTrackRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const { scrollWidth, clientWidth } = tabBarRef.current;
    const scrollRatio = clickX / clientWidth;
    tabBarRef.current.scrollLeft = scrollRatio * (scrollWidth - clientWidth);
  }, []);
  /** Handle wheel event for horizontal scrolling. */
  useEffect(() => {
    const tabBar = tabBarRef.current;
    if (!tabBar) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        tabBar.scrollLeft += e.deltaY;
      }
    };
    tabBar.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      tabBar.removeEventListener("wheel", handleWheel);
    };
  }, []);
  /** Close a single tab. */
  const handleCloseTab = useCallback(
    (fileId: string) => {
      setOpenTabs((prev) => {
        const idx = prev.findIndex((f) => f.id === fileId);
        const next = prev.filter((f) => f.id !== fileId);
        let nextActiveId = activeTabId;
        if (activeTabId === fileId) {
          if (next.length === 0) {
            nextActiveId = null;
          } else {
            nextActiveId = next[Math.min(idx, next.length - 1)].id;
          }
          setActiveTabId(nextActiveId);
          officeEditorStateManager.setCurrentFileId(nextActiveId);
        }
        writeTabState({ openTabIds: next.map((f) => f.id), activeTabId: nextActiveId });
        return next;
      });
    },
    [activeTabId],
  );
  /** Close all tabs except the given one. */
  const handleCloseOthers = useCallback((fileId: string) => {
    setOpenTabs((prev) => {
      const keep = prev.find((f) => f.id === fileId);
      if (!keep) return prev;
      setActiveTabId(keep.id);
      officeEditorStateManager.setCurrentFileId(keep.id);
      writeTabState({ openTabIds: [keep.id], activeTabId: keep.id });
      return [keep];
    });
  }, []);
  /** Close all tabs to the right of the given one. */
  const handleCloseToRight = useCallback((fileId: string) => {
    setOpenTabs((prev) => {
      const idx = prev.findIndex((f) => f.id === fileId);
      if (idx < 0) return prev;
      const next = prev.slice(0, idx + 1);
      writeTabState({ openTabIds: next.map((f) => f.id), activeTabId: fileId });
      return next;
    });
  }, []);
  const handleTabContextMenu = useCallback((e: React.MouseEvent, fileId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setTabMenu({ fileId, x: e.clientX, y: e.clientY });
  }, []);
  const handleTabClick = useCallback(
    (fileId: string) => {
      setActiveTabId(fileId);
      officeEditorStateManager.setCurrentFileId(fileId);
      dispatchOfficeSelectFile(fileId);
      writeTabState({ openTabIds: openTabs.map((f) => f.id), activeTabId: fileId });
    },
    [openTabs],
  );
  const scrollToStart = useCallback(() => {
    if (tabBarRef.current) {
      tabBarRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, []);
  const scrollToEnd = useCallback(() => {
    if (tabBarRef.current) {
      tabBarRef.current.scrollTo({ left: tabBarRef.current.scrollWidth, behavior: "smooth" });
    }
  }, []);
  const activeTab = useMemo(() => openTabs.find((f) => f.id === activeTabId) ?? null, [openTabs, activeTabId]);
  const ActiveViewer = useMemo(() => (activeTab ? resolveViewer(activeTab.kind) : null), [activeTab]);
  return (
    <div className={className} style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "var(--bg-primary)", overflow: "hidden", ...style }}>
      <div style={{ position: "relative", flexShrink: 0, borderBottom: "1px solid var(--border-color)", background: "var(--bg-secondary)" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {showScrollButtons && (
            <button
              type="button"
              onClick={scrollToStart}
              style={{
                flexShrink: 0,
                width: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "none",
                borderRight: "1px solid var(--border-color)",
                background: "var(--bg-secondary)",
                color: "var(--text-tertiary)",
                cursor: "pointer",
                height: "40px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--hover-bg)";
                e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--bg-secondary)";
                e.currentTarget.style.color = "var(--text-tertiary)";
              }}
            >
              <ChevronLeft size={14} />
            </button>
          )}
          <div
            ref={tabBarRef}
            onScroll={handleTabBarScroll}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "stretch",
              overflowX: "auto",
              overflowY: "hidden",
              height: "40px",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            className="office-tab-bar"
          >
            {openTabs.length === 0 ? (
              <div style={{ display: "flex", alignItems: "center", padding: "0 12px", fontSize: "11px", color: "var(--text-tertiary)" }}>{isZh ? "从左侧选择一个任务以打开其文件" : "Pick a task on the left to open its files"}</div>
            ) : (
              openTabs.map((f) => {
                const active = f.id === activeTabId;
                return (
                  <div
                    key={f.id}
                    onClick={() => handleTabClick(f.id)}
                    onContextMenu={(e) => handleTabContextMenu(e, f.id)}
                    title={f.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "0 8px 0 10px",
                      maxWidth: "200px",
                      minWidth: "90px",
                      borderRight: "1px solid var(--border-color)",
                      background: active ? "var(--bg-primary)" : "transparent",
                      borderTop: active ? "2px solid var(--accent-color)" : "2px solid transparent",
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      cursor: "pointer",
                      userSelect: "none",
                      flexShrink: 0,
                    }}
                  >
                    <FileKindIcon kind={f.kind} />
                    <span style={{ flex: 1, minWidth: 0, fontSize: "11px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCloseTab(f.id);
                      }}
                      title={isZh ? "关闭" : "Close"}
                      style={{
                        width: "16px",
                        height: "16px",
                        borderRadius: "3px",
                        border: "none",
                        background: "transparent",
                        color: "var(--text-tertiary)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <X size={11} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
          {showScrollButtons && (
            <button
              type="button"
              onClick={scrollToEnd}
              style={{
                flexShrink: 0,
                width: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "none",
                borderLeft: "1px solid var(--border-color)",
                background: "var(--bg-secondary)",
                color: "var(--text-tertiary)",
                cursor: "pointer",
                height: "40px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--hover-bg)";
                e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--bg-secondary)";
                e.currentTarget.style.color = "var(--text-tertiary)";
              }}
            >
              <ChevronRight size={14} />
            </button>
          )}
        </div>
        {showScrollButtons && scrollbarThumbWidth > 0 && (
          <div
            ref={scrollbarTrackRef}
            onClick={handleScrollbarTrackClick}
            style={{
              position: "absolute",
              bottom: 0,
              left: showScrollButtons ? "24px" : "0",
              right: showScrollButtons ? "24px" : "0",
              height: `${SCROLLBAR_THICKNESS}px`,
              cursor: "pointer",
              zIndex: 10,
            }}
          >
            <div
              style={{
                position: "absolute",
                height: `${SCROLLBAR_THICKNESS}px`,
                borderRadius: "4px",
                background: isDraggingThumb ? "var(--text-tertiary)" : "var(--border-color)",
                width: `${scrollbarThumbWidth}px`,
                left: `${scrollbarThumbLeft}px`,
                cursor: isDraggingThumb ? "grabbing" : "grab",
                transition: "background 0.15s ease",
              }}
              onMouseDown={handleScrollbarMouseDown}
              onMouseEnter={(e) => {
                if (!isDraggingThumb) e.currentTarget.style.background = "var(--text-tertiary)";
              }}
              onMouseLeave={(e) => {
                if (!isDraggingThumb) e.currentTarget.style.background = "var(--border-color)";
              }}
            />
          </div>
        )}
        <style>{`
          .office-tab-bar::-webkit-scrollbar { display: none; width: 0; height: 0; }
        `}</style>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        {activeTab && ActiveViewer ? (
          <ActiveViewer fileName={activeTab.name} t={t} language={language} sessionId={sessionId} style={{ width: "100%", height: "100%" }} />
        ) : activeTab ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "8px", color: "var(--text-tertiary)" }}>
            <FolderOpen size={28} />
            <div style={{ fontSize: "12px" }}>{activeTab.name}</div>
            <div style={{ fontSize: "11px", opacity: 0.7 }}>{isZh ? "该文件类型的查看器即将上线" : "Viewer for this file type coming soon"}</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "8px", color: "var(--text-tertiary)" }}>
            <FolderOpen size={28} />
            <div style={{ fontSize: "12px" }}>{isZh ? "暂无打开的文件" : "No file opened"}</div>
            <div style={{ fontSize: "11px", opacity: 0.7 }}>{isZh ? "在左侧选择一个任务，即可打开该任务涉及的文件" : "Select a task on the left to open its files"}</div>
          </div>
        )}
      </div>
      {tabMenu && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          style={{
            position: "fixed",
            left: tabMenu.x,
            top: tabMenu.y,
            minWidth: "160px",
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
          <TabMenuItem
            label={isZh ? "删除" : "Close"}
            onClick={() => {
              handleCloseTab(tabMenu.fileId);
              setTabMenu(null);
            }}
          />
          <TabMenuItem
            label={isZh ? "删除其他" : "Close Others"}
            onClick={() => {
              handleCloseOthers(tabMenu.fileId);
              setTabMenu(null);
            }}
          />
          <TabMenuItem
            label={isZh ? "删除右侧" : "Close to the Right"}
            onClick={() => {
              handleCloseToRight(tabMenu.fileId);
              setTabMenu(null);
            }}
          />
        </div>
      )}
      <style>{`
        .office-tab-bar::-webkit-scrollbar { display: none; width: 0; height: 0; }
      `}</style>
    </div>
  );
};
/** A context-menu item used by the tab menu. */
const TabMenuItem: React.FC<{ label: string; onClick: () => void; danger?: boolean }> = ({ label, onClick, danger }) => (
  <button
    onClick={onClick}
    style={{ display: "block", width: "100%", padding: "6px 8px", textAlign: "left", fontSize: "12px", background: "transparent", border: "none", borderRadius: "4px", color: danger ? "#e5484d" : "var(--text-primary)", cursor: "pointer", whiteSpace: "nowrap" }}
    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
  >
    {label}
  </button>
);
export default OfficeFileTabs;

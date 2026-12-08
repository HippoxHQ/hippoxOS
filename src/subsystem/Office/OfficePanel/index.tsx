import React, { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import OfficeConversationOverview from "./components/OfficeTaskList";
import OfficeFileTabs from "./components/OfficeFileTabs";
export interface OfficePanelProps {
  /** Translation function */
  t?: (key: string, params?: any) => string;
  /** Current session ID */
  currentSessionId?: string;
  /** Language code */
  language?: "zh" | "en";
  /** Callback to navigate back to welcome page */
  onBackToWelcome?: () => void;
  /** Optional className for the outer container */
  className?: string;
  /** Optional style override for the outer container */
  style?: React.CSSProperties;
}
/**
 * Ref handle exposed by OfficePanel.
 */
export interface OfficePanelRef {
  /** Get the currently active tool (placeholder) */
  getActiveTool?: () => string;
  /** Programmatically set the active tool (placeholder) */
  setActiveTool?: (tool: string) => void;
}
/** Left panel min width in pixels. */
const LEFT_PANEL_MIN_WIDTH_PX = 238;
/** Left panel max width in pixels. */
const LEFT_PANEL_MAX_WIDTH_PX = 300;
/** Default left panel width in pixels. */
const LEFT_PANEL_DEFAULT_WIDTH_PX = 238;
/**
 * LLM office assistant main panel.
 */
const OfficePanel = forwardRef<OfficePanelRef, OfficePanelProps>(({ t = (key: string) => key, language = "en", currentSessionId = "", onBackToWelcome, className, style }, ref) => {
  React.useImperativeHandle(ref, () => ({
    getActiveTool: () => "",
    setActiveTool: () => {},
  }));
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftWidth, setLeftWidth] = useState<number>(LEFT_PANEL_DEFAULT_WIDTH_PX);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [isResizeHover, setIsResizeHover] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartWidthRef = useRef<number>(LEFT_PANEL_DEFAULT_WIDTH_PX);
  /**
   * Clamp the left panel width in pixels.
   */
  const clampWidth = useCallback((width: number): number => {
    return Math.max(LEFT_PANEL_MIN_WIDTH_PX, Math.min(LEFT_PANEL_MAX_WIDTH_PX, width));
  }, []);
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      isDraggingRef.current = true;
      setIsResizing(true);
      dragStartXRef.current = e.clientX;
      dragStartWidthRef.current = leftWidth;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    },
    [leftWidth],
  );
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - dragStartXRef.current;
      const newWidth = clampWidth(dragStartWidthRef.current + deltaX);
      setLeftWidth(newWidth);
    },
    [clampWidth],
  );
  const handleMouseUp = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);
  // Attach global listeners for the drag interaction.
  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };
  }, [handleMouseMove, handleMouseUp]);
  // Clamp the stored width when the container resizes.
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(() => {
      setLeftWidth((prev) => clampWidth(prev));
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [clampWidth]);
  const rightWidth = `calc(100% - ${leftWidth}px)`;
  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "row",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "var(--bg-primary)",
        ...style,
      }}
    >
      <div
        style={{
          flex: `0 0 ${leftWidth}px`,
          width: `${leftWidth}px`,
          minWidth: 0,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <OfficeConversationOverview t={t} language={language} sessionId={currentSessionId} onBackToWelcome={onBackToWelcome} style={{ width: "100%", height: "100%" }} />
      </div>
      <div
        onMouseDown={handleMouseDown}
        onMouseEnter={() => setIsResizeHover(true)}
        onMouseLeave={() => setIsResizeHover(false)}
        style={{
          width: "0px",
          flexShrink: 0,
          position: "relative",
          cursor: "col-resize",
          background: isResizeHover || isResizing ? "var(--scrollbar-thumb, var(--accent-color))" : "var(--border-color)",
          transition: "background 0.15s ease",
          zIndex: 5,
        }}
      >
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "-4px", right: "-4px" }} />
      </div>
      <div
        style={{
          flex: `0 0 ${rightWidth}`,
          width: rightWidth,
          minWidth: 0,
          height: "100%",
          overflow: "hidden",
        }}
      >
        <OfficeFileTabs t={t} language={language} sessionId={currentSessionId} style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
});
OfficePanel.displayName = "OfficePanel";
export default OfficePanel;

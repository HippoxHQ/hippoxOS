import React, { useCallback, useEffect, useRef } from "react";
import { useWordEditorState } from "./hooks/useWordEditorState";
import { WordParagraphBlock, SelectionState, splitRunsForRange } from "./wordEditorUtils";
import { dispatchOfficeWordSelectBlock, dispatchOfficeWordSelectLine, OFFICE_WORD_EVENTS } from "../../../../WindowEvent/OfficeWordWindowEventManager";
/** Word editor props. */
export interface WordEditorProps {
  sessionId: string;
  taskId: string;
  fileId: string;
  isZh: boolean;
}
/**
 * Word document editing area with contentEditable blocks and pagination.
 */
export const WordEditor: React.FC<WordEditorProps> = ({ sessionId, taskId, fileId, isZh }) => {
  const {
    blocks,
    loading,
    selectedBlockId,
    selection,
    currentPage,
    zoom,
    pages,
    setSelectedBlockId,
    setSelection,
    setZoom,
    setCurrentPage,
    handleSave,
    handleUndo,
    handleRedo,
    applyRunFormatting,
    applyParagraphFormatting,
    updateParagraphText,
    insertParagraph,
    insertTable,
    insertImage,
    insertLink,
    updateTableCell,
    deleteBlock,
    clearFormatting,
  } = useWordEditorState(sessionId, taskId, fileId);
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<SelectionState>(selection);
  selectionRef.current = selection;
  /** Track if we just inserted a paragraph to skip blur handling. */
  const justInsertedRef = useRef(false);
  /** Get current selection from DOM. */
  const getCurrentSelection = useCallback((): SelectionState => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) {
      return { blockId: null, runId: null, startOffset: 0, endOffset: 0, hasSelection: false, selectedText: "" };
    }
    const range = sel.getRangeAt(0);
    const startNode = range.startContainer;
    const endNode = range.endContainer;
    const startBlockEl = (startNode instanceof Element ? startNode : startNode.parentElement)?.closest("[data-block-id]");
    const endBlockEl = (endNode instanceof Element ? endNode : endNode.parentElement)?.closest("[data-block-id]");
    if (!startBlockEl || !endBlockEl) {
      return { blockId: null, runId: null, startOffset: 0, endOffset: 0, hasSelection: false, selectedText: "" };
    }
    const blockId = startBlockEl.getAttribute("data-block-id");
    if (!blockId || blockId !== endBlockEl.getAttribute("data-block-id")) {
      return { blockId: null, runId: null, startOffset: 0, endOffset: 0, hasSelection: false, selectedText: "" };
    }
    const block = blocks.find((b) => b.id === blockId);
    if (!block || block.type !== "paragraph") {
      return { blockId: null, runId: null, startOffset: 0, endOffset: 0, hasSelection: false, selectedText: "" };
    }
    const getOffsetInBlock = (node: Node, offset: number): number => {
      let totalOffset = 0;
      const walker = document.createTreeWalker(startBlockEl, NodeFilter.SHOW_TEXT);
      let currentNode = walker.nextNode();
      while (currentNode) {
        if (currentNode === node) {
          return totalOffset + offset;
        }
        totalOffset += currentNode.textContent?.length ?? 0;
        currentNode = walker.nextNode();
      }
      return totalOffset;
    };
    const startOffset = getOffsetInBlock(startNode, range.startOffset);
    const endOffset = getOffsetInBlock(endNode, range.endOffset);
    const selectedText = sel.toString();
    const hasSelection = startOffset !== endOffset && selectedText.length > 0;
    return { blockId, runId: null, startOffset, endOffset, hasSelection, selectedText };
  }, [blocks]);
  /** Handle selection change. */
  const handleSelectionChange = useCallback(() => {
    const sel = getCurrentSelection();
    setSelection(sel);
    if (sel.blockId) {
      setSelectedBlockId(sel.blockId);
      if (sel.hasSelection) {
        dispatchOfficeWordSelectBlock(sel.blockId);
      } else {
        dispatchOfficeWordSelectLine(sel.blockId);
      }
    }
  }, [getCurrentSelection, setSelection, setSelectedBlockId]);
  /** Get current run formatting from selection or block. */
  const getCurrentRunFormatting = useCallback(() => {
    const sel = selectionRef.current;
    if (sel.hasSelection && sel.blockId) {
      const block = blocks.find((b) => b.id === sel.blockId);
      if (block?.type === "paragraph") {
        const { runs, startRunIndex } = splitRunsForRange(block, sel.startOffset, sel.endOffset);
        return runs[startRunIndex] || block.runs[0];
      }
    }
    const block = blocks.find((b) => b.id === (sel.blockId || selectedBlockId));
    if (block?.type === "paragraph") {
      return block.runs[0];
    }
    return null;
  }, [blocks, selectedBlockId]);
  /** Toggle bold. */
  const toggleBold = useCallback(() => {
    const current = getCurrentRunFormatting();
    if (current) {
      applyRunFormatting({ bold: !current.bold });
    }
  }, [getCurrentRunFormatting, applyRunFormatting]);
  /** Toggle italic. */
  const toggleItalic = useCallback(() => {
    const current = getCurrentRunFormatting();
    if (current) {
      applyRunFormatting({ italic: !current.italic });
    }
  }, [getCurrentRunFormatting, applyRunFormatting]);
  /** Toggle underline. */
  const toggleUnderline = useCallback(() => {
    const current = getCurrentRunFormatting();
    if (current) {
      applyRunFormatting({ underline: !current.underline });
    }
  }, [getCurrentRunFormatting, applyRunFormatting]);
  /** Toggle strikethrough. */
  const toggleStrikethrough = useCallback(() => {
    const current = getCurrentRunFormatting();
    if (current) {
      applyRunFormatting({ strikethrough: !current.strikethrough });
    }
  }, [getCurrentRunFormatting, applyRunFormatting]);
  /** Toggle superscript. */
  const toggleSuperscript = useCallback(() => {
    const current = getCurrentRunFormatting();
    if (current) {
      applyRunFormatting({ superscript: !current.superscript, subscript: false });
    }
  }, [getCurrentRunFormatting, applyRunFormatting]);
  /** Toggle subscript. */
  const toggleSubscript = useCallback(() => {
    const current = getCurrentRunFormatting();
    if (current) {
      applyRunFormatting({ subscript: !current.subscript, superscript: false });
    }
  }, [getCurrentRunFormatting, applyRunFormatting]);
  /** Set alignment. */
  const setAlignment = useCallback(
    (align: "left" | "center" | "right" | "justify") => {
      applyParagraphFormatting({ alignment: align });
    },
    [applyParagraphFormatting],
  );
  /** Set font family. */
  const setFontFamily = useCallback(
    (family: string) => {
      applyRunFormatting({ fontFamily: family });
    },
    [applyRunFormatting],
  );
  /** Set font size. */
  const setFontSize = useCallback(
    (size: number) => {
      applyRunFormatting({ fontSize: size });
    },
    [applyRunFormatting],
  );
  /** Set text color. */
  const setColor = useCallback(
    (color: string) => {
      applyRunFormatting({ color });
    },
    [applyRunFormatting],
  );
  /** Set highlight. */
  const setHighlight = useCallback(
    (highlight: string) => {
      applyRunFormatting({ highlight });
    },
    [applyRunFormatting],
  );
  /** Set line spacing. */
  const setLineSpacing = useCallback(
    (lineSpacing: number, lineSpacingRule: "auto" | "exact" | "atLeast" = "auto") => {
      applyParagraphFormatting({ lineSpacing, lineSpacingRule });
    },
    [applyParagraphFormatting],
  );
  /** Set spacing before. */
  const setSpacingBefore = useCallback(
    (spacingBefore: number) => {
      applyParagraphFormatting({ spacingBefore });
    },
    [applyParagraphFormatting],
  );
  /** Set spacing after. */
  const setSpacingAfter = useCallback(
    (spacingAfter: number) => {
      applyParagraphFormatting({ spacingAfter });
    },
    [applyParagraphFormatting],
  );
  /** Set indent left. */
  const setIndentLeft = useCallback(
    (indentLeft: number) => {
      applyParagraphFormatting({ indentLeft });
    },
    [applyParagraphFormatting],
  );
  /** Set indent right. */
  const setIndentRight = useCallback(
    (indentRight: number) => {
      applyParagraphFormatting({ indentRight });
    },
    [applyParagraphFormatting],
  );
  /** Set first line indent. */
  const setIndentFirstLine = useCallback(
    (indentFirstLine: number) => {
      applyParagraphFormatting({ indentFirstLine });
    },
    [applyParagraphFormatting],
  );
  /** Set style id. */
  const setStyleId = useCallback(
    (styleId: string | null) => {
      applyParagraphFormatting({ styleId });
    },
    [applyParagraphFormatting],
  );
  /** Set outline level. */
  const setOutlineLevel = useCallback(
    (outlineLevel: number | null) => {
      applyParagraphFormatting({ outlineLevel });
    },
    [applyParagraphFormatting],
  );
  /** Set bullet list. */
  const setBulletList = useCallback(
    (enabled: boolean, style?: string) => {
      if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 1 } });
      } else {
        applyParagraphFormatting({ numbering: null });
      }
    },
    [applyParagraphFormatting],
  );
  /** Set number list. */
  const setNumberList = useCallback(
    (enabled: boolean, style?: string) => {
      if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 2 } });
      } else {
        applyParagraphFormatting({ numbering: null });
      }
    },
    [applyParagraphFormatting],
  );
  /** Handle keyboard shortcuts. */
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        justInsertedRef.current = true;
        insertParagraph();
        setTimeout(() => {
          justInsertedRef.current = false;
        }, 100);
        return;
      }
      if (e.key === "Backspace") {
        const sel = window.getSelection();
        if (sel && sel.isCollapsed) {
          const selState = getCurrentSelection();
          if (selState.blockId && selState.startOffset === 0) {
            e.preventDefault();
            const currentBlocks = blocks;
            const currentIndex = currentBlocks.findIndex((b) => b.id === selState.blockId);
            if (currentIndex > 0) {
              const currentBlock = currentBlocks[currentIndex];
              const prevBlock = currentBlocks[currentIndex - 1];
              if (currentBlock.type === "paragraph" && prevBlock.type === "paragraph") {
                const currentText = currentBlock.runs.map((r) => r.text).join("");
                if (currentText.length === 0) {
                  deleteBlock(currentBlock.id);
                  setTimeout(() => {
                    const el = document.querySelector(`[data-block-id="${prevBlock.id}"]`) as HTMLElement;
                    if (el) {
                      el.focus();
                      const range = document.createRange();
                      range.selectNodeContents(el);
                      range.collapse(false);
                      const s = window.getSelection();
                      if (s) {
                        s.removeAllRanges();
                        s.addRange(range);
                      }
                    }
                  }, 0);
                }
              }
            }
          }
        }
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "s") {
          e.preventDefault();
          handleSave();
          return;
        }
        if (e.key === "z" && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
          return;
        }
        if (e.key === "y" || (e.key === "z" && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
          return;
        }
        if (e.key === "b") {
          e.preventDefault();
          toggleBold();
          return;
        }
        if (e.key === "i") {
          e.preventDefault();
          toggleItalic();
          return;
        }
        if (e.key === "u") {
          e.preventDefault();
          toggleUnderline();
          return;
        }
      }
    };
    editor.addEventListener("keydown", handleKeyDown);
    return () => editor.removeEventListener("keydown", handleKeyDown);
  }, [insertParagraph, deleteBlock, handleSave, handleUndo, handleRedo, toggleBold, toggleItalic, toggleUnderline, getCurrentSelection, blocks]);
  /** Track selection changes. */
  useEffect(() => {
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, [handleSelectionChange]);
  /** Track current page based on scroll. */
  const handleScroll = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const scrollTop = el.scrollTop;
    const pageHeight = 960 + 32;
    const page = Math.floor(scrollTop / pageHeight) + 1;
    setCurrentPage(page);
  }, [setCurrentPage]);
  /** Listen to toolbar and shortcut events. */
  useEffect(() => {
    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      switch (e.type) {
        case OFFICE_WORD_EVENTS.UNDO:
          handleUndo();
          break;
        case OFFICE_WORD_EVENTS.REDO:
          handleRedo();
          break;
        case OFFICE_WORD_EVENTS.SAVE:
          handleSave();
          break;
        case OFFICE_WORD_EVENTS.BOLD:
          toggleBold();
          break;
        case OFFICE_WORD_EVENTS.ITALIC:
          toggleItalic();
          break;
        case OFFICE_WORD_EVENTS.UNDERLINE:
          toggleUnderline();
          break;
        case OFFICE_WORD_EVENTS.STRIKETHROUGH:
          toggleStrikethrough();
          break;
        case OFFICE_WORD_EVENTS.SUPERSCRIPT:
          toggleSuperscript();
          break;
        case OFFICE_WORD_EVENTS.SUBSCRIPT:
          toggleSubscript();
          break;
        case OFFICE_WORD_EVENTS.ALIGN:
          if (detail?.alignment) setAlignment(detail.alignment);
          break;
        case OFFICE_WORD_EVENTS.FONT_FAMILY:
          if (detail?.fontFamily) setFontFamily(detail.fontFamily);
          break;
        case OFFICE_WORD_EVENTS.FONT_SIZE:
          if (detail?.fontSize) setFontSize(detail.fontSize);
          break;
        case OFFICE_WORD_EVENTS.COLOR:
          if (detail?.color) setColor(detail.color);
          break;
        case OFFICE_WORD_EVENTS.HIGHLIGHT:
          if (detail?.highlight !== undefined) setHighlight(detail.highlight);
          break;
        case OFFICE_WORD_EVENTS.LINE_SPACING:
          if (detail?.lineSpacing !== undefined) setLineSpacing(detail.lineSpacing, detail?.lineSpacingRule);
          break;
        case OFFICE_WORD_EVENTS.INDENT_CHANGE:
          if (detail?.indentLeft !== undefined) setIndentLeft(detail.indentLeft);
          if (detail?.indentRight !== undefined) setIndentRight(detail.indentRight);
          if (detail?.indentFirstLine !== undefined) setIndentFirstLine(detail.indentFirstLine);
          break;
        case OFFICE_WORD_EVENTS.STYLE_CHANGE:
          if (detail?.styleId !== undefined) setStyleId(detail.styleId);
          if (detail?.outlineLevel !== undefined) setOutlineLevel(detail.outlineLevel);
          break;
        case OFFICE_WORD_EVENTS.BULLET_LIST:
          if (detail?.enabled !== undefined) setBulletList(detail.enabled, detail?.style);
          break;
        case OFFICE_WORD_EVENTS.NUMBER_LIST:
          if (detail?.enabled !== undefined) setNumberList(detail.enabled, detail?.style);
          break;
        case OFFICE_WORD_EVENTS.CLEAR_FORMATTING:
          clearFormatting();
          break;
        case OFFICE_WORD_EVENTS.INSERT_TABLE:
          insertTable();
          break;
        case OFFICE_WORD_EVENTS.INSERT_IMAGE:
          insertImage();
          break;
        case OFFICE_WORD_EVENTS.INSERT_LINK:
          insertLink();
          break;
        case OFFICE_WORD_EVENTS.INSERT_PARAGRAPH:
          insertParagraph();
          break;
        case OFFICE_WORD_EVENTS.DELETE_BLOCK:
          if (detail?.blockId) deleteBlock(detail.blockId);
          break;
        case OFFICE_WORD_EVENTS.ZOOM_CHANGE:
          if (detail?.zoom !== undefined) setZoom(detail.zoom);
          break;
      }
    };
    const events = [
      OFFICE_WORD_EVENTS.UNDO,
      OFFICE_WORD_EVENTS.REDO,
      OFFICE_WORD_EVENTS.SAVE,
      OFFICE_WORD_EVENTS.BOLD,
      OFFICE_WORD_EVENTS.ITALIC,
      OFFICE_WORD_EVENTS.UNDERLINE,
      OFFICE_WORD_EVENTS.STRIKETHROUGH,
      OFFICE_WORD_EVENTS.SUPERSCRIPT,
      OFFICE_WORD_EVENTS.SUBSCRIPT,
      OFFICE_WORD_EVENTS.ALIGN,
      OFFICE_WORD_EVENTS.FONT_FAMILY,
      OFFICE_WORD_EVENTS.FONT_SIZE,
      OFFICE_WORD_EVENTS.COLOR,
      OFFICE_WORD_EVENTS.HIGHLIGHT,
      OFFICE_WORD_EVENTS.LINE_SPACING,
      OFFICE_WORD_EVENTS.INDENT_CHANGE,
      OFFICE_WORD_EVENTS.STYLE_CHANGE,
      OFFICE_WORD_EVENTS.BULLET_LIST,
      OFFICE_WORD_EVENTS.NUMBER_LIST,
      OFFICE_WORD_EVENTS.CLEAR_FORMATTING,
      OFFICE_WORD_EVENTS.INSERT_TABLE,
      OFFICE_WORD_EVENTS.INSERT_IMAGE,
      OFFICE_WORD_EVENTS.INSERT_LINK,
      OFFICE_WORD_EVENTS.INSERT_PARAGRAPH,
      OFFICE_WORD_EVENTS.DELETE_BLOCK,
      OFFICE_WORD_EVENTS.ZOOM_CHANGE,
    ];
    events.forEach((eventName) => window.addEventListener(eventName, handleEvent));
    return () => {
      events.forEach((eventName) => window.removeEventListener(eventName, handleEvent));
    };
  }, [
    handleUndo,
    handleRedo,
    handleSave,
    toggleBold,
    toggleItalic,
    toggleUnderline,
    toggleStrikethrough,
    toggleSuperscript,
    toggleSubscript,
    setAlignment,
    setFontFamily,
    setFontSize,
    setColor,
    setHighlight,
    setLineSpacing,
    setIndentLeft,
    setIndentRight,
    setIndentFirstLine,
    setStyleId,
    setOutlineLevel,
    setBulletList,
    setNumberList,
    clearFormatting,
    insertTable,
    insertImage,
    insertLink,
    insertParagraph,
    deleteBlock,
    setZoom,
  ]);
  if (loading) {
    return <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-tertiary)" }}>{isZh ? "加载中..." : "Loading..."}</div>;
  }
  /** Calculate page width with zoom. */
  const pageWidth = 620 * (zoom / 100);
  const pageHeight = 960 * (zoom / 100);
  /** Render runs with formatting. */
  const renderRuns = (block: WordParagraphBlock) => {
    return block.runs.map((run) => {
      if (run.text.length === 0) return null;
      return (
        <span
          key={run.id}
          data-run-id={run.id}
          style={{
            fontWeight: run.bold ? 700 : 400,
            fontStyle: run.italic ? "italic" : "normal",
            textDecoration: run.underline ? "underline" : run.strikethrough ? "line-through" : "none",
            fontFamily: run.fontFamily,
            fontSize: `${run.fontSize * (zoom / 100)}px`,
            color: run.color,
            background: run.highlight ? run.highlight : "transparent",
            verticalAlign: run.superscript ? "super" : run.subscript ? "sub" : undefined,
          }}
        >
          {run.text}
        </span>
      );
    });
  };
  return (
    <div
      ref={editorRef}
      onScroll={handleScroll}
      style={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        overflowX: "auto",
        background: "var(--bg-tertiary)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: "16px",
        flexWrap: "nowrap",
      }}
    >
      {pages.map((pageBlocks, pageIdx) => (
        <div
          key={pageIdx}
          style={{
            width: `${pageWidth}px`,
            minWidth: `${pageWidth}px`,
            height: `${pageHeight}px`,
            background: "#ffffff",
            boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
            borderRadius: "2px",
            padding: `${64 * (zoom / 100)}px ${72 * (zoom / 100)}px`,
            boxSizing: "border-box",
            color: "#222222",
            fontFamily: isZh ? "'SimSun', serif" : "'Times New Roman', serif",
            fontSize: `${14 * (zoom / 100)}px`,
            lineHeight: 1.8,
            outline: "none",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          {/* Page number indicator */}
          <div
            style={{
              position: "absolute",
              bottom: `${16 * (zoom / 100)}px`,
              left: "50%",
              transform: "translateX(-50%)",
              fontSize: `${12 * (zoom / 100)}px`,
              color: "#888",
            }}
          >
            {pageIdx + 1}
          </div>
          {pageBlocks.map((block) => {
            if (block.type === "paragraph") {
              return (
                <div
                  key={block.id}
                  data-block-id={block.id}
                  contentEditable
                  suppressContentEditableWarning
                  onFocus={() => {
                    setSelectedBlockId(block.id);
                    dispatchOfficeWordSelectLine(block.id);
                  }}
                  onBlur={(e) => {
                    if (justInsertedRef.current) return;
                    const text = e.currentTarget.textContent || "";
                    updateParagraphText(block.id, text);
                  }}
                  onClick={() => {
                    setSelectedBlockId(block.id);
                    dispatchOfficeWordSelectLine(block.id);
                  }}
                  onKeyUp={handleSelectionChange}
                  onMouseUp={handleSelectionChange}
                  style={{
                    textAlign: block.alignment,
                    minHeight: `${1.5 * (zoom / 100)}em`,
                    outline: "none",
                    cursor: "text",
                    marginBottom: `${4 * (zoom / 100)}px`,
                    border: selectedBlockId === block.id ? "1px dashed var(--accent-color)" : "1px solid transparent",
                    padding: `${2 * (zoom / 100)}px ${4 * (zoom / 100)}px`,
                    borderRadius: "2px",
                    lineHeight: block.lineSpacing,
                    paddingLeft: block.indentLeft > 0 ? `${block.indentLeft * (zoom / 100)}px` : undefined,
                    paddingRight: block.indentRight > 0 ? `${block.indentRight * (zoom / 100)}px` : undefined,
                    textIndent: block.indentFirstLine > 0 ? `${block.indentFirstLine * (zoom / 100)}px` : undefined,
                    marginTop: block.spacingBefore > 0 ? `${block.spacingBefore * (zoom / 100)}px` : undefined,
                  }}
                >
                  {block.numbering?.numId === 1 && "• "}
                  {block.numbering?.numId === 2 && `${block.numbering.level + 1}. `}
                  {renderRuns(block)}
                </div>
              );
            }
            return (
              <div
                key={block.id}
                data-block-id={block.id}
                onClick={() => {
                  setSelectedBlockId(block.id);
                  dispatchOfficeWordSelectBlock(block.id);
                }}
                style={{
                  marginBottom: `${8 * (zoom / 100)}px`,
                  border: selectedBlockId === block.id ? "2px solid var(--accent-color)" : "1px solid var(--border-color)",
                  borderRadius: "2px",
                  overflow: "hidden",
                }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: `${15 * (zoom / 100)}px` }}>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => updateTableCell(block.id, ri, ci, e.currentTarget.textContent || "")}
                            style={{
                              border: "1px solid #ccc",
                              padding: `${6 * (zoom / 100)}px ${8 * (zoom / 100)}px`,
                              minWidth: `${60 * (zoom / 100)}px`,
                              outline: "none",
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

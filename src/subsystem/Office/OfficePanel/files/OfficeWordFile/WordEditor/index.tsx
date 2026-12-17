import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createEditor, Transforms, Editor, Element, Text, Descendant, Range } from "slate";
import { Slate, Editable, withReact, ReactEditor } from "slate-react";
import { withHistory } from "slate-history";
import { WordBlock, WordParagraphBlock, WordRun, parseFWordData, blocksToFWord, countStats, createRun, createParagraph, genId, mergeRuns } from "./wordEditorUtils";
import { dispatchOfficeWordDirtyChange, dispatchOfficeWordStatsChange, dispatchOfficeWordStateChange, dispatchOfficeWordSelectBlock, dispatchOfficeWordSelectLine, OFFICE_WORD_EVENTS } from "../../../../WindowEvent/OfficeWordWindowEventManager";
import { officeWordCommands } from "../../../../../../command/Office/files/word";
// Slate custom types
declare module "slate" {
  interface CustomTypes {
    Element: {
      type: "paragraph" | "table";
      alignment?: "left" | "center" | "right" | "justify";
      lineSpacing?: number;
      lineSpacingRule?: "auto" | "exact" | "atLeast";
      spacingBefore?: number;
      spacingAfter?: number;
      indentLeft?: number;
      indentRight?: number;
      indentFirstLine?: number;
      styleId?: string | null;
      outlineLevel?: number | null;
      numbering?: { level: number; numId: number } | null;
      rows?: string[][];
      blockId?: string;
    };
    Text: {
      text: string;
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      strikethrough?: boolean;
      fontFamily?: string;
      fontSize?: number;
      color?: string;
      highlight?: string;
      superscript?: boolean;
      subscript?: boolean;
      runId?: string;
    };
  }
}
// Page dimensions
const PAGE_WIDTH = 620;
const PAGE_HEIGHT = 960;
const PAGE_PADDING_TOP = 64;
const PAGE_PADDING_BOTTOM = 64;
const PAGE_PADDING_LEFT = 72;
const PAGE_PADDING_RIGHT = 72;
const PAGE_CONTENT_HEIGHT = PAGE_HEIGHT - PAGE_PADDING_TOP - PAGE_PADDING_BOTTOM;
const LINE_HEIGHT = 28;
// Render leaf node (text style)
const Leaf = ({ attributes, children, leaf }: any) => {
  return (
    <span
      {...attributes}
      style={{
        fontWeight: leaf.bold ? 700 : 400,
        fontStyle: leaf.italic ? "italic" : "normal",
        textDecoration: leaf.underline ? "underline" : leaf.strikethrough ? "line-through" : "none",
        fontFamily: leaf.fontFamily || "SimSun",
        fontSize: leaf.fontSize ? `${leaf.fontSize}px` : "14px",
        color: leaf.color || "#222222",
        background: leaf.highlight || "transparent",
        verticalAlign: leaf.superscript ? "super" : leaf.subscript ? "sub" : "baseline",
      }}
    >
      {children}
    </span>
  );
};
// Render block element
const ElementComponent = ({ attributes, children, element }: any) => {
  switch (element.type) {
    case "paragraph":
      return (
        <div
          {...attributes}
          data-block-id={element.blockId}
          style={{
            textAlign: element.alignment || "left",
            lineHeight: element.lineSpacing || 1.5,
            paddingLeft: element.indentLeft ? `${element.indentLeft}px` : undefined,
            paddingRight: element.indentRight ? `${element.indentRight}px` : undefined,
            textIndent: element.indentFirstLine ? `${element.indentFirstLine}px` : undefined,
            marginTop: element.spacingBefore ? `${element.spacingBefore}px` : undefined,
            marginBottom: element.spacingAfter ? `${element.spacingAfter}px` : "4px",
            position: "relative",
            minHeight: LINE_HEIGHT,
          }}
        >
          {element.numbering?.numId === 1 && <span contentEditable={false}>• </span>}
          {element.numbering?.numId === 2 && <span contentEditable={false}>{element.numbering.level + 1}. </span>}
          {children}
        </div>
      );
    case "table":
      return (
        <div {...attributes} data-block-id={element.blockId} contentEditable={false} style={{ marginBottom: "8px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {element.rows?.map((row: string[], ri: number) => (
                <tr key={ri}>
                  {row.map((cell: string, ci: number) => (
                    <td key={ci} style={{ border: "1px solid #ccc", padding: "6px 8px", minWidth: "60px" }}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {children}
        </div>
      );
    default:
      return <div {...attributes}>{children}</div>;
  }
};
// Initial empty value
const initialValue: Descendant[] = [
  {
    type: "paragraph",
    children: [{ text: "" }],
  } as any,
];
// WordBlock to Slate
const blocksToSlate = (blocks: WordBlock[]): Descendant[] => {
  if (blocks.length === 0) return initialValue;
  return blocks.map((block) => {
    if (block.type === "paragraph") {
      return {
        type: "paragraph" as const,
        blockId: block.id,
        alignment: block.alignment,
        lineSpacing: block.lineSpacing,
        lineSpacingRule: block.lineSpacingRule,
        spacingBefore: block.spacingBefore,
        spacingAfter: block.spacingAfter,
        indentLeft: block.indentLeft,
        indentRight: block.indentRight,
        indentFirstLine: block.indentFirstLine,
        styleId: block.styleId,
        outlineLevel: block.outlineLevel,
        numbering: block.numbering,
        children: block.runs.map((run) => ({
          text: run.text,
          bold: run.bold,
          italic: run.italic,
          underline: run.underline,
          strikethrough: run.strikethrough,
          fontFamily: run.fontFamily,
          fontSize: run.fontSize,
          color: run.color,
          highlight: run.highlight,
          superscript: run.superscript,
          subscript: run.subscript,
          runId: run.id,
        })),
      };
    } else {
      return {
        type: "table" as const,
        blockId: block.id,
        rows: block.rows,
        children: [{ text: "" }],
      };
    }
  });
};
// Slate to WordBlock
const slateToBlocks = (nodes: Descendant[]): WordBlock[] => {
  return nodes.map((node) => {
    if (Element.isElement(node) && node.type === "paragraph") {
      const paragraphNode = node as any;
      return {
        type: "paragraph" as const,
        id: paragraphNode.blockId || genId(),
        runs: paragraphNode.children.map((child: any) => ({
          id: child.runId || genId(),
          text: child.text,
          bold: child.bold || false,
          italic: child.italic || false,
          underline: child.underline || false,
          strikethrough: child.strikethrough || false,
          fontFamily: child.fontFamily || "SimSun",
          fontSize: child.fontSize || 14,
          color: child.color || "#222222",
          highlight: child.highlight || "",
          superscript: child.superscript || false,
          subscript: child.subscript || false,
        })),
        alignment: paragraphNode.alignment || "left",
        lineSpacing: paragraphNode.lineSpacing || 1.5,
        lineSpacingRule: paragraphNode.lineSpacingRule || "auto",
        spacingBefore: paragraphNode.spacingBefore || 0,
        spacingAfter: paragraphNode.spacingAfter || 0,
        indentLeft: paragraphNode.indentLeft || 0,
        indentRight: paragraphNode.indentRight || 0,
        indentFirstLine: paragraphNode.indentFirstLine || 0,
        styleId: paragraphNode.styleId || null,
        outlineLevel: paragraphNode.outlineLevel || null,
        numbering: paragraphNode.numbering || null,
      };
    } else if (Element.isElement(node) && node.type === "table") {
      const tableNode = node as any;
      return {
        type: "table" as const,
        id: tableNode.blockId || genId(),
        rows: tableNode.rows || [],
      };
    }
    return createParagraph();
  });
};
// Get selected block
const getSelectedBlock = (editor: Editor): Element | null => {
  const matches = Array.from(
    Editor.nodes(editor, {
      match: (n) => Element.isElement(n) && (n.type === "paragraph" || n.type === "table"),
    }),
  );
  return matches.length > 0 ? (matches[0][0] as Element) : null;
};
// Measure text width with a canvas context
let measureCanvas: HTMLCanvasElement | null = null;
const getMeasureContext = (): CanvasRenderingContext2D | null => {
  if (typeof document === "undefined") return null;
  if (!measureCanvas) {
    measureCanvas = document.createElement("canvas");
  }
  return measureCanvas.getContext("2d");
};
const measureTextWidth = (text: string, fontFamily: string, fontSize: number, bold: boolean, italic: boolean): number => {
  const ctx = getMeasureContext();
  if (!ctx) return text.length * fontSize;
  ctx.font = `${italic ? "italic " : ""}${bold ? "700" : "400"} ${fontSize}px ${fontFamily || "SimSun"}`;
  return ctx.measureText(text).width;
};
// Calculate paragraph line count by measuring text width
const getParagraphLineCount = (paragraphBlock: any): number => {
  const children: any[] = paragraphBlock.children || [];
  const lineSpacing = paragraphBlock.lineSpacing || 1.5;
  const spacingBefore = paragraphBlock.spacingBefore || 0;
  const spacingAfter = paragraphBlock.spacingAfter || 0;
  const indentLeft = paragraphBlock.indentLeft || 0;
  const indentRight = paragraphBlock.indentRight || 0;
  const indentFirstLine = paragraphBlock.indentFirstLine || 0;
  const availableWidth = PAGE_WIDTH - PAGE_PADDING_LEFT - PAGE_PADDING_RIGHT - indentLeft - indentRight;
  if (availableWidth <= 0) return 1;
  const runs: { text: string; width: number; fontSize: number }[] = [];
  for (const child of children) {
    const text = child.text || "";
    if (!text) continue;
    const fontSize = child.fontSize || 14;
    const fontFamily = child.fontFamily || "SimSun";
    const bold = !!child.bold;
    const italic = !!child.italic;
    const width = measureTextWidth(text, fontFamily, fontSize, bold, italic);
    runs.push({ text, width, fontSize });
  }
  if (runs.length === 0) return 1;
  let lineCount = 1;
  let currentLineWidth = indentFirstLine;
  let currentLineMaxFontSize = runs[0].fontSize;
  for (const run of runs) {
    if (run.width > availableWidth) {
      const charWidth = run.width / Math.max(run.text.length, 1);
      const charsPerLine = Math.max(Math.floor((availableWidth - currentLineWidth) / charWidth), 1);
      if (currentLineWidth > 0) {
        lineCount += 1;
        currentLineWidth = 0;
        currentLineMaxFontSize = run.fontSize;
      }
      const remainingChars = run.text.length;
      const fullLines = Math.floor(remainingChars / Math.max(Math.floor(availableWidth / charWidth), 1));
      lineCount += fullLines;
      const lastLineChars = remainingChars - fullLines * Math.max(Math.floor(availableWidth / charWidth), 1);
      currentLineWidth = lastLineChars * charWidth;
      currentLineMaxFontSize = run.fontSize;
      continue;
    }
    if (currentLineWidth + run.width > availableWidth) {
      lineCount += 1;
      currentLineWidth = run.width;
      currentLineMaxFontSize = run.fontSize;
    } else {
      currentLineWidth += run.width;
      currentLineMaxFontSize = Math.max(currentLineMaxFontSize, run.fontSize);
    }
  }
  return lineCount;
};
// Calculate block height
const getBlockHeight = (block: Element): number => {
  if (block.type === "paragraph") {
    const paragraphBlock = block as any;
    const lineSpacing = paragraphBlock.lineSpacing || 1.5;
    const spacingBefore = paragraphBlock.spacingBefore || 0;
    const spacingAfter = paragraphBlock.spacingAfter || 0;
    const lineCount = getParagraphLineCount(paragraphBlock);
    const baseLineHeight = 14 * lineSpacing;
    const totalHeight = lineCount * baseLineHeight + spacingBefore + spacingAfter;
    return Math.max(totalHeight, LINE_HEIGHT);
  } else if (block.type === "table") {
    const tableBlock = block as any;
    const rows = tableBlock.rows?.length || 1;
    return rows * LINE_HEIGHT + 8;
  }
  return LINE_HEIGHT;
};
// Group blocks into pages for backend data structure
const groupIntoPages = (blocks: Element[]): Element[][] => {
  const pages: Element[][] = [];
  let currentPage: Element[] = [];
  let currentHeight = 0;
  for (const block of blocks) {
    const blockHeight = getBlockHeight(block);
    if (currentHeight + blockHeight > PAGE_CONTENT_HEIGHT && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      currentHeight = 0;
    }
    currentPage.push(block);
    currentHeight += blockHeight;
  }
  if (currentPage.length > 0) {
    pages.push(currentPage);
  }
  return pages.length > 0 ? pages : [[createParagraph() as any]];
};
// Calculate visual page breaks for single editor rendering
const calculatePageBreaks = (blocks: Element[]): Set<number> => {
  const breakIndices = new Set<number>();
  let currentHeight = 0;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const blockHeight = getBlockHeight(block);
    if (currentHeight + blockHeight > PAGE_CONTENT_HEIGHT && currentHeight > 0) {
      breakIndices.add(i);
      currentHeight = blockHeight;
    } else {
      currentHeight += blockHeight;
    }
  }
  return breakIndices;
};
// Single page editor component
const PageEditor: React.FC<{
  pageBlocks: Element[];
  pageNumber: number;
  scale: number;
  isZh: boolean;
  onChange: (value: Descendant[]) => void;
  onSelectionChange: () => void;
  editor: any;
}> = ({ pageBlocks, pageNumber, scale, isZh, onChange, onSelectionChange, editor }) => {
  const renderElement = useCallback((props: any) => <ElementComponent {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);
  return (
    <div
      style={{
        width: `${PAGE_WIDTH * scale}px`,
        minWidth: `${PAGE_WIDTH * scale}px`,
        height: `${PAGE_HEIGHT * scale}px`,
        background: "#ffffff",
        boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
        borderRadius: "2px",
        padding: `${PAGE_PADDING_TOP * scale}px ${PAGE_PADDING_RIGHT * scale}px ${PAGE_PADDING_BOTTOM * scale}px ${PAGE_PADDING_LEFT * scale}px`,
        boxSizing: "border-box",
        color: "#222222",
        fontFamily: isZh ? "'SimSun', serif" : "'Times New Roman', serif",
        fontSize: `${14 * scale}px`,
        lineHeight: 1.8,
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
          bottom: `${16 * scale}px`,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: `${12 * scale}px`,
          color: "#888",
        }}
      >
        {pageNumber}
      </div>
      <Slate editor={editor} initialValue={pageBlocks as Descendant[]} onChange={onChange}>
        <Editable
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          onSelect={onSelectionChange}
          placeholder={isZh ? "输入文字..." : "Enter text..."}
          style={{
            outline: "none",
            minHeight: "100%",
          }}
        />
      </Slate>
    </div>
  );
};
/** Word editor props. */
export interface WordEditorProps {
  sessionId: string;
  taskId: string;
  fileId: string;
  isZh: boolean;
}
/**
 * Word document editing area with Slate.js.
 */
export const WordEditor: React.FC<WordEditorProps> = ({ sessionId, taskId, fileId, isZh }) => {
  const [pages, setPages] = useState<Element[][]>([initialValue as any]);
  const [loading, setLoading] = useState(true);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const saveTimeoutRef = useRef<number | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const editorsRef = useRef<any[]>([]);
  // Create editors for each page
  const editors = useMemo(() => {
    return pages.map(() => withHistory(withReact(createEditor())));
  }, [pages.length]);
  useEffect(() => {
    editorsRef.current = editors;
  }, [editors]);
  // Load document
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    officeWordCommands
      .getWordData(sessionId, taskId, fileId)
      .then((data) => {
        if (cancelled) return;
        const blocks = parseFWordData(data);
        const slateValue = blocksToSlate(blocks);
        const elements = slateValue.filter((v) => Element.isElement(v)) as Element[];
        const groupedPages = groupIntoPages(elements);
        setPages(groupedPages);
        setLoading(false);
        dispatchOfficeWordDirtyChange(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("[WordEditor] Failed to load document:", err);
        setPages([initialValue as any]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId, taskId, fileId]);
  // Save document
  const saveDocument = useCallback(
    async (blocksToSave: WordBlock[]) => {
      try {
        const wordData = blocksToFWord(blocksToSave);
        await officeWordCommands.saveWordData(sessionId, taskId, fileId, wordData);
        dispatchOfficeWordDirtyChange(false);
      } catch (err) {
        console.error("[WordEditor] Save failed:", err);
      }
    },
    [sessionId, taskId, fileId],
  );
  // Auto save
  const autoSave = useCallback(
    (allBlocks: WordBlock[]) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = window.setTimeout(() => {
        saveDocument(allBlocks);
      }, 800);
    },
    [saveDocument],
  );
  // Handle page change
  const handlePageChange = useCallback(
    (pageIndex: number, newValue: Descendant[]) => {
      setPages((prevPages) => {
        const newPages = [...prevPages];
        newPages[pageIndex] = newValue.filter((v) => Element.isElement(v)) as Element[];
        // Flatten all blocks and regroup
        const allBlocks: WordBlock[] = [];
        for (const page of newPages) {
          const blocks = slateToBlocks(page as Descendant[]);
          allBlocks.push(...blocks);
        }
        // Regroup into pages
        const slateBlocks = blocksToSlate(allBlocks);
        const elements = slateBlocks.filter((v) => Element.isElement(v)) as Element[];
        const groupedPages = groupIntoPages(elements);
        // Auto save
        autoSave(allBlocks);
        // Update stats
        const stats = countStats(allBlocks);
        dispatchOfficeWordStatsChange({
          page: pageIndex + 1,
          totalPages: groupedPages.length,
          wordCount: stats.wordCount,
          charCount: stats.charCount,
        });
        setTimeout(() => {
          const lastPageIndex = groupedPages.length - 1;
          const targetEditor = editorsRef.current[lastPageIndex];
          if (targetEditor) {
            try {
              const point = Editor.end(targetEditor, []);
              Transforms.select(targetEditor, point);
              ReactEditor.focus(targetEditor);
            } catch {
              // ignore focus errors
            }
          }
        }, 0);
        return groupedPages;
      });
    },
    [autoSave],
  );
  // Handle selection change
  const handleSelectionChange = useCallback(
    (pageIndex: number) => {
      const editor = editors[pageIndex];
      if (!editor) return;
      const block = getSelectedBlock(editor);
      if (block && block.blockId) {
        setSelectedBlockId(block.blockId);
        const hasSelection = editor.selection && Range.isExpanded(editor.selection);
        if (hasSelection) {
          dispatchOfficeWordSelectBlock(block.blockId);
        } else {
          dispatchOfficeWordSelectLine(block.blockId);
        }
        dispatchOfficeWordStateChange({
          canUndo: editor.history?.undos?.length > 0,
          canRedo: editor.history?.redos?.length > 0,
          selectedBlock: block,
        });
      }
    },
    [editors],
  );
  // Apply text formatting to current editor
  const applyRunFormatting = useCallback(
    (patch: Partial<Omit<WordRun, "id" | "text">>) => {
      // Apply to all editors (or track current editor)
      for (const editor of editors) {
        const { selection } = editor;
        if (!selection) continue;
        Transforms.setNodes(editor, { ...patch }, { match: (n) => Text.isText(n), split: true });
      }
    },
    [editors],
  );
  // Apply paragraph formatting to current editor
  const applyParagraphFormatting = useCallback(
    (patch: Partial<Omit<WordParagraphBlock, "type" | "id" | "runs">>) => {
      for (const editor of editors) {
        const { selection } = editor;
        if (!selection) continue;
        Transforms.setNodes(editor, { ...patch }, { match: (n) => Element.isElement(n) && n.type === "paragraph" });
      }
    },
    [editors],
  );
  // Toggle bold
  const toggleBold = useCallback(() => {
    for (const editor of editors) {
      const marks = Editor.marks(editor);
      const isBold = marks?.bold as boolean;
      if (isBold) {
        Editor.removeMark(editor, "bold");
      } else {
        Editor.addMark(editor, "bold", true);
      }
    }
  }, [editors]);
  // Toggle italic
  const toggleItalic = useCallback(() => {
    for (const editor of editors) {
      const marks = Editor.marks(editor);
      const isItalic = marks?.italic as boolean;
      if (isItalic) {
        Editor.removeMark(editor, "italic");
      } else {
        Editor.addMark(editor, "italic", true);
      }
    }
  }, [editors]);
  // Toggle underline
  const toggleUnderline = useCallback(() => {
    for (const editor of editors) {
      const marks = Editor.marks(editor);
      const isUnderline = marks?.underline as boolean;
      if (isUnderline) {
        Editor.removeMark(editor, "underline");
      } else {
        Editor.addMark(editor, "underline", true);
      }
    }
  }, [editors]);
  // Toggle strikethrough
  const toggleStrikethrough = useCallback(() => {
    for (const editor of editors) {
      const marks = Editor.marks(editor);
      const isStrikethrough = marks?.strikethrough as boolean;
      if (isStrikethrough) {
        Editor.removeMark(editor, "strikethrough");
      } else {
        Editor.addMark(editor, "strikethrough", true);
      }
    }
  }, [editors]);
  // Toggle superscript
  const toggleSuperscript = useCallback(() => {
    for (const editor of editors) {
      const marks = Editor.marks(editor);
      const isSuperscript = marks?.superscript as boolean;
      if (isSuperscript) {
        Editor.removeMark(editor, "superscript");
      } else {
        Editor.removeMark(editor, "subscript");
        Editor.addMark(editor, "superscript", true);
      }
    }
  }, [editors]);
  // Toggle subscript
  const toggleSubscript = useCallback(() => {
    for (const editor of editors) {
      const marks = Editor.marks(editor);
      const isSubscript = marks?.subscript as boolean;
      if (isSubscript) {
        Editor.removeMark(editor, "subscript");
      } else {
        Editor.removeMark(editor, "superscript");
        Editor.addMark(editor, "subscript", true);
      }
    }
  }, [editors]);
  // Set alignment
  const setAlignment = useCallback(
    (align: "left" | "center" | "right" | "justify") => {
      applyParagraphFormatting({ alignment: align });
    },
    [applyParagraphFormatting],
  );
  // Set font family
  const setFontFamily = useCallback(
    (family: string) => {
      applyRunFormatting({ fontFamily: family });
    },
    [applyRunFormatting],
  );
  // Set font size
  const setFontSize = useCallback(
    (size: number) => {
      applyRunFormatting({ fontSize: size });
    },
    [applyRunFormatting],
  );
  // Set color
  const setColor = useCallback(
    (color: string) => {
      applyRunFormatting({ color });
    },
    [applyRunFormatting],
  );
  // Set highlight
  const setHighlight = useCallback(
    (highlight: string) => {
      applyRunFormatting({ highlight });
    },
    [applyRunFormatting],
  );
  // Set line spacing
  const setLineSpacing = useCallback(
    (lineSpacing: number, lineSpacingRule: "auto" | "exact" | "atLeast" = "auto") => {
      applyParagraphFormatting({ lineSpacing, lineSpacingRule });
    },
    [applyParagraphFormatting],
  );
  // Set spacing before
  const setSpacingBefore = useCallback(
    (spacingBefore: number) => {
      applyParagraphFormatting({ spacingBefore });
    },
    [applyParagraphFormatting],
  );
  // Set spacing after
  const setSpacingAfter = useCallback(
    (spacingAfter: number) => {
      applyParagraphFormatting({ spacingAfter });
    },
    [applyParagraphFormatting],
  );
  // Set indent left
  const setIndentLeft = useCallback(
    (indentLeft: number) => {
      applyParagraphFormatting({ indentLeft });
    },
    [applyParagraphFormatting],
  );
  // Set indent right
  const setIndentRight = useCallback(
    (indentRight: number) => {
      applyParagraphFormatting({ indentRight });
    },
    [applyParagraphFormatting],
  );
  // Set first line indent
  const setIndentFirstLine = useCallback(
    (indentFirstLine: number) => {
      applyParagraphFormatting({ indentFirstLine });
    },
    [applyParagraphFormatting],
  );
  // Set style id
  const setStyleId = useCallback(
    (styleId: string | null) => {
      applyParagraphFormatting({ styleId });
    },
    [applyParagraphFormatting],
  );
  // Set outline level
  const setOutlineLevel = useCallback(
    (outlineLevel: number | null) => {
      applyParagraphFormatting({ outlineLevel });
    },
    [applyParagraphFormatting],
  );
  // Set bullet list
  const setBulletList = useCallback(
    (enabled: boolean) => {
      if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 1 } });
      } else {
        applyParagraphFormatting({ numbering: null });
      }
    },
    [applyParagraphFormatting],
  );
  // Set number list
  const setNumberList = useCallback(
    (enabled: boolean) => {
      if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 2 } });
      } else {
        applyParagraphFormatting({ numbering: null });
      }
    },
    [applyParagraphFormatting],
  );
  // Clear formatting
  const clearFormatting = useCallback(() => {
    const defaultRun = createRun();
    for (const editor of editors) {
      const { selection } = editor;
      if (!selection) continue;
      Transforms.setNodes(
        editor,
        {
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
          fontFamily: defaultRun.fontFamily,
          fontSize: defaultRun.fontSize,
          color: defaultRun.color,
          highlight: "",
          superscript: false,
          subscript: false,
        },
        { match: (n) => Text.isText(n) },
      );
      Transforms.setNodes(
        editor,
        {
          alignment: "left",
          indentLeft: 0,
          indentRight: 0,
          indentFirstLine: 0,
          spacingBefore: 0,
          spacingAfter: 0,
          lineSpacing: 1.5,
          lineSpacingRule: "auto",
          styleId: null,
          outlineLevel: null,
          numbering: null,
        },
        { match: (n) => Element.isElement(n) && n.type === "paragraph" },
      );
    }
  }, [editors]);
  // Insert paragraph
  const insertParagraph = useCallback(() => {
    for (const editor of editors) {
      const { selection } = editor;
      if (!selection) continue;
      Transforms.splitNodes(editor, { always: true });
      Transforms.setNodes(
        editor,
        {
          type: "paragraph",
          alignment: "left",
          indentFirstLine: 0,
          numbering: null,
        },
        { match: (n) => Element.isElement(n) && n.type === "paragraph" },
      );
    }
  }, [editors]);
  // Insert table
  const insertTable = useCallback(() => {
    for (const editor of editors) {
      const { selection } = editor;
      if (!selection) continue;
      const blockId = genId();
      Transforms.insertNodes(editor, {
        type: "table",
        blockId,
        rows: [
          ["", "", ""],
          ["", "", ""],
          ["", "", ""],
        ],
        children: [{ text: "" }],
      });
    }
  }, [editors]);
  // Insert image placeholder
  const insertImage = useCallback(() => {
    for (const editor of editors) {
      Transforms.insertText(editor, "[Image]");
    }
  }, [editors]);
  // Insert link placeholder
  const insertLink = useCallback(() => {
    for (const editor of editors) {
      Transforms.insertText(editor, "[Link]");
      Editor.addMark(editor, "underline", true);
    }
  }, [editors]);
  // Delete block
  const deleteBlock = useCallback(
    (blockId: string) => {
      for (const editor of editors) {
        const matches = Array.from(
          Editor.nodes(editor, {
            at: [],
            match: (n) => Element.isElement(n) && n.blockId === blockId,
          }),
        );
        if (matches.length > 0) {
          const match = matches[0];
          Transforms.removeNodes(editor, { at: match[1] });
        }
      }
    },
    [editors],
  );
  // Undo
  const handleUndo = useCallback(() => {
    for (const editor of editors) {
      editor.undo();
    }
  }, [editors]);
  // Redo
  const handleRedo = useCallback(() => {
    for (const editor of editors) {
      editor.redo();
    }
  }, [editors]);
  // Save
  const handleSave = useCallback(async () => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    const allBlocks: WordBlock[] = [];
    for (const page of pages) {
      const blocks = slateToBlocks(page as Descendant[]);
      allBlocks.push(...blocks);
    }
    await saveDocument(allBlocks);
  }, [pages, saveDocument]);
  // Handle zoom
  const handleZoom = useCallback((newZoom: number) => {
    setZoom(newZoom);
  }, []);
  // Handle wheel for zoom
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -10 : 10;
      const newZoom = Math.max(25, Math.min(400, zoom + delta));
      handleZoom(newZoom);
    },
    [zoom, handleZoom],
  );
  // Attach wheel listener
  useEffect(() => {
    const container = editorRef.current;
    if (!container) return;
    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, [handleWheel]);
  // Listen to toolbar events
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
          if (detail?.enabled !== undefined) setBulletList(detail.enabled);
          break;
        case OFFICE_WORD_EVENTS.NUMBER_LIST:
          if (detail?.enabled !== undefined) setNumberList(detail.enabled);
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
          if (detail?.zoom !== undefined) handleZoom(detail.zoom);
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
    events.forEach((eventName) => {
      window.addEventListener(eventName, handleEvent);
    });
    return () => {
      events.forEach((eventName) => {
        window.removeEventListener(eventName, handleEvent);
      });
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
    handleZoom,
  ]);
  if (loading) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-tertiary)",
        }}
      >
        {isZh ? "加载中..." : "Loading..."}
      </div>
    );
  }
  const scale = zoom / 100;
  return (
    <div
      ref={editorRef}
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
        gap: "16px",
      }}
    >
      {pages.map((pageBlocks, pageIdx) => (
        <PageEditor key={pageIdx} pageBlocks={pageBlocks} pageNumber={pageIdx + 1} scale={scale} isZh={isZh} editor={editors[pageIdx]} onChange={(newValue) => handlePageChange(pageIdx, newValue)} onSelectionChange={() => handleSelectionChange(pageIdx)} />
      ))}
    </div>
  );
};
export default WordEditor;

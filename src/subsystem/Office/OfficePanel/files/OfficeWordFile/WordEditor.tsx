import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { officeWordCommands } from "../../../../../command/Office/files/word";
import { dispatchOfficeWordDirtyChange, dispatchOfficeWordStatsChange, dispatchOfficeWordStateChange, OFFICE_WORD_EVENTS } from "../../../OfficeWindowEventManager";
/** Word block types. */
type WordParagraphBlock = {
  type: "paragraph";
  id: string;
  text: string;
  alignment: "left" | "center" | "right" | "justify";
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  fontFamily: string;
  fontSize: number;
  color: string;
  highlight: string;
  superscript: boolean;
  subscript: boolean;
  lineSpacing: number;
  lineSpacingRule: "auto" | "exact" | "atLeast";
  spacingBefore: number;
  spacingAfter: number;
  indentLeft: number;
  indentRight: number;
  indentFirstLine: number;
  styleId: string | null;
  outlineLevel: number | null;
  numbering: { level: number; numId: number } | null;
};
type WordTableBlock = { type: "table"; id: string; rows: string[][] };
type WordBlock = WordParagraphBlock | WordTableBlock;
/** Word editor props. */
export interface WordEditorProps {
  sessionId: string;
  taskId: string;
  fileId: string;
  isZh: boolean;
}
/** Generate a unique id. */
function genId(): string {
  return `block_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
/** Default block factory. */
function createParagraph(): WordParagraphBlock {
  return {
    type: "paragraph",
    id: genId(),
    text: "",
    alignment: "left",
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    fontFamily: "SimSun",
    fontSize: 14,
    color: "#222222",
    highlight: "",
    superscript: false,
    subscript: false,
    lineSpacing: 1.5,
    lineSpacingRule: "auto",
    spacingBefore: 0,
    spacingAfter: 0,
    indentLeft: 0,
    indentRight: 0,
    indentFirstLine: 0,
    styleId: null,
    outlineLevel: null,
    numbering: null,
  };
}
/** Count words and chars in blocks. */
function countStats(blocks: WordBlock[]): { wordCount: number; charCount: number } {
  let wordCount = 0;
  let charCount = 0;
  for (const b of blocks) {
    if (b.type === "paragraph") {
      const text = b.text.trim();
      if (text) {
        wordCount += text.split(/\s+/).length;
        charCount += text.length;
      }
    } else {
      for (const row of b.rows) {
        for (const cell of row) {
          const text = cell.trim();
          if (text) {
            wordCount += text.split(/\s+/).length;
            charCount += text.length;
          }
        }
      }
    }
  }
  return { wordCount, charCount };
}
/** Convert blocks to FWord structure for saving. */
function blocksToFWord(blocks: WordBlock[]): any {
  const fBlocks = blocks.map((b) => {
    if (b.type === "paragraph") {
      const alignmentMap: Record<string, string> = {
        left: "Left",
        center: "Center",
        right: "Right",
        justify: "Justify",
      };
      const lineSpacingRuleMap: Record<string, string> = {
        auto: "Auto",
        exact: "Exact",
        atLeast: "AtLeast",
      };
      return {
        Paragraph: {
          runs: b.text
            ? [
                {
                  text: b.text,
                  properties: {
                    bold: b.bold,
                    italic: b.italic,
                    underline: b.underline,
                    strike: b.strikethrough,
                    font_family: b.fontFamily,
                    size: b.fontSize * 2,
                    color: b.color.replace("#", ""),
                    highlight: b.highlight || null,
                    superscript: b.superscript,
                    subscript: b.subscript,
                  },
                  raw_xml: null,
                },
              ]
            : [],
          properties: {
            alignment: alignmentMap[b.alignment] || "Left",
            indent_left: b.indentLeft > 0 ? b.indentLeft : null,
            indent_right: b.indentRight > 0 ? b.indentRight : null,
            indent_first_line: b.indentFirstLine > 0 ? b.indentFirstLine : null,
            spacing_before: b.spacingBefore > 0 ? b.spacingBefore : null,
            spacing_after: b.spacingAfter > 0 ? b.spacingAfter : null,
            line_spacing: b.lineSpacing > 0 ? Math.round(b.lineSpacing * 240) : null,
            line_spacing_rule: lineSpacingRuleMap[b.lineSpacingRule] || "Auto",
            style_id: b.styleId,
            outline_level: b.outlineLevel,
            numbering: b.numbering,
          },
          hyperlinks: [],
          raw_xml: null,
        },
      };
    }
    return {
      Table: {
        rows: b.rows.map((r) => ({
          cells: r.map((c) => ({
            grid_span: 1,
            vertical_merge: null,
            properties: {},
            paragraphs: c ? [{ runs: [{ text: c, properties: {}, raw_xml: null }], properties: {}, hyperlinks: [], raw_xml: null }] : [],
            tables: [],
          })),
          properties: {},
          raw_xml: null,
        })),
        properties: {},
        grid_columns: [],
        raw_xml: null,
      },
    };
  });
  return {
    package: { main_part: "", parts: [] },
    body: { blocks: fBlocks },
    styles: { styles: {}, default_run_properties: null, default_paragraph_properties: null, raw_xml: null },
    numbering: { abstract_nums: {}, nums: {} },
    settings: {
      default_tab_stop: null,
      even_and_odd_headers: null,
      mirror_margins: null,
      track_changes: null,
      document_protection: null,
      compat_mode: null,
      theme_font_language: null,
      decimal_symbol: null,
      list_separator: null,
      raw_xml: null,
    },
    section: {
      page_width: null,
      page_height: null,
      orientation: null,
      margin_top: null,
      margin_bottom: null,
      margin_left: null,
      margin_right: null,
      header_margin: null,
      footer_margin: null,
      gutter: null,
      section_type: null,
      column_count: null,
      column_spacing: null,
      title_page: null,
      even_and_odd_headers: null,
      line_numbering: null,
      page_number_format: null,
      page_number_start: null,
      raw_xml: null,
    },
    dirty: false,
  };
}
/**
 * Word document editing area with contentEditable blocks and pagination.
 */
export const WordEditor: React.FC<WordEditorProps> = ({ sessionId, taskId, fileId, isZh }) => {
  const [blocks, setBlocks] = useState<WordBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const editorRef = useRef<HTMLDivElement>(null);
  const undoStackRef = useRef<WordBlock[][]>([]);
  const redoStackRef = useRef<WordBlock[][]>([]);
  const saveTimeoutRef = useRef<number | null>(null);
  const blocksRef = useRef<WordBlock[]>([]);
  blocksRef.current = blocks;
  /** Load document data from backend. */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    officeWordCommands
      .getWordData(sessionId, taskId, fileId)
      .then((data) => {
        if (cancelled) return;
        const loadedBlocks: WordBlock[] = [];
        if (data?.body?.blocks) {
          for (const block of data.body.blocks) {
            if (block.Paragraph) {
              const text = (block.Paragraph.runs || []).map((r: any) => r.text || "").join("");
              const props = block.Paragraph.properties || {};
              const runProps = (block.Paragraph.runs || [])[0]?.properties || {};
              const lineSpacingRuleMap: Record<string, "auto" | "exact" | "atLeast"> = {
                Auto: "auto",
                Exact: "exact",
                AtLeast: "atLeast",
              };
              loadedBlocks.push({
                type: "paragraph",
                id: genId(),
                text,
                alignment: (props.alignment || "left").toLowerCase(),
                bold: runProps.bold || false,
                italic: runProps.italic || false,
                underline: runProps.underline || false,
                strikethrough: runProps.strike || false,
                fontFamily: runProps.font_family || "SimSun",
                fontSize: runProps.size ? runProps.size / 2 : 14,
                color: runProps.color ? `#${runProps.color}` : "#222222",
                highlight: runProps.highlight || "",
                superscript: runProps.superscript || false,
                subscript: runProps.subscript || false,
                lineSpacing: props.line_spacing ? props.line_spacing / 240 : 1.5,
                lineSpacingRule: lineSpacingRuleMap[props.line_spacing_rule] || "auto",
                spacingBefore: props.spacing_before || 0,
                spacingAfter: props.spacing_after || 0,
                indentLeft: props.indent_left || 0,
                indentRight: props.indent_right || 0,
                indentFirstLine: props.indent_first_line || 0,
                styleId: props.style_id || null,
                outlineLevel: props.outline_level || null,
                numbering: props.numbering || null,
              });
            } else if (block.Table) {
              const rows = (block.Table.rows || []).map((r: any) => (r.cells || []).map((c: any) => (c.paragraphs || []).map((p: any) => (p.runs || []).map((run: any) => run.text || "").join("")).join(" ")));
              loadedBlocks.push({ type: "table", id: genId(), rows });
            }
          }
        }
        if (loadedBlocks.length === 0) {
          loadedBlocks.push(createParagraph());
        }
        setBlocks(loadedBlocks);
        setLoading(false);
        dispatchOfficeWordDirtyChange(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("[WordEditor] Failed to load document:", err);
        setBlocks([createParagraph()]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId, taskId, fileId]);
  /** Save document to backend. */
  const saveDocument = useCallback(
    async (blocksToSave: WordBlock[]) => {
      try {
        const wordData = blocksToFWord(blocksToSave);
        console.log("[WordEditor] Saving document:", { blocksCount: blocksToSave.length, firstBlock: blocksToSave[0] });
        await officeWordCommands.saveWordData(sessionId, taskId, fileId, wordData);
        console.log("[WordEditor] Save successful");
        dispatchOfficeWordDirtyChange(false);
      } catch (err) {
        console.error("[WordEditor] Save failed:", err);
      }
    },
    [sessionId, taskId, fileId],
  );
  /** Auto-save with debounce. */
  const autoSave = useCallback(
    (blocksToSave: WordBlock[]) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = window.setTimeout(() => {
        saveDocument(blocksToSave);
      }, 800);
    },
    [saveDocument],
  );
  /** Push current state to undo stack. */
  const pushUndo = useCallback(() => {
    undoStackRef.current.push([...blocksRef.current]);
    if (undoStackRef.current.length > 50) undoStackRef.current.shift();
    redoStackRef.current = [];
    dispatchOfficeWordDirtyChange(true);
  }, []);
  /** Group blocks into pages. */
  const pages = useMemo(() => {
    const result: WordBlock[][] = [];
    let currentPageBlocks: WordBlock[] = [];
    let currentHeight = 0;
    const pageContentHeight = 832;
    for (const b of blocks) {
      const blockHeight = b.type === "paragraph" ? 28 : b.rows.length * 28 + 8;
      if (currentHeight + blockHeight > pageContentHeight && currentPageBlocks.length > 0) {
        result.push(currentPageBlocks);
        currentPageBlocks = [];
        currentHeight = 0;
      }
      currentPageBlocks.push(b);
      currentHeight += blockHeight;
    }
    if (currentPageBlocks.length > 0) {
      result.push(currentPageBlocks);
    }
    return result.length > 0 ? result : [[]];
  }, [blocks]);
  /** Update stats. */
  useEffect(() => {
    const stats = countStats(blocks);
    const totalPages = pages.length;
    dispatchOfficeWordStatsChange({ page: currentPage, totalPages, wordCount: stats.wordCount, charCount: stats.charCount });
  }, [blocks, currentPage, pages]);
  /** Dispatch state change for toolbar sync. */
  useEffect(() => {
    const currentBlock = blocks.find((b) => b.id === selectedBlockId);
    dispatchOfficeWordStateChange({
      canUndo: undoStackRef.current.length > 0,
      canRedo: redoStackRef.current.length > 0,
      selectedBlock: currentBlock || null,
    });
  }, [blocks, selectedBlockId]);
  /** Undo. */
  const handleUndo = useCallback(() => {
    const prev = undoStackRef.current.pop();
    if (prev) {
      redoStackRef.current.push([...blocksRef.current]);
      setBlocks(prev);
      dispatchOfficeWordDirtyChange(true);
      autoSave(prev);
    }
  }, [autoSave]);
  /** Redo. */
  const handleRedo = useCallback(() => {
    const next = redoStackRef.current.pop();
    if (next) {
      undoStackRef.current.push([...blocksRef.current]);
      setBlocks(next);
      dispatchOfficeWordDirtyChange(true);
      autoSave(next);
    }
  }, [autoSave]);
  /** Get target block ids: selected blocks or current cursor block. */
  const getTargetBlockIds = useCallback((): string[] => {
    if (selectedBlockId) {
      return [selectedBlockId];
    }
    if (blocksRef.current.length > 0) {
      return [blocksRef.current[0].id];
    }
    return [];
  }, [selectedBlockId]);
  /** Apply run formatting to target blocks. */
  const applyRunFormatting = useCallback(
    (patch: Partial<Omit<WordParagraphBlock, "type" | "id">>) => {
      const targetIds = getTargetBlockIds();
      if (targetIds.length === 0) return;
      pushUndo();
      const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
        if (b.type !== "paragraph") return b;
        if (!targetIds.includes(b.id)) return b;
        const updated: WordParagraphBlock = { ...b, ...patch };
        return updated;
      });
      setBlocks(newBlocks);
      autoSave(newBlocks);
    },
    [getTargetBlockIds, pushUndo, autoSave],
  );
  /** Apply paragraph formatting to target blocks. */
  const applyParagraphFormatting = useCallback(
    (patch: Partial<Omit<WordParagraphBlock, "type" | "id">>) => {
      const targetIds = getTargetBlockIds();
      if (targetIds.length === 0) return;
      pushUndo();
      const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
        if (b.type !== "paragraph") return b;
        if (!targetIds.includes(b.id)) return b;
        const updated: WordParagraphBlock = { ...b, ...patch };
        return updated;
      });
      setBlocks(newBlocks);
      autoSave(newBlocks);
    },
    [getTargetBlockIds, pushUndo, autoSave],
  );
  /** Toggle bold. */
  const toggleBold = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    const current = blocksRef.current.find((b) => b.id === targetIds[0]);
    if (current?.type === "paragraph") {
      applyRunFormatting({ bold: !current.bold });
    }
  }, [getTargetBlockIds, applyRunFormatting]);
  /** Toggle italic. */
  const toggleItalic = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    const current = blocksRef.current.find((b) => b.id === targetIds[0]);
    if (current?.type === "paragraph") {
      applyRunFormatting({ italic: !current.italic });
    }
  }, [getTargetBlockIds, applyRunFormatting]);
  /** Toggle underline. */
  const toggleUnderline = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    const current = blocksRef.current.find((b) => b.id === targetIds[0]);
    if (current?.type === "paragraph") {
      applyRunFormatting({ underline: !current.underline });
    }
  }, [getTargetBlockIds, applyRunFormatting]);
  /** Toggle strikethrough. */
  const toggleStrikethrough = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    const current = blocksRef.current.find((b) => b.id === targetIds[0]);
    if (current?.type === "paragraph") {
      applyRunFormatting({ strikethrough: !current.strikethrough });
    }
  }, [getTargetBlockIds, applyRunFormatting]);
  /** Toggle superscript. */
  const toggleSuperscript = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    const current = blocksRef.current.find((b) => b.id === targetIds[0]);
    if (current?.type === "paragraph") {
      applyRunFormatting({ superscript: !current.superscript, subscript: false });
    }
  }, [getTargetBlockIds, applyRunFormatting]);
  /** Toggle subscript. */
  const toggleSubscript = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    const current = blocksRef.current.find((b) => b.id === targetIds[0]);
    if (current?.type === "paragraph") {
      applyRunFormatting({ subscript: !current.subscript, superscript: false });
    }
  }, [getTargetBlockIds, applyRunFormatting]);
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
    (enabled: boolean) => {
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
    (enabled: boolean) => {
      if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 2 } });
      } else {
        applyParagraphFormatting({ numbering: null });
      }
    },
    [applyParagraphFormatting],
  );
  /** Clear formatting. */
  const clearFormatting = useCallback(() => {
    const targetIds = getTargetBlockIds();
    if (targetIds.length === 0) return;
    pushUndo();
    const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
      if (b.type !== "paragraph") return b;
      if (!targetIds.includes(b.id)) return b;
      const updated: WordParagraphBlock = {
        ...b,
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
        fontFamily: "SimSun",
        fontSize: 14,
        color: "#222222",
        highlight: "",
        superscript: false,
        subscript: false,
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
      };
      return updated;
    });
    setBlocks(newBlocks);
    autoSave(newBlocks);
  }, [getTargetBlockIds, pushUndo, autoSave]);
  /** Update paragraph text. */
  const updateParagraphText = useCallback(
    (id: string, text: string) => {
      pushUndo();
      const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
        if (b.type === "paragraph" && b.id === id) {
          const updated: WordParagraphBlock = { ...b, text };
          return updated;
        }
        return b;
      });
      setBlocks(newBlocks);
      autoSave(newBlocks);
    },
    [pushUndo, autoSave],
  );
  /** Insert a new paragraph after the selected block. */
  const insertParagraph = useCallback(() => {
    pushUndo();
    const newBlock = createParagraph();
    const newBlocks: WordBlock[] = (() => {
      const idx = blocksRef.current.findIndex((b) => b.id === selectedBlockId);
      if (idx >= 0) {
        const next = [...blocksRef.current];
        next.splice(idx + 1, 0, newBlock);
        return next;
      }
      return [...blocksRef.current, newBlock];
    })();
    setBlocks(newBlocks);
    setSelectedBlockId(newBlock.id);
    autoSave(newBlocks);
    setTimeout(() => {
      const el = document.querySelector(`[data-block-id="${newBlock.id}"]`) as HTMLElement;
      if (el) {
        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    }, 50);
  }, [selectedBlockId, pushUndo, autoSave]);
  /** Insert a table. */
  const insertTable = useCallback(() => {
    pushUndo();
    const newBlock: WordTableBlock = {
      type: "table",
      id: genId(),
      rows: [
        ["", "", ""],
        ["", "", ""],
        ["", "", ""],
      ],
    };
    const newBlocks: WordBlock[] = (() => {
      const idx = blocksRef.current.findIndex((b) => b.id === selectedBlockId);
      if (idx >= 0) {
        const next = [...blocksRef.current];
        next.splice(idx + 1, 0, newBlock);
        return next;
      }
      return [...blocksRef.current, newBlock];
    })();
    setBlocks(newBlocks);
    setSelectedBlockId(newBlock.id);
    autoSave(newBlocks);
  }, [selectedBlockId, pushUndo, autoSave]);
  /** Update table cell. */
  const updateTableCell = useCallback(
    (blockId: string, rowIdx: number, colIdx: number, value: string) => {
      pushUndo();
      const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
        if (b.type === "table" && b.id === blockId) {
          const newRows = b.rows.map((r, ri) => r.map((c, ci) => (ri === rowIdx && ci === colIdx ? value : c)));
          const updated: WordTableBlock = { ...b, rows: newRows };
          return updated;
        }
        return b;
      });
      setBlocks(newBlocks);
      autoSave(newBlocks);
    },
    [pushUndo, autoSave],
  );
  /** Delete a block. */
  const deleteBlock = useCallback(
    (id: string) => {
      pushUndo();
      const newBlocks: WordBlock[] = blocksRef.current.filter((b) => b.id !== id);
      if (newBlocks.length === 0) {
        newBlocks.push(createParagraph());
      }
      setBlocks(newBlocks);
      autoSave(newBlocks);
    },
    [pushUndo, autoSave],
  );
  /** Manual save. */
  const handleSave = useCallback(async () => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    await saveDocument(blocksRef.current);
  }, [saveDocument]);
  /** Insert image placeholder. */
  const insertImage = useCallback(() => {
    pushUndo();
    const newBlock = createParagraph();
    newBlock.text = "[Image]";
    const newBlocks: WordBlock[] = [...blocksRef.current, newBlock];
    setBlocks(newBlocks);
    autoSave(newBlocks);
  }, [pushUndo, autoSave]);
  /** Insert link placeholder. */
  const insertLink = useCallback(() => {
    pushUndo();
    const newBlock = createParagraph();
    newBlock.text = "[Link]";
    newBlock.underline = true;
    const newBlocks: WordBlock[] = [...blocksRef.current, newBlock];
    setBlocks(newBlocks);
    autoSave(newBlocks);
  }, [pushUndo, autoSave]);
  /** Handle keyboard shortcuts. */
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        insertParagraph();
        return;
      }
      if (e.key === "Backspace") {
        const sel = window.getSelection();
        if (sel && sel.isCollapsed) {
          const node = sel.anchorNode;
          if (node && node.textContent === "") {
            e.preventDefault();
            if (selectedBlockId) deleteBlock(selectedBlockId);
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
  }, [insertParagraph, deleteBlock, selectedBlockId, handleSave, handleUndo, handleRedo, toggleBold, toggleItalic, toggleUnderline]);
  /** Track current page based on scroll. */
  const handleScroll = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const scrollTop = el.scrollTop;
    const pageHeight = 960 + 32;
    const page = Math.floor(scrollTop / pageHeight) + 1;
    setCurrentPage(page);
  }, []);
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
  ]);
  if (loading) {
    return <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-tertiary)" }}>{isZh ? "加载中..." : "Loading..."}</div>;
  }
  /** Calculate page width with zoom. */
  const pageWidth = 620 * (zoom / 100);
  const pageHeight = 960 * (zoom / 100);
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
                  onFocus={() => setSelectedBlockId(block.id)}
                  onBlur={(e) => updateParagraphText(block.id, e.currentTarget.textContent || "")}
                  onClick={() => setSelectedBlockId(block.id)}
                  style={{
                    textAlign: block.alignment,
                    fontWeight: block.bold ? 700 : 400,
                    fontStyle: block.italic ? "italic" : "normal",
                    textDecoration: block.underline ? "underline" : block.strikethrough ? "line-through" : "none",
                    fontFamily: block.fontFamily,
                    fontSize: `${block.fontSize * (zoom / 100)}px`,
                    color: block.color,
                    background: block.highlight ? block.highlight : "transparent",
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
                    verticalAlign: block.superscript ? "super" : block.subscript ? "sub" : undefined,
                  }}
                >
                  {block.numbering?.numId === 1 && "• "}
                  {block.numbering?.numId === 2 && `${block.numbering.level + 1}. `}
                  {block.text}
                </div>
              );
            }
            return (
              <div
                key={block.id}
                data-block-id={block.id}
                onClick={() => setSelectedBlockId(block.id)}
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

/** Run-level formatting. */
export interface WordRun {
  id: string;
  text: string;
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
}
/** Paragraph block with runs. */
export interface WordParagraphBlock {
  type: "paragraph";
  id: string;
  runs: WordRun[];
  alignment: "left" | "center" | "right" | "justify";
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
}
/** Table block. */
export interface WordTableBlock {
  type: "table";
  id: string;
  rows: string[][];
}
export type WordBlock = WordParagraphBlock | WordTableBlock;
/** Selection state. */
export interface SelectionState {
  blockId: string | null;
  runId: string | null;
  startOffset: number;
  endOffset: number;
  hasSelection: boolean;
  selectedText: string;
}
/** Generate a unique id. */
export function genId(): string {
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
/** Create a default run. */
export function createRun(text: string = ""): WordRun {
  return {
    id: genId(),
    text,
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
  };
}
/** Create a default paragraph. */
export function createParagraph(): WordParagraphBlock {
  return {
    type: "paragraph",
    id: genId(),
    runs: [createRun()],
    alignment: "left",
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
/** Get the text content of a paragraph. */
export function getParagraphText(block: WordParagraphBlock): string {
  return block.runs.map((r) => r.text).join("");
}
/** Count words and chars in blocks. */
export function countStats(blocks: WordBlock[]): { wordCount: number; charCount: number } {
  let wordCount = 0;
  let charCount = 0;
  for (const b of blocks) {
    if (b.type === "paragraph") {
      const text = getParagraphText(b).trim();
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
/** Split runs at the given range and return new runs array. */
export function splitRunsForRange(
  block: WordParagraphBlock,
  startOffset: number,
  endOffset: number,
): { runs: WordRun[]; startRunIndex: number; endRunIndex: number } {
  const newRuns: WordRun[] = [];
  let currentOffset = 0;
  let startRunIndex = -1;
  let endRunIndex = -1;
  for (const run of block.runs) {
    const runStart = currentOffset;
    const runEnd = currentOffset + run.text.length;
    if (runEnd <= startOffset || runStart >= endOffset) {
      newRuns.push({ ...run });
    } else {
      if (runStart < startOffset) {
        newRuns.push({ ...run, id: genId(), text: run.text.substring(0, startOffset - runStart) });
      }
      const selStart = Math.max(startOffset, runStart);
      const selEnd = Math.min(endOffset, runEnd);
      if (selStart < selEnd) {
        startRunIndex = startRunIndex === -1 ? newRuns.length : startRunIndex;
        newRuns.push({ ...run, id: genId(), text: run.text.substring(selStart - runStart, selEnd - runStart) });
        endRunIndex = newRuns.length - 1;
      }
      if (runEnd > endOffset) {
        newRuns.push({ ...run, id: genId(), text: run.text.substring(endOffset - runStart) });
      }
    }
    currentOffset = runEnd;
  }
  if (startRunIndex === -1) startRunIndex = 0;
  if (endRunIndex === -1) endRunIndex = startRunIndex;
  return { runs: newRuns, startRunIndex, endRunIndex };
}
/** Merge adjacent runs with identical formatting. */
export function mergeRuns(runs: WordRun[]): WordRun[] {
  const merged: WordRun[] = [];
  for (const run of runs) {
    if (run.text.length === 0) continue;
    const last = merged[merged.length - 1];
    if (
      last &&
      last.bold === run.bold &&
      last.italic === run.italic &&
      last.underline === run.underline &&
      last.strikethrough === run.strikethrough &&
      last.fontFamily === run.fontFamily &&
      last.fontSize === run.fontSize &&
      last.color === run.color &&
      last.highlight === run.highlight &&
      last.superscript === run.superscript &&
      last.subscript === run.subscript
    ) {
      last.text += run.text;
    } else {
      merged.push({ ...run });
    }
  }
  if (merged.length === 0) {
    merged.push(createRun());
  }
  return merged;
}
/** Convert blocks to FWord structure for saving. */
export function blocksToFWord(blocks: WordBlock[]): any {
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
          runs: b.runs
            .filter((r) => r.text.length > 0)
            .map((r) => ({
              text: r.text,
              properties: {
                bold: r.bold,
                italic: r.italic,
                underline: r.underline,
                strike: r.strikethrough,
                font_family: r.fontFamily,
                size: r.fontSize * 2,
                color: r.color.replace("#", ""),
                highlight: r.highlight || null,
                superscript: r.superscript,
                subscript: r.subscript,
              },
              raw_xml: null,
            })),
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
/** Parse FWord data from backend into blocks. */
export function parseFWordData(data: any): WordBlock[] {
  const loadedBlocks: WordBlock[] = [];
  if (data?.body?.blocks) {
    for (const block of data.body.blocks) {
      if (block.Paragraph) {
        const props = block.Paragraph.properties || {};
        const lineSpacingRuleMap: Record<string, "auto" | "exact" | "atLeast"> = {
          Auto: "auto",
          Exact: "exact",
          AtLeast: "atLeast",
        };
        const runs: WordRun[] = (block.Paragraph.runs || []).map((r: any) => ({
          id: genId(),
          text: r.text || "",
          bold: r.properties?.bold || false,
          italic: r.properties?.italic || false,
          underline: r.properties?.underline || false,
          strikethrough: r.properties?.strike || false,
          fontFamily: r.properties?.font_family || "SimSun",
          fontSize: r.properties?.size ? r.properties.size / 2 : 14,
          color: r.properties?.color ? `#${r.properties.color}` : "#222222",
          highlight: r.properties?.highlight || "",
          superscript: r.properties?.superscript || false,
          subscript: r.properties?.subscript || false,
        }));
        loadedBlocks.push({
          type: "paragraph",
          id: genId(),
          runs: runs.length > 0 ? runs : [createRun()],
          alignment: (props.alignment || "left").toLowerCase(),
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
        const rows = (block.Table.rows || []).map((r: any) =>
          (r.cells || []).map((c: any) =>
            (c.paragraphs || []).map((p: any) => (p.runs || []).map((run: any) => run.text || "").join("")).join(" "),
          ),
        );
        loadedBlocks.push({ type: "table", id: genId(), rows });
      }
    }
  }
  if (loadedBlocks.length === 0) {
    loadedBlocks.push(createParagraph());
  }
  return loadedBlocks;
}
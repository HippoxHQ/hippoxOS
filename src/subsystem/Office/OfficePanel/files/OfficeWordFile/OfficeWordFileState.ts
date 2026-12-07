/** Paragraph alignment values. */
export type ParagraphAlignment = "left" | "center" | "right" | "justify";
/** Page orientation. */
export type PageOrientation = "portrait" | "landscape";
/** A single run of text with uniform formatting. */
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
/** A paragraph block in the document. */
export interface WordParagraphBlock {
    type: "paragraph";
    id: string;
    runs: WordRun[];
    alignment: ParagraphAlignment;
    indentLeft: number;
    indentRight: number;
    indentFirstLine: number;
    spacingBefore: number;
    spacingAfter: number;
    lineSpacing: number;
    lineSpacingRule: "auto" | "exact" | "atLeast";
    styleId: string | null;
    outlineLevel: number | null;
    numbering: { level: number; numId: number } | null;
}
/** A table block in the document. */
export interface WordTableBlock {
    type: "table";
    id: string;
    rows: string[][];
}
/** Union of all block types. */
export type WordBlock = WordParagraphBlock | WordTableBlock;
/** Page setup settings. */
export interface WordPageSetup {
    marginTop: number;
    marginBottom: number;
    marginLeft: number;
    marginRight: number;
    orientation: PageOrientation;
    paperSize: string;
}
/** Current selection state in the editor. */
export interface WordSelectionState {
    anchorBlockId: string | null;
    focusBlockId: string | null;
    anchorOffset: number;
    focusOffset: number;
    hasSelection: boolean;
    selectedText: string;
    currentBlockId: string | null;
    currentRunId: string | null;
}
/** Current editor state for a Word file. */
export interface OfficeWordFileState {
    blocks: WordBlock[];
    selection: WordSelectionState;
    dirty: boolean;
    zoom: number;
    currentPage: number;
    totalPages: number;
    wordCount: number;
    charCount: number;
    canUndo: boolean;
    canRedo: boolean;
    activeTab: string;
    pageSetup: WordPageSetup;
    /** Current text color for toolbar display. */
    currentColor: string;
    /** Current highlight color for toolbar display. */
    currentHighlight: string;
    /** Current font family for toolbar display. */
    currentFontFamily: string;
    /** Current font size for toolbar display. */
    currentFontSize: number;
    /** Current alignment for toolbar display. */
    currentAlignment: ParagraphAlignment;
    /** Current bold state. */
    currentBold: boolean;
    /** Current italic state. */
    currentItalic: boolean;
    /** Current underline state. */
    currentUnderline: boolean;
    /** Current strikethrough state. */
    currentStrikethrough: boolean;
    /** Current superscript state. */
    currentSuperscript: boolean;
    /** Current subscript state. */
    currentSubscript: boolean;
    /** Current line spacing. */
    currentLineSpacing: number;
    /** Current line spacing rule. */
    currentLineSpacingRule: "auto" | "exact" | "atLeast";
    /** Current spacing before paragraph. */
    currentSpacingBefore: number;
    /** Current spacing after paragraph. */
    currentSpacingAfter: number;
    /** Current indent left. */
    currentIndentLeft: number;
    /** Current indent right. */
    currentIndentRight: number;
    /** Current first line indent. */
    currentIndentFirstLine: number;
    /** Current style id. */
    currentStyleId: string | null;
    /** Current outline level. */
    currentOutlineLevel: number | null;
    /** Whether the current block has bullet list. */
    currentBulletList: boolean;
    /** Whether the current block has number list. */
    currentNumberList: boolean;
}
/** Generate a unique id. */
function genId(): string {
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
/** Create a default paragraph block. */
export function createParagraphBlock(): WordParagraphBlock {
    return {
        type: "paragraph",
        id: genId(),
        runs: [createRun()],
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
}
/** Create a default table block. */
export function createTableBlock(rows: number = 3, cols: number = 3): WordTableBlock {
    return {
        type: "table",
        id: genId(),
        rows: Array.from({ length: rows }, () => Array.from({ length: cols }, () => "")),
    };
}
/** Default selection state. */
function createDefaultSelection(): WordSelectionState {
    return {
        anchorBlockId: null,
        focusBlockId: null,
        anchorOffset: 0,
        focusOffset: 0,
        hasSelection: false,
        selectedText: "",
        currentBlockId: null,
        currentRunId: null,
    };
}
/** Default page setup factory. */
function createDefaultPageSetup(): WordPageSetup {
    return {
        marginTop: 72,
        marginBottom: 72,
        marginLeft: 72,
        marginRight: 72,
        orientation: "portrait",
        paperSize: "A4",
    };
}
/** Default state factory. */
function createDefaultState(): OfficeWordFileState {
    return {
        blocks: [createParagraphBlock()],
        selection: createDefaultSelection(),
        dirty: false,
        zoom: 100,
        currentPage: 1,
        totalPages: 1,
        wordCount: 0,
        charCount: 0,
        canUndo: false,
        canRedo: false,
        activeTab: "home",
        pageSetup: createDefaultPageSetup(),
        currentColor: "#222222",
        currentHighlight: "",
        currentFontFamily: "SimSun",
        currentFontSize: 14,
        currentAlignment: "left",
        currentBold: false,
        currentItalic: false,
        currentUnderline: false,
        currentStrikethrough: false,
        currentSuperscript: false,
        currentSubscript: false,
        currentLineSpacing: 1.5,
        currentLineSpacingRule: "auto",
        currentSpacingBefore: 0,
        currentSpacingAfter: 0,
        currentIndentLeft: 0,
        currentIndentRight: 0,
        currentIndentFirstLine: 0,
        currentStyleId: null,
        currentOutlineLevel: null,
        currentBulletList: false,
        currentNumberList: false,
    };
}
/** Get the plain text of a paragraph block. */
export function getParagraphText(block: WordParagraphBlock): string {
    return block.runs.map((r) => r.text).join("");
}
/** Get the plain text of any block. */
export function getBlockText(block: WordBlock): string {
    if (block.type === "paragraph") return getParagraphText(block);
    return block.rows.map((r) => r.join(" ")).join("\n");
}
/** State change listeners. */
type StateListener = (state: OfficeWordFileState) => void;
/** List of registered listeners. */
const listeners: StateListener[] = [];
/** The current state instance. */
let currentState: OfficeWordFileState = createDefaultState();
/** Undo stack. */
const undoStack: OfficeWordFileState[] = [];
/** Redo stack. */
const redoStack: OfficeWordFileState[] = [];
/** Maximum undo depth. */
const MAX_UNDO_DEPTH = 50;
/** Flag to prevent recursive notifications. */
let isNotifying = false;
/** Notify all listeners of a state change. */
function notifyListeners(): void {
    if (isNotifying) return;
    isNotifying = true;
    try {
        for (const listener of listeners) {
            listener(currentState);
        }
    } finally {
        isNotifying = false;
    }
}
/** Push current state onto the undo stack. */
function pushUndo(): void {
    undoStack.push(JSON.parse(JSON.stringify(currentState)));
    if (undoStack.length > MAX_UNDO_DEPTH) undoStack.shift();
    redoStack.length = 0;
    currentState.canUndo = true;
    currentState.canRedo = false;
}
/** Update the state and notify listeners. */
function setState(patch: Partial<OfficeWordFileState>): void {
    currentState = { ...currentState, ...patch };
    notifyListeners();
}
/** Get the current state (read-only reference). */
export function getWordFileState(): Readonly<OfficeWordFileState> {
    return currentState;
}
/** Subscribe to state changes. Returns an unsubscribe function. */
export function subscribeWordFileState(listener: StateListener): () => void {
    listeners.push(listener);
    return () => {
        const idx = listeners.indexOf(listener);
        if (idx >= 0) listeners.splice(idx, 1);
    };
}
/** Replace the entire state (used when loading a document). */
export function replaceWordFileState(state: OfficeWordFileState): void {
    currentState = state;
    undoStack.length = 0;
    redoStack.length = 0;
    notifyListeners();
}
/** Reset state to defaults. */
export function resetWordFileState(): void {
    currentState = createDefaultState();
    undoStack.length = 0;
    redoStack.length = 0;
    notifyListeners();
}
/** Set the currently active ribbon tab. */
export function setActiveTab(tab: string): void {
    setState({ activeTab: tab });
}
/** Set the current selection state. */
export function setSelection(selection: Partial<WordSelectionState>): void {
    setState({ selection: { ...currentState.selection, ...selection } });
    updateCurrentFormattingFromBlock();
}
/** Update current formatting states from the current block. */
function updateCurrentFormattingFromBlock(): void {
    const currentBlock = getCurrentBlock();
    if (currentBlock?.type === "paragraph" && currentBlock.runs.length > 0) {
        const firstRun = currentBlock.runs[0];
        setState({
            currentColor: firstRun.color,
            currentHighlight: firstRun.highlight,
            currentFontFamily: firstRun.fontFamily,
            currentFontSize: firstRun.fontSize,
            currentAlignment: currentBlock.alignment,
            currentBold: firstRun.bold,
            currentItalic: firstRun.italic,
            currentUnderline: firstRun.underline,
            currentStrikethrough: firstRun.strikethrough,
            currentSuperscript: firstRun.superscript,
            currentSubscript: firstRun.subscript,
            currentLineSpacing: currentBlock.lineSpacing,
            currentLineSpacingRule: currentBlock.lineSpacingRule,
            currentSpacingBefore: currentBlock.spacingBefore,
            currentSpacingAfter: currentBlock.spacingAfter,
            currentIndentLeft: currentBlock.indentLeft,
            currentIndentRight: currentBlock.indentRight,
            currentIndentFirstLine: currentBlock.indentFirstLine,
            currentStyleId: currentBlock.styleId,
            currentOutlineLevel: currentBlock.outlineLevel,
            currentBulletList: currentBlock.numbering !== null && currentBlock.numbering.numId === 1,
            currentNumberList: currentBlock.numbering !== null && currentBlock.numbering.numId === 2,
        });
    }
}
/** Set the current block list. */
export function setBlocks(blocks: WordBlock[]): void {
    pushUndo();
    setState({ blocks, dirty: true });
}
/** Set zoom level. */
export function setZoom(zoom: number): void {
    setState({ zoom });
}
/** Set dirty flag. */
export function setDirty(dirty: boolean): void {
    setState({ dirty });
}
/** Set stats (page, word count, etc.). */
export function setStats(stats: { currentPage: number; totalPages: number; wordCount: number; charCount: number }): void {
    const { currentPage, totalPages, wordCount, charCount } = stats;
    if (
        currentState.currentPage !== currentPage ||
        currentState.totalPages !== totalPages ||
        currentState.wordCount !== wordCount ||
        currentState.charCount !== charCount
    ) {
        setState({ currentPage, totalPages, wordCount, charCount });
    }
}
/** Set page setup. */
export function setPageSetup(pageSetup: Partial<WordPageSetup>): void {
    setState({ pageSetup: { ...currentState.pageSetup, ...pageSetup }, dirty: true });
}
/** Update current formatting states after applying formatting. */
function updateCurrentFormatting(patch: Partial<WordRun> | Partial<WordParagraphBlock>): void {
    const updates: Partial<OfficeWordFileState> = {};
    if ("color" in patch) updates.currentColor = patch.color as string;
    if ("highlight" in patch) updates.currentHighlight = patch.highlight as string;
    if ("fontFamily" in patch) updates.currentFontFamily = patch.fontFamily as string;
    if ("fontSize" in patch) updates.currentFontSize = patch.fontSize as number;
    if ("alignment" in patch) updates.currentAlignment = patch.alignment as ParagraphAlignment;
    if ("bold" in patch) updates.currentBold = patch.bold as boolean;
    if ("italic" in patch) updates.currentItalic = patch.italic as boolean;
    if ("underline" in patch) updates.currentUnderline = patch.underline as boolean;
    if ("strikethrough" in patch) updates.currentStrikethrough = patch.strikethrough as boolean;
    if ("superscript" in patch) updates.currentSuperscript = patch.superscript as boolean;
    if ("subscript" in patch) updates.currentSubscript = patch.subscript as boolean;
    if ("lineSpacing" in patch) updates.currentLineSpacing = patch.lineSpacing as number;
    if ("lineSpacingRule" in patch) updates.currentLineSpacingRule = patch.lineSpacingRule as "auto" | "exact" | "atLeast";
    if ("spacingBefore" in patch) updates.currentSpacingBefore = patch.spacingBefore as number;
    if ("spacingAfter" in patch) updates.currentSpacingAfter = patch.spacingAfter as number;
    if ("indentLeft" in patch) updates.currentIndentLeft = patch.indentLeft as number;
    if ("indentRight" in patch) updates.currentIndentRight = patch.indentRight as number;
    if ("indentFirstLine" in patch) updates.currentIndentFirstLine = patch.indentFirstLine as number;
    if ("styleId" in patch) updates.currentStyleId = patch.styleId as string | null;
    if ("outlineLevel" in patch) updates.currentOutlineLevel = patch.outlineLevel as number | null;
    if ("numbering" in patch) {
        const num = patch.numbering as { level: number; numId: number } | null;
        updates.currentBulletList = num !== null && num.numId === 1;
        updates.currentNumberList = num !== null && num.numId === 2;
    }
    if (Object.keys(updates).length > 0) {
        setState(updates);
    }
}
/** Perform undo. */
export function undo(): boolean {
    const prev = undoStack.pop();
    if (!prev) return false;
    redoStack.push(JSON.parse(JSON.stringify(currentState)));
    currentState = prev;
    currentState.canUndo = undoStack.length > 0;
    currentState.canRedo = true;
    notifyListeners();
    return true;
}
/** Perform redo. */
export function redo(): boolean {
    const next = redoStack.pop();
    if (!next) return false;
    undoStack.push(JSON.parse(JSON.stringify(currentState)));
    currentState = next;
    currentState.canUndo = true;
    currentState.canRedo = redoStack.length > 0;
    notifyListeners();
    return true;
}
/** Get the currently selected blocks. */
export function getSelectedBlocks(): WordBlock[] {
    const { anchorBlockId, focusBlockId } = currentState.selection;
    if (!anchorBlockId || !focusBlockId) {
        const currentId = currentState.selection.currentBlockId;
        if (!currentId) return [];
        return currentState.blocks.filter((b) => b.id === currentId);
    }
    const anchorIdx = currentState.blocks.findIndex((b) => b.id === anchorBlockId);
    const focusIdx = currentState.blocks.findIndex((b) => b.id === focusBlockId);
    if (anchorIdx < 0 || focusIdx < 0) return [];
    const start = Math.min(anchorIdx, focusIdx);
    const end = Math.max(anchorIdx, focusIdx);
    return currentState.blocks.slice(start, end + 1);
}
/** Get the current block (where the cursor is). */
export function getCurrentBlock(): WordBlock | null {
    const id = currentState.selection.currentBlockId;
    if (!id) return null;
    return currentState.blocks.find((b) => b.id === id) ?? null;
}
/** Apply a formatting patch to the currently selected runs. */
export function applyRunFormatting(patch: Partial<WordRun>): void {
    const selectedBlocks = getSelectedBlocks();
    if (selectedBlocks.length === 0) return;
    pushUndo();
    const newBlocks: WordBlock[] = currentState.blocks.map((block) => {
        if (block.type !== "paragraph") return block;
        const isSelected = selectedBlocks.some((sb) => sb.id === block.id);
        if (!isSelected) return block;
        const updatedBlock: WordParagraphBlock = {
            ...block,
            runs: block.runs.map((run) => ({ ...run, ...patch })),
        };
        return updatedBlock;
    });
    setState({ blocks: newBlocks, dirty: true });
    updateCurrentFormatting(patch);
}
/** Apply a paragraph formatting patch to the currently selected blocks. */
export function applyParagraphFormatting(patch: Partial<WordParagraphBlock>): void {
    const selectedBlocks = getSelectedBlocks();
    if (selectedBlocks.length === 0) return;
    pushUndo();
    const newBlocks: WordBlock[] = currentState.blocks.map((block) => {
        if (block.type !== "paragraph") return block;
        const isSelected = selectedBlocks.some((sb) => sb.id === block.id);
        if (!isSelected) return block;
        const updatedBlock: WordParagraphBlock = { ...block, ...patch };
        return updatedBlock;
    });
    setState({ blocks: newBlocks, dirty: true });
    updateCurrentFormatting(patch);
}
/** Toggle bold on the current selection. */
export function toggleBold(): void {
    const current = getCurrentBlock();
    if (current?.type === "paragraph" && current.runs.length > 0) {
        const newBold = !current.runs[0].bold;
        applyRunFormatting({ bold: newBold });
    }
}
/** Toggle italic on the current selection. */
export function toggleItalic(): void {
    const current = getCurrentBlock();
    if (current?.type === "paragraph" && current.runs.length > 0) {
        const newItalic = !current.runs[0].italic;
        applyRunFormatting({ italic: newItalic });
    }
}
/** Toggle underline on the current selection. */
export function toggleUnderline(): void {
    const current = getCurrentBlock();
    if (current?.type === "paragraph" && current.runs.length > 0) {
        const newUnderline = !current.runs[0].underline;
        applyRunFormatting({ underline: newUnderline });
    }
}
/** Toggle strikethrough on the current selection. */
export function toggleStrikethrough(): void {
    const current = getCurrentBlock();
    if (current?.type === "paragraph" && current.runs.length > 0) {
        const newStrike = !current.runs[0].strikethrough;
        applyRunFormatting({ strikethrough: newStrike });
    }
}
/** Toggle superscript on the current selection. */
export function toggleSuperscript(): void {
    const current = getCurrentBlock();
    if (current?.type === "paragraph" && current.runs.length > 0) {
        const newVal = !current.runs[0].superscript;
        applyRunFormatting({ superscript: newVal, subscript: false });
    }
}
/** Toggle subscript on the current selection. */
export function toggleSubscript(): void {
    const current = getCurrentBlock();
    if (current?.type === "paragraph" && current.runs.length > 0) {
        const newVal = !current.runs[0].subscript;
        applyRunFormatting({ subscript: newVal, superscript: false });
    }
}
/** Set alignment on the current selection. */
export function setAlignment(alignment: ParagraphAlignment): void {
    applyParagraphFormatting({ alignment });
}
/** Set font family on the current selection. */
export function setFontFamily(fontFamily: string): void {
    applyRunFormatting({ fontFamily });
}
/** Set font size on the current selection. */
export function setFontSize(fontSize: number): void {
    applyRunFormatting({ fontSize });
}
/** Set text color on the current selection. */
export function setColor(color: string): void {
    applyRunFormatting({ color });
}
/** Set highlight on the current selection. */
export function setHighlight(highlight: string): void {
    applyRunFormatting({ highlight });
}
/** Set line spacing on the current selection. */
export function setLineSpacing(lineSpacing: number, lineSpacingRule: "auto" | "exact" | "atLeast" = "auto"): void {
    applyParagraphFormatting({ lineSpacing, lineSpacingRule });
}
/** Set spacing before on the current selection. */
export function setSpacingBefore(spacingBefore: number): void {
    applyParagraphFormatting({ spacingBefore });
}
/** Set spacing after on the current selection. */
export function setSpacingAfter(spacingAfter: number): void {
    applyParagraphFormatting({ spacingAfter });
}
/** Set indent left on the current selection. */
export function setIndentLeft(indentLeft: number): void {
    applyParagraphFormatting({ indentLeft });
}
/** Set indent right on the current selection. */
export function setIndentRight(indentRight: number): void {
    applyParagraphFormatting({ indentRight });
}
/** Set first line indent on the current selection. */
export function setIndentFirstLine(indentFirstLine: number): void {
    applyParagraphFormatting({ indentFirstLine });
}
/** Set style on the current selection. */
export function setStyleId(styleId: string | null): void {
    applyParagraphFormatting({ styleId });
}
/** Set outline level on the current selection. */
export function setOutlineLevel(outlineLevel: number | null): void {
    applyParagraphFormatting({ outlineLevel });
}
/** Set bullet list on the current selection. */
export function setBulletList(enabled: boolean): void {
    if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 1 } });
    } else {
        applyParagraphFormatting({ numbering: null });
    }
}
/** Set number list on the current selection. */
export function setNumberList(enabled: boolean): void {
    if (enabled) {
        applyParagraphFormatting({ numbering: { level: 0, numId: 2 } });
    } else {
        applyParagraphFormatting({ numbering: null });
    }
}
/** Clear formatting on the current selection. */
export function clearFormatting(): void {
    const selectedBlocks = getSelectedBlocks();
    if (selectedBlocks.length === 0) return;
    pushUndo();
    const defaultRun = createRun();
    const newBlocks: WordBlock[] = currentState.blocks.map((block) => {
        if (block.type !== "paragraph") return block;
        const isSelected = selectedBlocks.some((sb) => sb.id === block.id);
        if (!isSelected) return block;
        const updatedBlock: WordParagraphBlock = {
            ...block,
            runs: block.runs.map((run) => ({
                ...run,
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
            })),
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
        return updatedBlock;
    });
    setState({ blocks: newBlocks, dirty: true });
    updateCurrentFormatting({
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
    });
}
/** Insert a new paragraph after the current block. */
export function insertParagraph(): void {
    pushUndo();
    const newBlock = createParagraphBlock();
    const currentId = currentState.selection.currentBlockId;
    const idx = currentId ? currentState.blocks.findIndex((b) => b.id === currentId) : -1;
    const newBlocks: WordBlock[] = [...currentState.blocks];
    if (idx >= 0) {
        newBlocks.splice(idx + 1, 0, newBlock);
    } else {
        newBlocks.push(newBlock);
    }
    setState({
        blocks: newBlocks,
        dirty: true,
        selection: {
            ...currentState.selection,
            currentBlockId: newBlock.id,
            currentRunId: newBlock.runs[0]?.id ?? null,
            anchorBlockId: newBlock.id,
            focusBlockId: newBlock.id,
            anchorOffset: 0,
            focusOffset: 0,
            hasSelection: false,
            selectedText: "",
        },
    });
}
/** Insert a table after the current block. */
export function insertTable(rows: number = 3, cols: number = 3): void {
    pushUndo();
    const newBlock = createTableBlock(rows, cols);
    const currentId = currentState.selection.currentBlockId;
    const idx = currentId ? currentState.blocks.findIndex((b) => b.id === currentId) : -1;
    const newBlocks: WordBlock[] = [...currentState.blocks];
    if (idx >= 0) {
        newBlocks.splice(idx + 1, 0, newBlock);
    } else {
        newBlocks.push(newBlock);
    }
    setState({
        blocks: newBlocks,
        dirty: true,
        selection: {
            ...currentState.selection,
            currentBlockId: newBlock.id,
            currentRunId: null,
            anchorBlockId: newBlock.id,
            focusBlockId: newBlock.id,
            anchorOffset: 0,
            focusOffset: 0,
            hasSelection: false,
            selectedText: "",
        },
    });
}
/** Insert an image placeholder. */
export function insertImage(): void {
    pushUndo();
    const newBlock = createParagraphBlock();
    newBlock.runs[0].text = "[Image]";
    const newBlocks: WordBlock[] = [...currentState.blocks, newBlock];
    setState({ blocks: newBlocks, dirty: true });
}
/** Insert a link placeholder. */
export function insertLink(): void {
    pushUndo();
    const newBlock = createParagraphBlock();
    newBlock.runs[0].text = "[Link]";
    newBlock.runs[0].underline = true;
    const newBlocks: WordBlock[] = [...currentState.blocks, newBlock];
    setState({ blocks: newBlocks, dirty: true });
}
/** Delete the current block. */
export function deleteCurrentBlock(): void {
    const currentId = currentState.selection.currentBlockId;
    if (!currentId) return;
    pushUndo();
    const newBlocks: WordBlock[] = currentState.blocks.filter((b) => b.id !== currentId);
    if (newBlocks.length === 0) {
        newBlocks.push(createParagraphBlock());
    }
    const nextBlock = newBlocks[Math.max(0, newBlocks.findIndex((b) => b.id === currentId) - 1)] ?? newBlocks[0];
    setState({
        blocks: newBlocks,
        dirty: true,
        selection: {
            ...currentState.selection,
            currentBlockId: nextBlock.id,
            currentRunId: nextBlock.type === "paragraph" ? nextBlock.runs[0]?.id ?? null : null,
            anchorBlockId: nextBlock.id,
            focusBlockId: nextBlock.id,
            anchorOffset: 0,
            focusOffset: 0,
            hasSelection: false,
            selectedText: "",
        },
    });
}
/** Update the text of a specific paragraph block. */
export function updateParagraphText(blockId: string, text: string): void {
    pushUndo();
    const newBlocks: WordBlock[] = currentState.blocks.map((block) => {
        if (block.type !== "paragraph" || block.id !== blockId) return block;
        const existingProps = block.runs[0] ?? createRun();
        const updatedBlock: WordParagraphBlock = {
            ...block,
            runs: [{ ...existingProps, id: existingProps.id, text }],
        };
        return updatedBlock;
    });
    setState({ blocks: newBlocks, dirty: true });
}
/** Update a table cell. */
export function updateTableCell(blockId: string, rowIdx: number, colIdx: number, value: string): void {
    pushUndo();
    const newBlocks: WordBlock[] = currentState.blocks.map((block) => {
        if (block.type !== "table" || block.id !== blockId) return block;
        const newRows = block.rows.map((r, ri) => r.map((c, ci) => (ri === rowIdx && ci === colIdx ? value : c)));
        const updatedBlock: WordTableBlock = { ...block, rows: newRows };
        return updatedBlock;
    });
    setState({ blocks: newBlocks, dirty: true });
}
/** Count words and characters in the current blocks. */
export function countStats(): { wordCount: number; charCount: number } {
    let wordCount = 0;
    let charCount = 0;
    for (const block of currentState.blocks) {
        const text = getBlockText(block).trim();
        if (text) {
            wordCount += text.split(/\s+/).length;
            charCount += text.length;
        }
    }
    return { wordCount, charCount };
}
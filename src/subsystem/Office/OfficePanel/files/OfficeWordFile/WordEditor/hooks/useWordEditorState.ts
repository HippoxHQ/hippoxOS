import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { officeWordCommands } from "../../../../../../../command/Office/files/word";
import { WordBlock, SelectionState, WordRun, WordParagraphBlock, parseFWordData, createParagraph, blocksToFWord, countStats, splitRunsForRange, mergeRuns, getParagraphText, createRun, WordTableBlock, genId } from "../wordEditorUtils";
import { dispatchOfficeWordDirtyChange, dispatchOfficeWordStatsChange, dispatchOfficeWordStateChange } from "../../../../../WindowEvent/OfficeWordWindowEventManager";
/** Hook return type. */
export interface UseWordEditorStateReturn {
    blocks: WordBlock[];
    loading: boolean;
    selectedBlockId: string | null;
    selection: SelectionState;
    currentPage: number;
    zoom: number;
    pages: WordBlock[][];
    setSelectedBlockId: (id: string | null) => void;
    setSelection: (sel: SelectionState) => void;
    setZoom: (zoom: number) => void;
    setCurrentPage: (page: number) => void;
    pushUndo: () => void;
    autoSave: (blocksToSave: WordBlock[]) => void;
    handleSave: () => Promise<void>;
    handleUndo: () => void;
    handleRedo: () => void;
    applyRunFormatting: (patch: Partial<Omit<WordRun, "id" | "text">>) => void;
    applyParagraphFormatting: (patch: Partial<Omit<WordParagraphBlock, "type" | "id" | "runs">>) => void;
    updateParagraphText: (id: string, text: string) => void;
    mergeParagraphWithPrevious: (id: string) => void;
    splitParagraphAtOffset: (id: string, offset: number) => void;
    insertParagraph: () => void;
    insertTable: () => void;
    insertImage: () => void;
    insertLink: () => void;
    updateTableCell: (blockId: string, rowIdx: number, colIdx: number, value: string) => void;
    deleteBlock: (id: string) => void;
    clearFormatting: () => void;
}
/** Word editor state hook. */
export function useWordEditorState(sessionId: string, taskId: string, fileId: string): UseWordEditorStateReturn {
    const [blocks, setBlocks] = useState<WordBlock[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [selection, setSelection] = useState<SelectionState>({
        blockId: null,
        runId: null,
        startOffset: 0,
        endOffset: 0,
        hasSelection: false,
        selectedText: "",
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [zoom, setZoom] = useState(100);
    const undoStackRef = useRef<WordBlock[][]>([]);
    const redoStackRef = useRef<WordBlock[][]>([]);
    const saveTimeoutRef = useRef<number | null>(null);
    const blocksRef = useRef<WordBlock[]>([]);
    blocksRef.current = blocks;
    const selectionRef = useRef<SelectionState>(selection);
    selectionRef.current = selection;
    /** Load document data from backend. */
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        officeWordCommands
            .getWordData(sessionId, taskId, fileId)
            .then((data) => {
                if (cancelled) return;
                const loadedBlocks = parseFWordData(data);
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
                await officeWordCommands.saveWordData(sessionId, taskId, fileId, wordData);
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
        undoStackRef.current.push(JSON.parse(JSON.stringify(blocksRef.current)));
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
            redoStackRef.current.push(JSON.parse(JSON.stringify(blocksRef.current)));
            setBlocks(prev);
            dispatchOfficeWordDirtyChange(true);
            autoSave(prev);
        }
    }, [autoSave]);
    /** Redo. */
    const handleRedo = useCallback(() => {
        const next = redoStackRef.current.pop();
        if (next) {
            undoStackRef.current.push(JSON.parse(JSON.stringify(blocksRef.current)));
            setBlocks(next);
            dispatchOfficeWordDirtyChange(true);
            autoSave(next);
        }
    }, [autoSave]);
    /** Manual save. */
    const handleSave = useCallback(async () => {
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        await saveDocument(blocksRef.current);
    }, [saveDocument]);
    /** Apply run formatting to selection or entire block. */
    const applyRunFormatting = useCallback(
        (patch: Partial<Omit<WordRun, "id" | "text">>) => {
            const sel = selectionRef.current;
            pushUndo();
            if (sel.hasSelection && sel.blockId) {
                const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
                    if (b.type !== "paragraph" || b.id !== sel.blockId) return b;
                    const { runs, startRunIndex, endRunIndex } = splitRunsForRange(b, sel.startOffset, sel.endOffset);
                    for (let i = startRunIndex; i <= endRunIndex; i++) {
                        if (i < runs.length) {
                            runs[i] = { ...runs[i], ...patch };
                        }
                    }
                    const merged = mergeRuns(runs);
                    return { ...b, runs: merged };
                });
                setBlocks(newBlocks);
                autoSave(newBlocks);
            } else if (sel.blockId) {
                const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
                    if (b.type !== "paragraph" || b.id !== sel.blockId) return b;
                    const updatedRuns = b.runs.map((r) => ({ ...r, ...patch }));
                    return { ...b, runs: updatedRuns };
                });
                setBlocks(newBlocks);
                autoSave(newBlocks);
            }
        },
        [pushUndo, autoSave],
    );
    /** Apply paragraph formatting to block. */
    const applyParagraphFormatting = useCallback(
        (patch: Partial<Omit<WordParagraphBlock, "type" | "id" | "runs">>) => {
            const sel = selectionRef.current;
            const targetId = sel.blockId || selectedBlockId;
            if (!targetId) return;
            pushUndo();
            const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
                if (b.type !== "paragraph" || b.id !== targetId) return b;
                return { ...b, ...patch };
            });
            setBlocks(newBlocks);
            autoSave(newBlocks);
        },
        [selectedBlockId, pushUndo, autoSave],
    );
    /** Update paragraph text from contentEditable. */
    const updateParagraphText = useCallback(
        (id: string, newText: string) => {
            const block = blocksRef.current.find((b) => b.id === id);
            if (!block || block.type !== "paragraph") return;
            const oldText = getParagraphText(block);
            if (oldText === newText) return;
            pushUndo();
            const firstRun = block.runs[0] || createRun();
            const updated: WordParagraphBlock = {
                ...block,
                runs: [{ ...firstRun, text: newText }],
            };
            const newBlocks: WordBlock[] = blocksRef.current.map((b) => (b.id === id ? updated : b));
            setBlocks(newBlocks);
            autoSave(newBlocks);
        },
        [pushUndo, autoSave],
    );
    /** Merge current paragraph into previous paragraph. */
    const mergeParagraphWithPrevious = useCallback(
        (id: string) => {
            const currentBlocks = blocksRef.current;
            const currentIndex = currentBlocks.findIndex((b) => b.id === id);
            if (currentIndex <= 0) return;
            const currentBlock = currentBlocks[currentIndex];
            const prevBlock = currentBlocks[currentIndex - 1];
            if (currentBlock.type !== "paragraph" || prevBlock.type !== "paragraph") return;
            pushUndo();
            const prevText = getParagraphText(prevBlock);
            const currentText = getParagraphText(currentBlock);
            const lastRun = prevBlock.runs[prevBlock.runs.length - 1] || createRun();
            const mergedRuns = [
                ...prevBlock.runs.slice(0, Math.max(0, prevBlock.runs.length - 1)),
                { ...lastRun, text: lastRun.text + currentText },
            ];
            const mergedBlock: WordParagraphBlock = {
                ...prevBlock,
                runs: mergeRuns(mergedRuns),
            };
            const newBlocks: WordBlock[] = [
                ...currentBlocks.slice(0, currentIndex - 1),
                mergedBlock,
                ...currentBlocks.slice(currentIndex + 1),
            ];
            setBlocks(newBlocks);
            setSelectedBlockId(mergedBlock.id);
            autoSave(newBlocks);
            requestAnimationFrame(() => {
                const el = document.querySelector(`[data-block-id="${mergedBlock.id}"]`) as HTMLElement;
                if (el) {
                    el.focus();
                    const range = document.createRange();
                    const textNodes: Text[] = [];
                    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
                    let node = walker.nextNode();
                    while (node) {
                        textNodes.push(node as Text);
                        node = walker.nextNode();
                    }
                    let remaining = prevText.length;
                    let targetNode: Node | null = null;
                    let targetOffset = 0;
                    for (const textNode of textNodes) {
                        const len = textNode.textContent?.length ?? 0;
                        if (remaining <= len) {
                            targetNode = textNode;
                            targetOffset = remaining;
                            break;
                        }
                        remaining -= len;
                    }
                    if (targetNode) {
                        range.setStart(targetNode, targetOffset);
                        range.collapse(true);
                        const sel = window.getSelection();
                        if (sel) {
                            sel.removeAllRanges();
                            sel.addRange(range);
                        }
                    }
                }
            });
        },
        [pushUndo, autoSave],
    );
    /** Split paragraph at the given offset, moving right-side text to a new paragraph below. */
    const splitParagraphAtOffset = useCallback(
        (id: string, offset: number) => {
            const currentBlocks = blocksRef.current;
            const currentIndex = currentBlocks.findIndex((b) => b.id === id);
            if (currentIndex < 0) return;
            const currentBlock = currentBlocks[currentIndex];
            if (currentBlock.type !== "paragraph") return;
            pushUndo();
            const { runs } = splitRunsForRange(currentBlock, offset, offset);
            let leftRuns: WordRun[] = [];
            let rightRuns: WordRun[] = [];
            let currentOffset = 0;
            for (const run of currentBlock.runs) {
                const runStart = currentOffset;
                const runEnd = currentOffset + run.text.length;
                if (runEnd <= offset) {
                    leftRuns.push({ ...run });
                } else if (runStart >= offset) {
                    rightRuns.push({ ...run });
                } else {
                    leftRuns.push({ ...run, text: run.text.substring(0, offset - runStart) });
                    rightRuns.push({ ...run, id: genId(), text: run.text.substring(offset - runStart) });
                }
                currentOffset = runEnd;
            }
            leftRuns = mergeRuns(leftRuns);
            rightRuns = mergeRuns(rightRuns);
            const leftBlock: WordParagraphBlock = {
                ...currentBlock,
                runs: leftRuns,
            };
            const rightBlock: WordParagraphBlock = {
                ...currentBlock,
                id: genId(),
                runs: rightRuns,
                indentFirstLine: 0,
                numbering: null,
            };
            const newBlocks: WordBlock[] = [
                ...currentBlocks.slice(0, currentIndex),
                leftBlock,
                rightBlock,
                ...currentBlocks.slice(currentIndex + 1),
            ];
            setBlocks(newBlocks);
            setSelectedBlockId(rightBlock.id);
            autoSave(newBlocks);
            requestAnimationFrame(() => {
                const el = document.querySelector(`[data-block-id="${rightBlock.id}"]`) as HTMLElement;
                if (el) {
                    el.focus();
                    const range = document.createRange();
                    range.selectNodeContents(el);
                    range.collapse(true);
                    const sel = window.getSelection();
                    if (sel) {
                        sel.removeAllRanges();
                        sel.addRange(range);
                    }
                }
            });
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
        /** Focus the new block after render. */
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
        }, 0);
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
    /** Insert image placeholder. */
    const insertImage = useCallback(() => {
        pushUndo();
        const newBlock = createParagraph();
        newBlock.runs[0].text = "[Image]";
        const newBlocks: WordBlock[] = [...blocksRef.current, newBlock];
        setBlocks(newBlocks);
        autoSave(newBlocks);
    }, [pushUndo, autoSave]);
    /** Insert link placeholder. */
    const insertLink = useCallback(() => {
        pushUndo();
        const newBlock = createParagraph();
        newBlock.runs[0].text = "[Link]";
        newBlock.runs[0].underline = true;
        const newBlocks: WordBlock[] = [...blocksRef.current, newBlock];
        setBlocks(newBlocks);
        autoSave(newBlocks);
    }, [pushUndo, autoSave]);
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
    /** Clear formatting. */
    const clearFormatting = useCallback(() => {
        const sel = selectionRef.current;
        pushUndo();
        if (sel.hasSelection && sel.blockId) {
            const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
                if (b.type !== "paragraph" || b.id !== sel.blockId) return b;
                const { runs, startRunIndex, endRunIndex } = splitRunsForRange(b, sel.startOffset, sel.endOffset);
                const defaultRun = createRun();
                for (let i = startRunIndex; i <= endRunIndex; i++) {
                    if (i < runs.length) {
                        runs[i] = {
                            ...runs[i],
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
                        };
                    }
                }
                const merged = mergeRuns(runs);
                return { ...b, runs: merged };
            });
            setBlocks(newBlocks);
            autoSave(newBlocks);
        } else if (sel.blockId) {
            const newBlocks: WordBlock[] = blocksRef.current.map((b) => {
                if (b.type !== "paragraph" || b.id !== sel.blockId) return b;
                const defaultRun = createRun();
                const updatedRuns = b.runs.map((r) => ({
                    ...r,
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
                }));
                return { ...b, runs: updatedRuns };
            });
            setBlocks(newBlocks);
            autoSave(newBlocks);
        }
    }, [pushUndo, autoSave]);
    return {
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
        pushUndo,
        autoSave,
        handleSave,
        handleUndo,
        handleRedo,
        applyRunFormatting,
        applyParagraphFormatting,
        updateParagraphText,
        mergeParagraphWithPrevious,
        splitParagraphAtOffset,
        insertParagraph,
        insertTable,
        insertImage,
        insertLink,
        updateTableCell,
        deleteBlock,
        clearFormatting,
    };
}
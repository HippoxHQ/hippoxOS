// Office subsystem type definitions aligned with the backend metadata model.
/** File kind discriminator (mirrors Rust `OfficeFileKind`). */
export type OfficeFileKind = "word" | "pdf" | "ppt" | "excel" | "md" | "tex";
/** One task entry returned by the backend (mirrors Rust `OfficeTask`). */
export interface OfficeTask {
    id: string;
    title: string;
    fileStack: string[];
    isDelete: boolean;
    createdAt: string;
    updatedAt: string;
}
/** One file entry returned by the backend (mirrors Rust `OfficeFileEntry`). */
export interface OfficeFileEntry {
    id: string;
    name: string;
    kind: OfficeFileKind;
    path?: string | null;
    directory?: string | null;
    createdAt: string;
    updatedAt: string;
    isDelete: boolean;
}
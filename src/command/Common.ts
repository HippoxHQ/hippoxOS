import { invoke } from "@tauri-apps/api/core";
let decodePending: ((value: unknown) => void) | null = null;
// Single shared decode worker. Created lazily on first binary command.
let decodeWorker: Worker | null = null;
function getDecodeWorker(): Worker {
    if (!decodeWorker) {
        decodeWorker = new Worker(new URL("./decode.worker.ts", import.meta.url), { type: "module" });
        decodeWorker.onmessage = (e: MessageEvent<{ ok: boolean; result?: unknown; error?: string }>) => {
            const cb = decodePending;
            decodePending = null;
            if (!cb) return;
            if (e.data.ok) {
                cb(e.data.result);
            } else {
                console.error("[decode-worker] decode failed:", e.data.error);
                cb(null);
            }
        };
        decodeWorker.onerror = (e) => {
            console.error("[decode-worker] worker error:", e.message);
        };
    }
    return decodeWorker;
}
// Normalize any IPC payload into a standalone, transferable ArrayBuffer.
function toTransferableArrayBuffer(raw: unknown): ArrayBuffer {
    if (raw instanceof ArrayBuffer) {
        return raw;
    }
    if (raw instanceof Uint8Array) {
        // Copy the view range into a fresh buffer.
        return raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
    }
    if (Array.isArray(raw)) {
        // number[] payload.
        return new Uint8Array(raw as number[]).buffer;
    }
    if (raw && typeof raw === "object" && "buffer" in raw) {
        const buf = (raw as { buffer: unknown }).buffer;
        if (buf instanceof ArrayBuffer) {
            const view = raw as { byteOffset?: number; byteLength?: number };
            const offset = typeof view.byteOffset === "number" ? view.byteOffset : 0;
            const length = typeof view.byteLength === "number" ? view.byteLength : buf.byteLength;
            return buf.slice(offset, offset + length);
        }
        if (buf instanceof Uint8Array) {
            return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
        }
    }
    throw new Error(`invokeBinary: unexpected IPC return type: ${Object.prototype.toString.call(raw)}`);
}
export async function invokeBinary<T>(cmd: string, args: Record<string, unknown>): Promise<T> {
    const t0 = performance.now();
    const raw = await invoke<unknown>(cmd, args);
    const t1 = performance.now();
    // Normalize to a standalone ArrayBuffer that can be transferred.
    const buffer = toTransferableArrayBuffer(raw);
    const t2 = performance.now();
    const decoded = await new Promise<T>((resolve) => {
        decodePending = (value) => resolve(value as T);
        // Transfer ownership of the buffer to the worker (zero-copy).
        getDecodeWorker().postMessage(buffer, [buffer]);
    });
    const t3 = performance.now();
    return decoded;
}
export async function invokeRawBinary(cmd: string, args: Record<string, unknown>): Promise<Uint8Array> {
    const raw = await invoke<unknown>(cmd, args);
    const buffer = toTransferableArrayBuffer(raw);
    return new Uint8Array(buffer);
}
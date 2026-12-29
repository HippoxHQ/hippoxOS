/* eslint-disable no-restricted-globals */
import { decode } from "@msgpack/msgpack";
self.onmessage = (e: MessageEvent<ArrayBuffer>) => {
    try {
        const result = decode(new Uint8Array(e.data));
        (self as unknown as Worker).postMessage({ ok: true, result });
    } catch (err) {
        (self as unknown as Worker).postMessage({ ok: false, error: String(err) });
    }
};
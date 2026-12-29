import { invoke } from "@tauri-apps/api/core";
export const materialsPreviewCommands = {
  async openMaterialPreview(materialData: { id: string; name: string; file_path: string; type: "video" | "audio" | "image" | "text" | "3d"; duration?: number; width?: number; height?: number; thumbnail?: string; waveform?: string; content_preview?: string; line_count?: number; file_size?: number; codec?: string; fps?: number; sample_rate?: number; channels?: number; code?: string }): Promise<void> {
    return await invoke("cmd_open_material_preview", { materialData });
  },
  async closeMaterialPreview(): Promise<void> {
    return await invoke("cmd_close_material_preview");
  },
  async getMaterialPreviewData(): Promise<any | null> {
    return await invoke("cmd_get_material_preview_data");
  },
};

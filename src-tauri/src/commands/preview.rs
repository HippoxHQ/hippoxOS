use crate::commons::FileUtils;
use crate::state::AppState;
use crate::subsystem::{audio_pcm_capture_thread_body, audio_writer_thread_body, build_audio_record_history_item, capture_thread_body, get_audio_record_tmp_pcm_path, get_screen_record_tmp_frame_path, get_screen_record_tmp_pcm_path, lock_audio_state, lock_state, pcm_bytes_to_duration_ms, resolution_label_to_size, resolve_audio_task_id, standalone_audio_capture, update_audio_record_status, update_audio_recorded_duration, update_recorded_duration, update_recorded_status, write_audio_record_metadata, write_screen_record_metadata, writer_thread_body, AudioRecordStatusResponse, AudioRecordTask, PauseRecordRequest, RecordSource, RecordState, RecordStatus, RecordStatusResponse, RecordTask, RecordTaskConfig, ResumeRecordRequest, StandaloneAudioCaptureHandle, StartRecordRequest, StopRecordRequest};
use crate::windows::MaterialPreviewManager;
use log::{debug, error};
use rodio::cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::mpsc::{channel, Sender};
use std::sync::{Arc, Mutex, OnceLock};
use std::thread;
use tauri::{command, Manager};
use xcap::{Monitor, Window};
/// Opens the material preview window
///
/// # Arguments
/// * `app_handle` - Tauri app handle
/// * `material_data` - Material data to display in the preview
///
/// # Returns
/// * `Ok(())` on successful window creation
/// * `Err(String)` - Error message if window creation fails
#[command]
pub async fn cmd_open_material_preview(app_handle: tauri::AppHandle, material_data: serde_json::Value) -> Result<(), String> {
    debug!("cmd_open_material_preview - START");
    let state = app_handle.state::<AppState>();
    state.set_material_preview_data(material_data.clone()).await;
    MaterialPreviewManager::create_preview_window(&app_handle, material_data).map_err(|e| {
        error!("cmd_open_material_preview - Failed to create window: {}", e);
        e.to_string()
    })?;
    debug!("cmd_open_material_preview - Preview window opened");
    Ok(())
}
/// Closes the material preview window
///
/// # Arguments
/// * `app_handle` - Tauri app handle
///
/// # Returns
/// * `Ok(())` on successful closure
/// * `Err(String)` - Error message if closure fails
#[command]
pub async fn cmd_close_material_preview(app_handle: tauri::AppHandle) -> Result<(), String> {
    debug!("cmd_close_material_preview - START");
    MaterialPreviewManager::close_preview_window(&app_handle);
    debug!("cmd_close_material_preview - Preview window closed");
    Ok(())
}
/// Retrieves material preview data from state
///
/// # Arguments
/// * `state` - Tauri app state
///
/// # Returns
/// * `Ok(Option<serde_json::Value>)` - The preview data, if available
/// * `Err(String)` - Error message if retrieval fails
#[command]
pub async fn cmd_get_material_preview_data(state: tauri::State<'_, AppState>) -> Result<Option<serde_json::Value>, String> {
    debug!("cmd_get_material_preview_data - START");
    let data = state.get_material_preview_data().await;
    state.clear_material_preview_data().await;
    if data.is_some() {
        debug!("cmd_get_material_preview_data - Data retrieved");
    } else {
        debug!("cmd_get_material_preview_data - No data available");
    }
    Ok(data)
}

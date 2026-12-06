use crate::subsystem::get_office_dialog_history_dir;
use log::{debug, error};
/// Get the on-disk directory path of an Office session (project).
#[tauri::command]
pub fn cmd_get_office_session_dir(session_id: String) -> Result<String, String> {
    debug!("cmd_get_office_session_dir - START: session_id={}", session_id);
    if session_id.is_empty() {
        return Err("session_id cannot be empty".to_string());
    }
    let dir = get_office_dialog_history_dir().join(&session_id);
    if !dir.exists() {
        error!("cmd_get_office_session_dir - Session directory not found: {:?}", dir);
        return Err(format!("Session directory not found: {}", dir.display()));
    }
    debug!("cmd_get_office_session_dir - DONE: {:?}", dir);
    Ok(dir.to_string_lossy().to_string())
}

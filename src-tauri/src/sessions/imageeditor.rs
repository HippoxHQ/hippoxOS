use crate::commands::add_session_to_profile;
use crate::commands::get_settings_dir;
use crate::commons::FileUtils;
use crate::subsystem::get_imageeditor_dialog_history_dir;
use crate::subsystem::ImageEditorSessionMetadata;
use chrono::Local;
use std::fs;
fn get_config_path() -> std::path::PathBuf {
    get_settings_dir().join("imageeditor_session.json")
}
fn get_pinned_sessions_from_config() -> Result<Vec<String>, String> {
    let config_path = get_config_path();
    if FileUtils::path_exists(&config_path) {
        let content = FileUtils::read_file_to_string(&config_path).map_err(|e| format!("Failed to read imageeditor session config: {}", e))?;
        let config: serde_json::Value = serde_json::from_str(&content).unwrap_or_else(|_| serde_json::json!({}));
        Ok(config.get("pinned_sessions").and_then(|v| serde_json::from_value(v.clone()).ok()).unwrap_or_default())
    } else {
        Ok(vec![])
    }
}
fn save_pinned_sessions_to_config(pinned_sessions: &[String]) -> Result<(), String> {
    let settings_dir = get_settings_dir();
    if !FileUtils::path_exists(&settings_dir) {
        FileUtils::ensure_dir(&settings_dir).map_err(|e| format!("Failed to create settings directory: {}", e))?;
    }
    let config_path = get_config_path();
    let config = serde_json::json!({
        "pinned_sessions": pinned_sessions,
    });
    let content = serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize imageeditor session config: {}", e))?;
    FileUtils::write_file_string(&config_path, &content).map_err(|e| format!("Failed to save imageeditor session config: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_create_imageeditor_dialog_session(
    session_id: &str,
    title: &str,
    description: &str,
    initial_chat_content: &str,
    initial_terminal_content: &str,
    workflow_mode: Option<String>,
) -> Result<String, String> {
    let dir = get_imageeditor_dialog_history_dir();
    if !FileUtils::path_exists(&dir) {
        FileUtils::ensure_dir(&dir).map_err(|e| format!("Failed to create imageeditor dialog history directory: {}", e))?;
    }
    let session_dir = dir.join(session_id);
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create imageeditor session directory: {}", e))?;
    }
    // Create workspace directory for metadata
    let workspace_dir = session_dir.join("workspace");
    if !FileUtils::path_exists(&workspace_dir) {
        FileUtils::ensure_dir(&workspace_dir).map_err(|e| format!("Failed to create workspace directory: {}", e))?;
    }
    // Create initial metadata
    let metadata = ImageEditorSessionMetadata::new(session_id);
    let metadata_path = workspace_dir.join("metadata.json");
    let metadata_content = serde_json::to_string_pretty(&metadata).map_err(|e| format!("Failed to serialize metadata: {}", e))?;
    FileUtils::write_file_string(&metadata_path, &metadata_content).map_err(|e| format!("Failed to save metadata: {}", e))?;
    let config = serde_json::json!({
        "session_id": session_id,
        "title": title,
        "description": description,
        "created_at": Local::now().to_rfc3339(),
        "updated_at": Local::now().to_rfc3339(),
        "workflow_mode": workflow_mode.unwrap_or_else(|| "ReAct".to_string()),
    });
    let config_path = session_dir.join("config.json");
    let config_content = serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize config: {}", e))?;
    FileUtils::write_file_string(&config_path, &config_content).map_err(|e| format!("Failed to save config: {}", e))?;
    let chat_path = session_dir.join("chat.json");
    FileUtils::write_file_string(&chat_path, initial_chat_content).map_err(|e| format!("Failed to save chat history: {}", e))?;
    let terminal_path = session_dir.join("terminal.json");
    FileUtils::write_file_string(&terminal_path, initial_terminal_content).map_err(|e| format!("Failed to save terminal history: {}", e))?;
    let _ = add_session_to_profile(session_id, chrono::Utc::now().timestamp_millis() as u64);
    Ok(FileUtils::to_string_lossy(&session_dir))
}
#[tauri::command]
pub fn cmd_create_imageeditor_dialog_session_with_config(
    session_id: &str,
    title: &str,
    description: &str,
    initial_chat_content: &str,
    initial_terminal_content: &str,
    workflow_mode: Option<String>,
    canvas_width: Option<f64>,
    canvas_height: Option<f64>,
    background: Option<String>,
) -> Result<String, String> {
    let dir = get_imageeditor_dialog_history_dir();
    if !FileUtils::path_exists(&dir) {
        FileUtils::ensure_dir(&dir).map_err(|e| format!("Failed to create imageeditor dialog history directory: {}", e))?;
    }
    let session_dir = dir.join(session_id);
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create imageeditor session directory: {}", e))?;
    }
    // Create workspace directory for metadata
    let workspace_dir = session_dir.join("workspace");
    if !FileUtils::path_exists(&workspace_dir) {
        FileUtils::ensure_dir(&workspace_dir).map_err(|e| format!("Failed to create workspace directory: {}", e))?;
    }
    // Create initial metadata with custom canvas size
    let mut metadata = ImageEditorSessionMetadata::new(session_id);
    if let Some(w) = canvas_width {
        metadata.canvas_width = w;
    }
    if let Some(h) = canvas_height {
        metadata.canvas_height = h;
    }
    // Create background layer if background color provided
    if let Some(bg_color) = background {
        if bg_color != "transparent" {
            let layer_id = uuid::Uuid::new_v4().to_string();
            let mut layer = crate::subsystem::ImageEditorLayer::new(&layer_id, "bg");
            layer.background_color = Some(bg_color.clone());
            layer.pixel_x = 0.0;
            layer.pixel_y = 0.0;
            layer.pixel_width = metadata.canvas_width;
            layer.pixel_height = metadata.canvas_height;
            layer.percent_x = 0.0;
            layer.percent_y = 0.0;
            layer.percent_width = 100.0;
            layer.percent_height = 100.0;
            metadata.layers.insert(layer_id.clone(), layer);
            metadata.add_layer_to_stack(&layer_id);
        }
    }
    let metadata_path = workspace_dir.join("metadata.json");
    let metadata_content = serde_json::to_string_pretty(&metadata).map_err(|e| format!("Failed to serialize metadata: {}", e))?;
    FileUtils::write_file_string(&metadata_path, &metadata_content).map_err(|e| format!("Failed to save metadata: {}", e))?;
    let config = serde_json::json!({
        "session_id": session_id,
        "title": title,
        "description": description,
        "created_at": Local::now().to_rfc3339(),
        "updated_at": Local::now().to_rfc3339(),
        "workflow_mode": workflow_mode.unwrap_or_else(|| "ReAct".to_string()),
    });
    let config_path = session_dir.join("config.json");
    let config_content = serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize config: {}", e))?;
    FileUtils::write_file_string(&config_path, &config_content).map_err(|e| format!("Failed to save config: {}", e))?;
    let chat_path = session_dir.join("chat.json");
    FileUtils::write_file_string(&chat_path, initial_chat_content).map_err(|e| format!("Failed to save chat history: {}", e))?;
    let terminal_path = session_dir.join("terminal.json");
    FileUtils::write_file_string(&terminal_path, initial_terminal_content).map_err(|e| format!("Failed to save terminal history: {}", e))?;
    let _ = add_session_to_profile(session_id, chrono::Utc::now().timestamp_millis() as u64);
    Ok(FileUtils::to_string_lossy(&session_dir))
}
#[tauri::command]
pub fn cmd_create_imageeditor_dialog_session_with_image(
    session_id: &str,
    title: &str,
    description: &str,
    initial_chat_content: &str,
    initial_terminal_content: &str,
    workflow_mode: Option<String>,
    image_path: String,
) -> Result<String, String> {
    // Create session with default config
    let result =
        cmd_create_imageeditor_dialog_session(session_id, title, description, initial_chat_content, initial_terminal_content, workflow_mode)?;
    // Upload image as element in a new layer
    if !image_path.is_empty() {
        let _ = crate::subsystem::upload_image_as_element(session_id, "Layer 1", "Layer 1", &image_path);
    }
    Ok(result)
}
#[tauri::command]
pub fn cmd_list_imageeditor_dialog_sessions() -> Result<Vec<serde_json::Value>, String> {
    let dir = get_imageeditor_dialog_history_dir();
    if !FileUtils::path_exists(&dir) {
        return Ok(vec![]);
    }
    let pinned_sessions = get_pinned_sessions_from_config()?;
    let mut sessions = vec![];
    for path in FileUtils::read_dir(&dir).map_err(|e| format!("Failed to read imageeditor dialog history dir: {}", e))? {
        if path.is_dir() {
            let config_path = path.join("config.json");
            if FileUtils::path_exists(&config_path) {
                let content = FileUtils::read_file_to_string(&config_path).map_err(|e| format!("Failed to read config: {}", e))?;
                if let Ok(mut config) = serde_json::from_str::<serde_json::Value>(&content) {
                    if let Some(obj) = config.as_object_mut() {
                        let session_id = FileUtils::get_file_name(&path).unwrap_or_else(|_| "unknown".to_string());
                        obj.insert("path".to_string(), serde_json::json!(FileUtils::to_string_lossy(&path)));
                        obj.insert("session_id".to_string(), serde_json::json!(session_id));
                        obj.insert("is_pinned".to_string(), serde_json::json!(pinned_sessions.contains(&session_id)));
                    }
                    sessions.push(config);
                }
            }
        }
    }
    sessions.sort_by(|a, b| {
        let a_pinned = a.get("is_pinned").and_then(|v| v.as_bool()).unwrap_or(false);
        let b_pinned = b.get("is_pinned").and_then(|v| v.as_bool()).unwrap_or(false);
        if a_pinned != b_pinned {
            return b_pinned.cmp(&a_pinned);
        }
        let a_time = a.get("updated_at").and_then(|v| v.as_str()).unwrap_or("");
        let b_time = b.get("updated_at").and_then(|v| v.as_str()).unwrap_or("");
        b_time.cmp(a_time)
    });
    Ok(sessions)
}
#[tauri::command]
pub fn cmd_load_imageeditor_session_config(session_id: &str) -> Result<Option<serde_json::Value>, String> {
    let dir = get_imageeditor_dialog_history_dir();
    let config_path = dir.join(session_id).join("config.json");
    if FileUtils::path_exists(&config_path) {
        let content = FileUtils::read_file_to_string(&config_path).map_err(|e| format!("Failed to read config: {}", e))?;
        let config: serde_json::Value = serde_json::from_str(&content).map_err(|e| format!("Failed to parse config: {}", e))?;
        Ok(Some(config))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_update_imageeditor_session_config(session_id: &str, updates: String) -> Result<(), String> {
    let dir = get_imageeditor_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let config_path = session_dir.join("config.json");
    if !FileUtils::path_exists(&config_path) {
        return Err(format!("ImageEditor session {} not found", session_id));
    }
    let content = FileUtils::read_file_to_string(&config_path).map_err(|e| format!("Failed to read config: {}", e))?;
    let mut config: serde_json::Value = serde_json::from_str(&content).map_err(|e| format!("Failed to parse config: {}", e))?;
    let updates_json: serde_json::Value = serde_json::from_str(&updates).map_err(|e| format!("Failed to parse updates: {}", e))?;
    if let Some(obj) = updates_json.as_object() {
        for (key, value) in obj {
            config[key] = value.clone();
        }
    }
    config["updated_at"] = serde_json::json!(Local::now().to_rfc3339());
    let new_content = serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize config: {}", e))?;
    FileUtils::write_file_string(&config_path, &new_content).map_err(|e| format!("Failed to save config: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_delete_imageeditor_dialog_session(session_id: &str) -> Result<(), String> {
    let dir = get_imageeditor_dialog_history_dir();
    let session_dir = dir.join(session_id);
    if FileUtils::path_exists(&session_dir) {
        FileUtils::remove_dir_all_force(&session_dir).map_err(|e| format!("Failed to delete imageeditor session: {:?}", e))?;
    }
    let pinned = get_pinned_sessions_from_config()?;
    if pinned.contains(&session_id.to_string()) {
        let _ = cmd_update_pinned_imageeditor_sessions(session_id.to_string(), false);
    }
    Ok(())
}
#[tauri::command]
pub fn cmd_save_imageeditor_chat_content(session_id: &str, content: &str) -> Result<(), String> {
    let dir = get_imageeditor_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let chat_path = session_dir.join("chat.json");
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create imageeditor session directory: {}", e))?;
    }
    FileUtils::write_file_string(&chat_path, content).map_err(|e| format!("Failed to save imageeditor chat content: {}", e))?;
    let config_path = session_dir.join("config.json");
    if FileUtils::path_exists(&config_path) {
        let cfg_content = FileUtils::read_file_to_string(&config_path).map_err(|e| format!("Failed to read config: {}", e))?;
        let mut config: serde_json::Value = serde_json::from_str(&cfg_content).map_err(|e| format!("Failed to parse config: {}", e))?;
        config["updated_at"] = serde_json::json!(Local::now().to_rfc3339());
        let new_content = serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize config: {}", e))?;
        FileUtils::write_file_string(&config_path, &new_content).map_err(|e| format!("Failed to save config: {}", e))?;
    }
    Ok(())
}
#[tauri::command]
pub fn cmd_save_imageeditor_terminal_content(session_id: &str, content: &str) -> Result<(), String> {
    let dir = get_imageeditor_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let terminal_path = session_dir.join("terminal.json");
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create imageeditor session directory: {}", e))?;
    }
    FileUtils::write_file_string(&terminal_path, content).map_err(|e| format!("Failed to save imageeditor terminal content: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_load_imageeditor_chat_content(session_id: &str) -> Result<Option<String>, String> {
    let dir = get_imageeditor_dialog_history_dir();
    let chat_path = dir.join(session_id).join("chat.json");
    if FileUtils::path_exists(&chat_path) {
        let content = FileUtils::read_file_to_string(&chat_path).map_err(|e| format!("Failed to read imageeditor chat content: {}", e))?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_load_imageeditor_terminal_content(session_id: &str) -> Result<Option<String>, String> {
    let dir = get_imageeditor_dialog_history_dir();
    let terminal_path = dir.join(session_id).join("terminal.json");
    if FileUtils::path_exists(&terminal_path) {
        let content = FileUtils::read_file_to_string(&terminal_path).map_err(|e| format!("Failed to read imageeditor terminal content: {}", e))?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_save_imageeditor_task_content(session_id: &str, content: &str) -> Result<(), String> {
    let dir = get_imageeditor_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let task_path = session_dir.join("task.json");
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create imageeditor session directory: {}", e))?;
    }
    FileUtils::write_file_string(&task_path, content).map_err(|e| format!("Failed to save imageeditor task content: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_load_imageeditor_task_content(session_id: &str) -> Result<Option<String>, String> {
    let dir = get_imageeditor_dialog_history_dir();
    let task_path = dir.join(session_id).join("task.json");
    if FileUtils::path_exists(&task_path) {
        let content = FileUtils::read_file_to_string(&task_path).map_err(|e| format!("Failed to read imageeditor task content: {}", e))?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_update_pinned_imageeditor_sessions(session_id: String, pinned: bool) -> Result<Vec<String>, String> {
    let mut pinned_sessions = get_pinned_sessions_from_config()?;
    if pinned {
        if !pinned_sessions.contains(&session_id) {
            pinned_sessions.push(session_id);
        }
    } else {
        pinned_sessions.retain(|id| id != &session_id);
    }
    save_pinned_sessions_to_config(&pinned_sessions)?;
    Ok(pinned_sessions)
}
#[tauri::command]
pub fn cmd_get_pinned_imageeditor_sessions() -> Result<Vec<String>, String> {
    get_pinned_sessions_from_config()
}

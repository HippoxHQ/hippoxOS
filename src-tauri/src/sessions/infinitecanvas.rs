use crate::commands::add_session_to_profile;
use crate::commands::get_settings_dir;
use crate::commons::FileUtils;
use crate::subsystem::get_infinitecanvas_dialog_history_dir;
use crate::subsystem::get_infinitecanvas_session_metadata_path;
use crate::subsystem::StoryCanvasSessionMetadata;
use chrono::Local;
fn get_config_path() -> std::path::PathBuf {
    get_settings_dir().join("infinitecanvas_session.json")
}
fn get_pinned_sessions_from_config() -> Result<Vec<String>, String> {
    let config_path = get_config_path();
    if FileUtils::path_exists(&config_path) {
        let content = FileUtils::read_file_to_string(&config_path).map_err(|e| format!("Failed to read storycanvas session config: {}", e))?;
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
    let content = serde_json::to_string_pretty(&config).map_err(|e| format!("Failed to serialize storycanvas session config: {}", e))?;
    FileUtils::write_file_string(&config_path, &content).map_err(|e| format!("Failed to save storycanvas session config: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_create_infinitecanvas_dialog_session(
    session_id: &str,
    title: &str,
    description: &str,
    initial_chat_content: &str,
    initial_terminal_content: &str,
    workflow_mode: Option<String>,
) -> Result<String, String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    if !FileUtils::path_exists(&dir) {
        FileUtils::ensure_dir(&dir).map_err(|e| format!("Failed to create storycanvas dialog history directory: {}", e))?;
    }
    let session_dir = dir.join(session_id);
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create storycanvas session directory: {}", e))?;
    }
    let metadata_path = get_infinitecanvas_session_metadata_path(session_id);
    if let Some(parent) = metadata_path.parent() {
        if !FileUtils::path_exists(parent) {
            FileUtils::ensure_dir(parent).map_err(|e| format!("Failed to create storycanvas session workspace directory: {}", e))?;
        }
    }
    let session_metadata = StoryCanvasSessionMetadata::new(session_id, title, description);
    let metadata_content = serde_json::to_string_pretty(&session_metadata).map_err(|e| format!("Failed to serialize session metadata: {}", e))?;
    FileUtils::write_file_string(&metadata_path, &metadata_content).map_err(|e| format!("Failed to save session metadata: {}", e))?;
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
pub fn cmd_list_infinitecanvas_dialog_sessions() -> Result<Vec<serde_json::Value>, String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    if !FileUtils::path_exists(&dir) {
        return Ok(vec![]);
    }
    let pinned_sessions = get_pinned_sessions_from_config()?;
    let mut sessions = vec![];
    for path in FileUtils::read_dir(&dir).map_err(|e| format!("Failed to read storycanvas dialog history dir: {}", e))? {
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
pub fn cmd_load_infinitecanvas_session_config(session_id: &str) -> Result<Option<serde_json::Value>, String> {
    let dir = get_infinitecanvas_dialog_history_dir();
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
pub fn cmd_update_infinitecanvas_session_config(session_id: &str, updates: String) -> Result<(), String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let config_path = session_dir.join("config.json");
    if !FileUtils::path_exists(&config_path) {
        return Err(format!("StoryCanvas session {} not found", session_id));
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
pub fn cmd_delete_infinitecanvas_dialog_session(session_id: &str) -> Result<(), String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let session_dir = dir.join(session_id);
    if FileUtils::path_exists(&session_dir) {
        FileUtils::remove_dir_all_force(&session_dir).map_err(|e| format!("Failed to delete storycanvas session: {:?}", e))?;
    }
    let pinned = get_pinned_sessions_from_config()?;
    if pinned.contains(&session_id.to_string()) {
        let _ = cmd_update_pinned_infinitecanvas_sessions(session_id.to_string(), false);
    }
    Ok(())
}
#[tauri::command]
pub fn cmd_save_infinitecanvas_chat_content(session_id: &str, content: &str) -> Result<(), String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let chat_path = session_dir.join("chat.json");
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create storycanvas session directory: {}", e))?;
    }
    FileUtils::write_file_string(&chat_path, content).map_err(|e| format!("Failed to save storycanvas chat content: {}", e))?;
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
pub fn cmd_save_infinitecanvas_terminal_content(session_id: &str, content: &str) -> Result<(), String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let terminal_path = session_dir.join("terminal.json");
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create storycanvas session directory: {}", e))?;
    }
    FileUtils::write_file_string(&terminal_path, content).map_err(|e| format!("Failed to save storycanvas terminal content: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_load_infinitecanvas_chat_content(session_id: &str) -> Result<Option<String>, String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let chat_path = dir.join(session_id).join("chat.json");
    if FileUtils::path_exists(&chat_path) {
        let content = FileUtils::read_file_to_string(&chat_path).map_err(|e| format!("Failed to read storycanvas chat content: {}", e))?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_load_infinitecanvas_terminal_content(session_id: &str) -> Result<Option<String>, String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let terminal_path = dir.join(session_id).join("terminal.json");
    if FileUtils::path_exists(&terminal_path) {
        let content = FileUtils::read_file_to_string(&terminal_path).map_err(|e| format!("Failed to read storycanvas terminal content: {}", e))?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_save_infinitecanvas_task_content(session_id: &str, content: &str) -> Result<(), String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let session_dir = dir.join(session_id);
    let task_path = session_dir.join("task.json");
    if !FileUtils::path_exists(&session_dir) {
        FileUtils::ensure_dir(&session_dir).map_err(|e| format!("Failed to create storycanvas session directory: {}", e))?;
    }
    FileUtils::write_file_string(&task_path, content).map_err(|e| format!("Failed to save storycanvas task content: {}", e))?;
    Ok(())
}
#[tauri::command]
pub fn cmd_load_infinitecanvas_task_content(session_id: &str) -> Result<Option<String>, String> {
    let dir = get_infinitecanvas_dialog_history_dir();
    let task_path = dir.join(session_id).join("task.json");
    if FileUtils::path_exists(&task_path) {
        let content = FileUtils::read_file_to_string(&task_path).map_err(|e| format!("Failed to read storycanvas task content: {}", e))?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}
#[tauri::command]
pub fn cmd_update_pinned_infinitecanvas_sessions(session_id: String, pinned: bool) -> Result<Vec<String>, String> {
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
pub fn cmd_get_pinned_infinitecanvas_sessions() -> Result<Vec<String>, String> {
    get_pinned_sessions_from_config()
}

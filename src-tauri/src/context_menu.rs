// Cross-platform context menu registration for "Open With HippoxOS".
use std::path::PathBuf;
/// Append a line to a temp log file so it is visible even under windows_subsystem.
#[allow(dead_code)]
fn trace_log(msg: &str) {
    if let Ok(dir) = std::env::var("TEMP") {
        let path = PathBuf::from(dir).join("hippoxos_context_menu.log");
        if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(&path) {
            use std::io::Write;
            let _ = writeln!(f, "{}", msg);
        }
    }
}
/// Returns the current executable path.
#[allow(dead_code)]
fn current_exe() -> Option<PathBuf> {
    std::env::current_exe().ok()
}
/// Check if system locale is Chinese.
#[cfg(target_os = "windows")]
fn is_zh_locale() -> bool {
    sys_locale::get_locale().map(|l| l.starts_with("zh")).unwrap_or(false)
}
/// Extract the first existing file path argument from process argv.
pub fn extract_file_arg_from_argv() -> Option<String> {
    let args: Vec<String> = std::env::args().collect();
    trace_log(&format!("extract_file_arg_from_argv - args={:?}", args));
    for arg in args.iter().skip(1) {
        if arg.starts_with('-') {
            continue;
        }
        let path = std::path::Path::new(arg);
        if path.exists() && path.is_file() {
            return Some(arg.clone());
        }
    }
    None
}
// ==================== Windows ====================
#[cfg(target_os = "windows")]
pub fn register_context_menu() -> Result<(), String> {
    use winreg::enums::*;
    use winreg::RegKey;
    trace_log("windows register start");
    let exe = match current_exe() {
        Some(p) => p,
        None => {
            trace_log("windows register: cannot get exe path");
            return Err("Cannot get current exe path".to_string());
        }
    };
    let exe_str = exe.to_string_lossy().to_string();
    trace_log(&format!("windows register: exe={}", exe_str));
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let zh = is_zh_locale();
    // Audio files: video editor + audio editor
    let audio_exts = ["mp3", "wav", "aac", "flac", "ogg", "m4a", "wma"];
    for ext in audio_exts {
        register_file_association(&hkcu, &exe_str, ext, &[("HippoxOS.VideoEditor", if zh { "\u{7528}\u{89c6}\u{9891}\u{7f16}\u{8f91}\u{5668}\u{6253}\u{5f00}" } else { "Open with Video Editor" }, "--mode=video"), ("HippoxOS.AudioEditor", if zh { "\u{7528}\u{97f3}\u{9891}\u{7f16}\u{8f91}\u{5668}\u{6253}\u{5f00}" } else { "Open with Audio Editor" }, "--mode=audioEditor")])?;
    }
    // Video files: video editor only
    let video_exts = ["mp4", "mov", "avi", "mkv", "webm", "flv", "wmv"];
    for ext in video_exts {
        register_file_association(&hkcu, &exe_str, ext, &[("HippoxOS.VideoEditor", if zh { "\u{7528}\u{89c6}\u{9891}\u{7f16}\u{8f91}\u{5668}\u{6253}\u{5f00}" } else { "Open with Video Editor" }, "--mode=video")])?;
    }
    // Image files: video editor + image editor
    let image_exts = ["jpg", "jpeg", "png", "webp", "bmp", "gif", "svg", "tiff", "ico"];
    for ext in image_exts {
        register_file_association(&hkcu, &exe_str, ext, &[("HippoxOS.VideoEditor", if zh { "\u{7528}\u{89c6}\u{9891}\u{7f16}\u{8f91}\u{5668}\u{6253}\u{5f00}" } else { "Open with Video Editor" }, "--mode=video"), ("HippoxOS.ImageEditor", if zh { "\u{7528}\u{56fe}\u{7247}\u{7f16}\u{8f91}\u{5668}\u{6253}\u{5f00}" } else { "Open with Image Editor" }, "--mode=imageEditor")])?;
    }
    // AICV files: video editor + infinite canvas
    register_file_association(&hkcu, &exe_str, "aicv", &[("HippoxOS.VideoEditor", if zh { "\u{7528}\u{89c6}\u{9891}\u{7f16}\u{8f91}\u{5668}\u{6253}\u{5f00}" } else { "Open with Video Editor" }, "--mode=video"), ("HippoxOS.InfiniteCanvas", if zh { "\u{7528}\u{65e0}\u{9650}\u{753b}\u{5e03}\u{6253}\u{5f00}" } else { "Open with Infinite Canvas" }, "--mode=infiniteCanvas")])?;
    trace_log("windows register: all file associations registered");
    Ok(())
}
#[cfg(target_os = "windows")]
fn register_file_association(hkcu: &winreg::RegKey, exe_str: &str, ext: &str, items: &[(&str, &str, &str)]) -> Result<(), String> {
    use winreg::enums::*;
    for (key_name, display_name, mode_arg) in items {
        let base = format!("Software\\Classes\\SystemFileAssociations\\.{}\\shell\\{}", ext, key_name);
        trace_log(&format!("windows register: creating key {}", base));
        let (key, _) = hkcu.create_subkey(&base).map_err(|e| format!("Failed to create key {}: {}", base, e))?;
        key.set_value("", display_name).map_err(|e| format!("Failed to set display name: {}", e))?;
        key.set_value("Icon", &exe_str).ok();
        let command = format!("\"{}\" \"%1\" {}", exe_str, mode_arg);
        let (cmd_key, _) = key.create_subkey("command").map_err(|e| format!("Failed to create command key: {}", e))?;
        cmd_key.set_value("", &command).map_err(|e| format!("Failed to set command: {}", e))?;
    }
    Ok(())
}
#[cfg(target_os = "windows")]
pub fn unregister_context_menu() -> Result<(), String> {
    use winreg::enums::*;
    use winreg::RegKey;
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    // Remove all-files menu
    let all_files_base = "Software\\Classes\\*\\shell\\HippoxOS";
    hkcu.delete_subkey_all(all_files_base).ok();
    // Remove file associations
    let exts = ["mp3", "wav", "aac", "flac", "ogg", "m4a", "wma", "mp4", "mov", "avi", "mkv", "webm", "flv", "wmv", "jpg", "jpeg", "png", "webp", "bmp", "gif", "svg", "tiff", "ico", "aicv"];
    for ext in exts {
        let base = format!("Software\\Classes\\SystemFileAssociations\\.{}\\shell", ext);
        let items = [format!("{}\\HippoxOS.VideoEditor", base), format!("{}\\HippoxOS.AudioEditor", base), format!("{}\\HippoxOS.ImageEditor", base), format!("{}\\HippoxOS.InfiniteCanvas", base)];
        for item in items {
            hkcu.delete_subkey_all(&item).ok();
        }
    }
    trace_log("windows unregister done");
    Ok(())
}
// ==================== Linux ====================
#[cfg(target_os = "linux")]
pub fn register_context_menu() -> Result<(), String> {
    trace_log("linux register_context_menu: not supported, skipping");
    Ok(())
}
#[cfg(target_os = "linux")]
pub fn unregister_context_menu() -> Result<(), String> {
    trace_log("linux unregister_context_menu: not supported, skipping");
    Ok(())
}
// ==================== macOS ====================
#[cfg(target_os = "macos")]
pub fn register_context_menu() -> Result<(), String> {
    trace_log("macos register_context_menu: not supported, skipping");
    Ok(())
}
#[cfg(target_os = "macos")]
pub fn unregister_context_menu() -> Result<(), String> {
    trace_log("macos unregister_context_menu: not supported, skipping");
    Ok(())
}
// ==================== Fallback (other OSes) ====================
#[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
pub fn register_context_menu() -> Result<(), String> {
    Ok(())
}
#[cfg(not(any(target_os = "windows", target_os = "linux", target_os = "macos")))]
pub fn unregister_context_menu() -> Result<(), String> {
    Ok(())
}

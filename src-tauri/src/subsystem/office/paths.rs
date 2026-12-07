use crate::commands::paths::{get_app_root_dir, SUB_SYSTEM_PATH};
use log::{debug, error};
/// Office subsystem root directory name
const OFFICE_DIR_NAME: &str = "Office";
/// Office dialog history directory name
const OFFICE_DIALOG_HISTORY_DIR_NAME: &str = "OfficeDialogHistory";
/// Common statistics file name shared by every subsystem.
const STATISTICS_FILE_NAME: &str = "statistics.json";
/// Office session metadata file name (one per session project).
const OFFICE_SESSION_METADATA_FILE_NAME: &str = "metadata.json";
/// Office subsystem root directory: HippoX/subsystem/Office
pub fn get_office_root_dir() -> std::path::PathBuf {
    get_app_root_dir().join(SUB_SYSTEM_PATH).join(OFFICE_DIR_NAME)
}
/// Office dialog history directory: HippoX/subsystem/Office/OfficeDialogHistory
pub fn get_office_dialog_history_dir() -> std::path::PathBuf {
    get_office_root_dir().join(OFFICE_DIALOG_HISTORY_DIR_NAME)
}
/// Get the on-disk directory path of a Office session project.
pub fn get_office_session_dir_path(session_id: &str) -> std::path::PathBuf {
    get_office_dialog_history_dir().join(session_id)
}
/// Office session metadata file:
/// HippoX/subsystem/InfiniteCanvas/OfficeDialogHistory/<session_id>/workspace/metadata.json
pub fn get_office_session_metadata_path(session_id: &str) -> std::path::PathBuf {
    get_office_session_dir_path(session_id).join("workspace").join(OFFICE_SESSION_METADATA_FILE_NAME)
}
/// Office statistics file: HippoX/subsystem/Office/OfficeDialogHistory/statistics.json
pub fn get_office_history_statistics() -> std::path::PathBuf {
    get_office_dialog_history_dir().join(STATISTICS_FILE_NAME)
}
/// Office session task dir:
/// HippoX/subsystem/InfiniteCanvas/OfficeDialogHistory/<session_id>/workspace/<task_id>
pub fn get_office_session_task_path(session_id: &str, task_id: &str) -> std::path::PathBuf {
    get_office_session_dir_path(session_id).join("workspace").join(task_id)
}
/// Office session task file dir:
/// HippoX/subsystem/InfiniteCanvas/OfficeDialogHistory/<session_id>/workspace/<task_id>/<file_id>
pub fn get_office_session_task_file_path(session_id: &str, task_id: &str, file_id: &str) -> std::path::PathBuf {
    get_office_session_dir_path(session_id).join("workspace").join(task_id).join(file_id)
}
/// Office session task file metadata path:
/// HippoX/subsystem/InfiniteCanvas/OfficeDialogHistory/<session_id>/workspace/<task_id>/<file_id>/metadata.json
pub fn get_office_session_task_file_metadata_path(session_id: &str, task_id: &str, file_id: &str) -> std::path::PathBuf {
    get_office_session_task_file_path(session_id, task_id, file_id).join("metadata.json")
}

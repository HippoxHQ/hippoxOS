//! Office session metadata cache with async persistence.
use super::types::OfficeSessionMetadata;
use crate::commons::FileUtils;
use crate::subsystem::get_office_session_metadata_path;
use dashmap::DashMap;
use parking_lot::RwLock;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::mpsc;
use tokio::time;
/// Flush interval: batch window for async disk writes.
const FLUSH_INTERVAL_MILLIS: u64 = 100;
/// Office session metadata cache entry - holds the in-memory data.
#[derive(Clone)]
pub struct OfficeSessionMetadataCacheEntry {
    /// The cached metadata (memory is the source of truth).
    pub metadata: Arc<RwLock<OfficeSessionMetadata>>,
}
impl OfficeSessionMetadataCacheEntry {
    /// Create a new cache entry from metadata.
    pub fn new(metadata: OfficeSessionMetadata) -> Self {
        Self { metadata: Arc::new(RwLock::new(metadata)) }
    }
}
/// Office session metadata persistence request for async disk write.
#[derive(Debug, Clone)]
pub struct OfficeSessionMetadataPersistenceRequest {
    pub session_id: String,
    pub metadata: OfficeSessionMetadata,
}
/// Office session metadata cache manager with async persistence.
#[derive(Clone)]
pub struct OfficeSessionMetadataCacheManager {
    /// In-memory cache: session_id -> OfficeSessionMetadataCacheEntry
    cache: Arc<DashMap<String, OfficeSessionMetadataCacheEntry>>,
    /// Persistence queue sender
    persistence_tx: mpsc::UnboundedSender<OfficeSessionMetadataPersistenceRequest>,
}
impl OfficeSessionMetadataCacheManager {
    /// Create a new cache manager with background persistence worker.
    pub fn new() -> Self {
        let (tx, mut rx) = mpsc::unbounded_channel::<OfficeSessionMetadataPersistenceRequest>();
        // Spawn background worker for batched persistence
        tokio::spawn(async move {
            let mut pending_requests: std::collections::HashMap<String, OfficeSessionMetadataPersistenceRequest> = std::collections::HashMap::new();
            let mut last_flush = Instant::now();
            let flush_interval = Duration::from_millis(FLUSH_INTERVAL_MILLIS);
            loop {
                tokio::select! {
                    Some(req) = rx.recv() => {
                        // Merge requests for same session (keep latest)
                        pending_requests.insert(req.session_id.clone(), req);
                    }
                    _ = time::sleep(flush_interval) => {
                        if !pending_requests.is_empty() && last_flush.elapsed() >= flush_interval {
                            let requests: Vec<OfficeSessionMetadataPersistenceRequest> =
                                pending_requests
                                    .drain()
                                    .map(|(_, req)| req)
                                    .collect();
                            for req in requests {
                                let session_id = req.session_id;
                                let metadata = req.metadata;
                                tokio::task::spawn_blocking(move || {
                                    if let Err(e) =
                                        Self::save_session_metadata_to_disk(&session_id, &metadata)
                                    {
                                        log::error!(
                                            "[OfficeCache] Failed to persist session {}: {}",
                                            session_id,
                                            e
                                        );
                                    } else {
                                        log::debug!(
                                            "[OfficeCache] Successfully persisted session {}",
                                            session_id
                                        );
                                    }
                                });
                            }
                            last_flush = Instant::now();
                        }
                    }
                }
            }
        });
        Self { cache: Arc::new(DashMap::new()), persistence_tx: tx }
    }
    /// ONLY used for initial load when cache is empty.
    fn load_session_metadata_from_disk(session_id: &str) -> Result<OfficeSessionMetadata, String> {
        let metadata_path = get_office_session_metadata_path(session_id);
        if !FileUtils::path_exists(&metadata_path) {
            return Err(format!("Office session metadata not found: {}", session_id));
        }
        let content = FileUtils::read_file_to_string(&metadata_path).map_err(|e| format!("Failed to read office session metadata: {:?}", e))?;
        let metadata: OfficeSessionMetadata =
            serde_json::from_str(&content).map_err(|e| format!("Failed to parse office session metadata: {:?}", e))?;
        Ok(metadata)
    }
    /// ONLY called by background worker.
    fn save_session_metadata_to_disk(session_id: &str, metadata: &OfficeSessionMetadata) -> Result<(), String> {
        let metadata_path = get_office_session_metadata_path(session_id);
        if let Some(parent) = metadata_path.parent() {
            let _ = FileUtils::ensure_dir(parent);
        }
        let content = serde_json::to_string_pretty(metadata).map_err(|e| format!("Failed to serialize office session metadata: {:?}", e))?;
        FileUtils::write_file(&metadata_path, content.as_bytes()).map_err(|e| format!("Failed to save office session metadata: {:?}", e))?;
        Ok(())
    }
    /// Ensure session is loaded into memory.
    fn ensure_loaded(&self, session_id: &str) -> Result<Arc<RwLock<OfficeSessionMetadata>>, String> {
        // Check if already in cache
        if let Some(entry) = self.cache.get(session_id) {
            return Ok(entry.metadata.clone());
        }
        // load from disk or create new
        log::debug!("[OfficeCache] Loading session {} from disk", session_id);
        match Self::load_session_metadata_from_disk(session_id) {
            Ok(metadata) => {
                let entry = OfficeSessionMetadataCacheEntry::new(metadata);
                let arc = entry.metadata.clone();
                self.cache.insert(session_id.to_string(), entry);
                log::debug!("[OfficeCache] Loaded session {} from disk", session_id);
                Ok(arc)
            }
            Err(e) => {
                // File doesn't exist - create a new empty OfficeSessionMetadata
                log::debug!("[OfficeCache] Session {} not found on disk, creating new: {}", session_id, e);
                let metadata = OfficeSessionMetadata::new(session_id, "", "");
                let entry = OfficeSessionMetadataCacheEntry::new(metadata);
                let arc = entry.metadata.clone();
                self.cache.insert(session_id.to_string(), entry);
                Ok(arc)
            }
        }
    }
    /// Get session metadata from memory.
    pub fn get_or_load(&self, session_id: &str) -> Result<Arc<RwLock<OfficeSessionMetadata>>, String> {
        self.ensure_loaded(session_id)
    }
    /// Update session metadata in memory immediately.
    pub fn update<F>(&self, session_id: &str, update_fn: F) -> Result<(), String>
    where
        F: FnOnce(&mut OfficeSessionMetadata) -> Result<(), String>,
    {
        // Ensure session is loaded into memory
        let arc = self.ensure_loaded(session_id)?;
        // Update metadata in memory
        let mut guard = arc.write();
        update_fn(&mut guard)?;
        let metadata_clone = guard.clone();
        drop(guard);
        // Queue async persistence (non-blocking)
        let req = OfficeSessionMetadataPersistenceRequest { session_id: session_id.to_string(), metadata: metadata_clone };
        if let Err(e) = self.persistence_tx.send(req) {
            log::error!("[OfficeCache] Failed to enqueue persistence for session {}: {}", session_id, e);
        } else {
            log::debug!("[OfficeCache] Enqueued persistence for session {}", session_id);
        }
        Ok(())
    }
    /// Get metadata as a clone (read-only) from memory.
    pub fn get_clone(&self, session_id: &str) -> Result<OfficeSessionMetadata, String> {
        let arc = self.get_or_load(session_id)?;
        let guard = arc.read();
        Ok(guard.clone())
    }
    /// Get metadata reference from memory (for read operations).
    pub fn get_metadata(&self, session_id: &str) -> Result<Arc<RwLock<OfficeSessionMetadata>>, String> {
        self.get_or_load(session_id)
    }
    /// Check if session is loaded in memory.
    pub fn is_loaded(&self, session_id: &str) -> bool {
        self.cache.contains_key(session_id)
    }
    /// Force immediate persistence to disk (blocking).
    pub fn force_sync(&self, session_id: &str) -> Result<(), String> {
        // Ensure session is loaded
        let arc = self.ensure_loaded(session_id)?;
        let guard = arc.read();
        let metadata = guard.clone();
        drop(guard);
        Self::save_session_metadata_to_disk(session_id, &metadata)?;
        log::debug!("[OfficeCache] Force synced session {}", session_id);
        Ok(())
    }
    /// Remove session from cache (for session close).
    pub fn evict(&self, session_id: &str) {
        self.cache.remove(session_id);
        log::debug!("[OfficeCache] Evicted session {}", session_id);
    }
    /// Invalidate cache entry (force reload on next access).
    pub fn invalidate(&self, session_id: &str) {
        self.cache.remove(session_id);
        log::debug!("[OfficeCache] Invalidated session {}", session_id);
    }
    /// Get cache statistics.
    pub fn stats(&self) -> OfficeSessionMetadataCacheStats {
        let entries = self.cache.len();
        OfficeSessionMetadataCacheStats { entries }
    }
}
/// Office session metadata cache statistics.
#[derive(Debug, Clone, Copy)]
pub struct OfficeSessionMetadataCacheStats {
    pub entries: usize,
}
/// Global cache instance.
use lazy_static::lazy_static;
lazy_static! {
    pub static ref OFFICE_SESSION_METADATA_CACHE: OfficeSessionMetadataCacheManager = OfficeSessionMetadataCacheManager::new();
}

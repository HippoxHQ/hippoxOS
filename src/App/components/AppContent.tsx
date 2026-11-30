import React, { useState, useRef, useCallback, useEffect } from "react";
import { MessageSquare, MapPin, BarChart3 } from "lucide-react";
import CustomDragCursor from "../../components/CustomDragCursor";
import GlobalDragOverlay from "../../components/GlobalDragOverlay";
import BottomBar from "../../components/BottomBar";
import Dialog from "../../components/Dialog";
import MenuPanel from "../../components/MenuPanel";
import Sidebar from "../../components/Sidebar";
import Toast from "../../components/Toast";
import TopBar from "../../components/TopBar";
import WelcomePage from "../../pages/WelcomePage";
import { ContentPanelView } from "../hooks/useMenuPanel";
import TaskQueuePanel from "../../components/MenuPanel/TaskQueuePanel";
import WorkspacePanel from "../../components/MenuPanel/Workspace";
import WorkspaceConfig from "../../components/MenuPanel/SystemConfig/WorkspaceConfig";
import LogsPanel from "../../components/MenuPanel/LogsPanel";
import StorageConfig from "../../components/MenuPanel/SystemConfig/StorageConfig";
import SettingsPanel, { SettingsSubView } from "../../components/MenuPanel/SettingsPanel";
import EngineContainerPanel from "../../components/MenuPanel/EngineConfig/EngineContainerPanel";
import EngineDatabasePanel from "../../components/MenuPanel/EngineConfig/EngineDatabasePanel";
import EngineNetworkPanel from "../../components/MenuPanel/EngineConfig/EngineNetworkPanel";
import EngineNotificationPanel from "../../components/MenuPanel/EngineConfig/EngineNotificationPanel";
import { Language, Theme } from "../../types/types";
import { UploadFile } from "../../core/types";
import ScheduledTasksManager from "../../pages/ScheduledTasksPage";
import SkillsManager from "../../pages/SkillsManagerPage";
import UserProfile from "../../pages/UserProfilePage";
import FunctionPanel from "../../components/FunctionPanel/FunctionPanel";
import { FunctionPanelController } from "../../components/FunctionPanel/hooks/useFunctionPanelController";
import CodeEditorPage from "../../subsystem/CodeEditor";
import GeneralChatPage from "../../subsystem/GeneralChat";
import MapsPage from "../../subsystem/Maps";
import SandBox3DPage from "../../subsystem/SandBox3D";
import FinancePage from "../../subsystem/Finance";
import BlockchainPage from "../../subsystem/Blockchain";
import ImageEditorPage from "../../subsystem/ImageEditor";
import PixelEditorPage from "../../subsystem/PixelEditor";
import DataBaseClientPage from "../../subsystem/DataBaseClient";
import DockerClientPage from "../../subsystem/DockerClient";
import ApiClientPage from "../../subsystem/ApiClient";
import { MENU_PANEL_WIDTH } from "../constants";
import { APP_WINDOW_EVENTS, getSubsystemEventInfo, onNleImportAicv, onOpenSubsystem } from "../AppWindowEventManager";
import OfficePage from "../../subsystem/Office";
import NLESystem from "../../subsystem/nle";
import InfiniteCanvasPage from "../../subsystem/InfiniteCanvas";
declare global {
  interface Window {
    __pageResources: {
      [pageKey: string]: {
        wsConnections: WebSocket[];
        timers: (number | NodeJS.Timeout)[];
        eventListeners: Array<{
          target: EventTarget;
          event: string;
          handler: EventListenerOrEventListenerObject;
        }>;
        destroyableInstances: Array<{ destroy: () => void; name?: string }>;
        cleanupCallbacks: Array<() => void>;
        isDestroying: boolean;
        destroyStartTime: number;
      };
    };
    __pageCleanupInProgress: Record<string, boolean>;
    __pendingPageSwitch: string | null;
    __pageSwitchLock: boolean;
    // Global chart instance for cleanup
    __chartInstance: any;
    __chartStateManager: any;
    __chartDataCache: any;
    // Global map instance for cleanup
    __mapInstance: any;
    // Global code editor instance for cleanup
    __codeEditorInstance: any;
    // Global video editor instance for cleanup
    __videoEditorInstance: any;
    // Global audio editor instance for cleanup
    __audioEditorInstance: any;
    // Global sandbox3d instance for cleanup
    __sandbox3dInstance: any;
    // Global general chat instance for cleanup
    __generalChatInstance: any;
    // Global blockchain instance for cleanup
    __blockchainInstance: any;
    // Global instances for new subsystems
    __imageEditorInstance: any;
    __pixelEditorInstance: any;
    __databaseClientInstance: any;
    __dockerClientInstance: any;
    __apiClientInstance: any;
    __infiniteCanvasInstance: any;
    __officeInstance: any;
  }
}
if (typeof window !== "undefined") {
  if (!window.__pageResources) {
    window.__pageResources = {};
  }
  if (!window.__pageCleanupInProgress) {
    window.__pageCleanupInProgress = {};
  }
  if (window.__pendingPageSwitch === undefined) {
    window.__pendingPageSwitch = null;
  }
  if (window.__pageSwitchLock === undefined) {
    window.__pageSwitchLock = false;
  }
}
/**
 * Page type constants - all destroyable pages
 */
const PAGE_TYPES = {
  GENERAL_CHAT: "generalChat",
  CHART_CHAT: "chartChat",
  MAP_CHAT: "mapChat",
  CODE_EDITOR: "codeEditorChat",
  VIDEO_EDITOR: "videoEditor",
  AUDIO_EDITOR: "audioEditor",
  SANDBOX_3D: "sandbox3d",
  BLOCKCHAIN: "blockchain",
  // New subsystem pages
  IMAGE_EDITOR: "imageEditor",
  PIXEL_EDITOR: "pixelEditor",
  DATABASE_CLIENT: "databaseClient",
  DOCKER_CLIENT: "dockerClient",
  API_CLIENT: "apiClient",
  SKILLS_MANAGER: "skillsManager",
  SCHEDULED_TASKS: "scheduledTasks",
  USER_PROFILE: "userProfile",
  TASK_QUEUE: "taskQueue",
  WORKSPACE: "workspace",
  WORKSPACE_CONFIG: "workspaceConfig",
  LOGS: "logs",
  STORAGE: "storage",
  SETTINGS: "settings",
  ENGINE_GROUP: "engine_group",
  STORY_CANVAS: "infiniteCanvas",
  OFFICE: "office",
} as const;
type PageType = (typeof PAGE_TYPES)[keyof typeof PAGE_TYPES];
/**
 * All subsystem page keys that should be destroyed on switch
 */
const SUBSYSTEM_PAGES: PageType[] = [
  PAGE_TYPES.GENERAL_CHAT,
  PAGE_TYPES.CHART_CHAT,
  PAGE_TYPES.MAP_CHAT,
  PAGE_TYPES.CODE_EDITOR,
  PAGE_TYPES.VIDEO_EDITOR,
  PAGE_TYPES.AUDIO_EDITOR,
  PAGE_TYPES.SANDBOX_3D,
  PAGE_TYPES.BLOCKCHAIN,
  PAGE_TYPES.IMAGE_EDITOR,
  PAGE_TYPES.PIXEL_EDITOR,
  PAGE_TYPES.DATABASE_CLIENT,
  PAGE_TYPES.DOCKER_CLIENT,
  PAGE_TYPES.API_CLIENT,
  PAGE_TYPES.API_CLIENT,
  PAGE_TYPES.STORY_CANVAS,
  PAGE_TYPES.OFFICE,
];
function cleanupPageResources(pageKey: PageType): void {
  try {
    switch (pageKey) {
      case PAGE_TYPES.CHART_CHAT:
        // Cleanup chart instance
        if (window.__chartInstance) {
          try {
            window.__chartInstance.destroy?.();
          } catch (e) {}
          window.__chartInstance = null;
        }
        if (window.__chartStateManager) {
          try {
            window.__chartStateManager.clear?.();
          } catch (e) {}
          window.__chartStateManager = null;
        }
        window.__chartDataCache = null;
        break;
      case PAGE_TYPES.MAP_CHAT:
        // Cleanup map instance
        if (window.__mapInstance) {
          try {
            window.__mapInstance.destroy?.();
          } catch (e) {}
          window.__mapInstance = null;
        }
        break;
      case PAGE_TYPES.CODE_EDITOR:
        // Cleanup code editor instance
        if (window.__codeEditorInstance) {
          try {
            window.__codeEditorInstance.destroy?.();
          } catch (e) {}
          window.__codeEditorInstance = null;
        }
        break;
      case PAGE_TYPES.VIDEO_EDITOR:
        // Cleanup video editor instance
        if (window.__videoEditorInstance) {
          try {
            window.__videoEditorInstance.destroy?.();
          } catch (e) {}
          window.__videoEditorInstance = null;
        }
        break;
      case PAGE_TYPES.AUDIO_EDITOR:
        // Cleanup audio editor instance
        if (window.__audioEditorInstance) {
          try {
            window.__audioEditorInstance.destroy?.();
          } catch (e) {}
          window.__audioEditorInstance = null;
        }
        break;
      case PAGE_TYPES.SANDBOX_3D:
        // Cleanup sandbox3d instance
        if (window.__sandbox3dInstance) {
          try {
            window.__sandbox3dInstance.destroy?.();
          } catch (e) {}
          window.__sandbox3dInstance = null;
        }
        break;
      case PAGE_TYPES.BLOCKCHAIN:
        // Cleanup blockchain instance
        if (window.__blockchainInstance) {
          try {
            window.__blockchainInstance.destroy?.();
          } catch (e) {}
          window.__blockchainInstance = null;
        }
        break;
      case PAGE_TYPES.GENERAL_CHAT:
        // Cleanup general chat instance
        if (window.__generalChatInstance) {
          try {
            window.__generalChatInstance.destroy?.();
          } catch (e) {}
          window.__generalChatInstance = null;
        }
        break;
      case PAGE_TYPES.IMAGE_EDITOR:
        // Cleanup image editor instance
        if (window.__imageEditorInstance) {
          try {
            window.__imageEditorInstance.destroy?.();
          } catch (e) {}
          window.__imageEditorInstance = null;
        }
        break;
      case PAGE_TYPES.PIXEL_EDITOR:
        // Cleanup pixel editor instance
        if (window.__pixelEditorInstance) {
          try {
            window.__pixelEditorInstance.destroy?.();
          } catch (e) {}
          window.__pixelEditorInstance = null;
        }
        break;
      case PAGE_TYPES.DATABASE_CLIENT:
        // Cleanup database client instance
        if (window.__databaseClientInstance) {
          try {
            window.__databaseClientInstance.destroy?.();
          } catch (e) {}
          window.__databaseClientInstance = null;
        }
        break;
      case PAGE_TYPES.DOCKER_CLIENT:
        // Cleanup docker client instance
        if (window.__dockerClientInstance) {
          try {
            window.__dockerClientInstance.destroy?.();
          } catch (e) {}
          window.__dockerClientInstance = null;
        }
        break;
      case PAGE_TYPES.API_CLIENT:
        // Cleanup api client instance
        if (window.__apiClientInstance) {
          try {
            window.__apiClientInstance.destroy?.();
          } catch (e) {}
          window.__apiClientInstance = null;
        }
        break;
      case PAGE_TYPES.STORY_CANVAS:
        if (window.__infiniteCanvasInstance) {
          try {
            window.__infiniteCanvasInstance.destroy?.();
          } catch (e) {}
          window.__infiniteCanvasInstance = null;
        }
        break;
      case PAGE_TYPES.OFFICE:
        if (window.__officeInstance) {
          try {
            window.__officeInstance.destroy?.();
          } catch (e) {}
          window.__officeInstance = null;
        }
        break;
      default:
        // Generic cleanup for other pages
        break;
    }
  } catch (error) {
    console.error(`[CLEANUP] Error cleaning up ${pageKey}:`, error);
  }
}
/**
 * Force destroy a page and clean up all its resources
 */
export const forceDestroyPage = (pageKey: string): void => {
  if (window.__pageCleanupInProgress?.[pageKey]) {
    return;
  }
  if (window.__pageCleanupInProgress) {
    window.__pageCleanupInProgress[pageKey] = true;
  }
  // First, run the specific cleanup for this page type
  if (SUBSYSTEM_PAGES.includes(pageKey as PageType)) {
    cleanupPageResources(pageKey as PageType);
  }
  const resources = window.__pageResources?.[pageKey];
  if (!resources) {
    if (window.__pageCleanupInProgress) {
      delete window.__pageCleanupInProgress[pageKey];
    }
    return;
  }
  resources.destroyStartTime = Date.now();
  resources.isDestroying = true;
  try {
    // Close all WebSocket connections
    if (resources.wsConnections && resources.wsConnections.length > 0) {
      resources.wsConnections.forEach((ws, index) => {
        try {
          if (ws && ws.readyState !== WebSocket.CLOSED && ws.readyState !== WebSocket.CLOSING) {
            ws.close(1000, "Page destroyed");
            ws.onmessage = null;
            ws.onopen = null;
            ws.onclose = null;
            ws.onerror = null;
          }
        } catch (e) {}
      });
      resources.wsConnections = [];
    }
    // Clear all timers
    if (resources.timers && resources.timers.length > 0) {
      resources.timers.forEach((timer) => {
        try {
          if (typeof timer === "number") {
            clearInterval(timer);
            clearTimeout(timer);
          } else {
            clearInterval(timer as NodeJS.Timeout);
            clearTimeout(timer as NodeJS.Timeout);
          }
        } catch (e) {}
      });
      resources.timers = [];
    }
    // Remove all event listeners
    if (resources.eventListeners && resources.eventListeners.length > 0) {
      resources.eventListeners.forEach(({ target, event, handler }) => {
        try {
          target.removeEventListener(event, handler);
        } catch (e) {}
      });
      resources.eventListeners = [];
    }
    // Destroy all destroyable instances
    if (resources.destroyableInstances && resources.destroyableInstances.length > 0) {
      resources.destroyableInstances.forEach((instance) => {
        try {
          if (instance && instance.destroy) {
            instance.destroy();
          }
        } catch (e) {}
      });
      resources.destroyableInstances = [];
    }
    // Execute all cleanup callbacks
    if (resources.cleanupCallbacks && resources.cleanupCallbacks.length > 0) {
      resources.cleanupCallbacks.forEach((callback) => {
        try {
          callback();
        } catch (e) {}
      });
      resources.cleanupCallbacks = [];
    }
    // Dispatch destroy events
    try {
      window.dispatchEvent(new CustomEvent(`__page_destroy_${pageKey}`));
      window.dispatchEvent(new CustomEvent("__page_destroy", { detail: { pageKey } }));
    } catch (e) {}
    delete window.__pageResources[pageKey];
  } catch (error) {
    console.error(`[DESTROY] Error during destruction of ${pageKey}:`, error);
  } finally {
    if (window.__pageCleanupInProgress) {
      delete window.__pageCleanupInProgress[pageKey];
    }
    window.__pageSwitchLock = false;
  }
};
/**
 * Register page resources for cleanup tracking
 */
export const registerPageResources = (
  pageKey: string,
  resources: {
    wsConnections?: WebSocket[];
    timers?: (number | NodeJS.Timeout)[];
    eventListeners?: Array<{ target: EventTarget; event: string; handler: EventListenerOrEventListenerObject }>;
    destroyableInstances?: Array<{ destroy: () => void; name?: string }>;
    cleanupCallbacks?: Array<() => void>;
  },
): (() => void) => {
  if (window.__pageCleanupInProgress?.[pageKey]) {
    return () => {};
  }
  if (!window.__pageResources) {
    window.__pageResources = {};
  }
  if (!window.__pageResources[pageKey]) {
    window.__pageResources[pageKey] = {
      wsConnections: [],
      timers: [],
      eventListeners: [],
      destroyableInstances: [],
      cleanupCallbacks: [],
      isDestroying: false,
      destroyStartTime: 0,
    };
  }
  const target = window.__pageResources[pageKey];
  if (resources.wsConnections) {
    target.wsConnections.push(...resources.wsConnections);
  }
  if (resources.timers) {
    target.timers.push(...resources.timers);
  }
  if (resources.eventListeners) {
    target.eventListeners.push(...resources.eventListeners);
  }
  if (resources.destroyableInstances) {
    target.destroyableInstances.push(...resources.destroyableInstances);
  }
  if (resources.cleanupCallbacks) {
    target.cleanupCallbacks.push(...resources.cleanupCallbacks);
  }
  return () => {};
};
interface AppContentProps {
  theme: Theme;
  onToggleTheme: () => void;
  language: Language;
  onToggleLanguage: () => void;
  t: (key: string) => string;
  currentSessionId: string;
  isLoading: boolean;
  onNewSession: () => void;
  onSwitchSession: (sessionId: string) => void;
  onSendMessage: (message: string, sessionId: string, files?: UploadFile[], workflowMode?: string) => void;
  onResetSession: () => void;
  shouldShowWelcome: () => boolean;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  menuPanelView: any;
  settingsSubView: SettingsSubView;
  engineSubView: any;
  menuPanelWidth: number;
  setMenuPanelWidth: (width: number) => void;
  currentContentPanel: ContentPanelView;
  onMenuClick: (view: string, subView?: string) => void;
  onCloseMenuPanel: () => void;
  onCloseContentPanel: () => void;
  onSaveConfig: (config: any) => void;
  initialEngineConfig: any;
  isFilePreviewOpen: boolean;
  previewFile: UploadFile | null;
  onFilePreview: (file: UploadFile) => void;
  onCloseFilePreview: () => void;
  executionLogs: any[];
  onClearLogs: () => void;
  isGlobalDragging: boolean;
  isDraggingOverInput: boolean;
  setIsDraggingOverInput: (value: boolean) => void;
  showDragCursor: boolean;
  layoutSwapMode: "terminal-left" | "chat-left";
  onLayoutSwapModeChange: (mode: "terminal-left" | "chat-left") => void;
  functionPanelPosition: "left" | "right";
  onFunctionPanelPositionChange: (position: "left" | "right") => void;
  onSendSkillMessage: (message: string, files?: UploadFile[]) => void;
  functionPanel: FunctionPanelController;
}
export function AppContent({
  theme,
  onToggleTheme,
  language,
  onToggleLanguage,
  t,
  currentSessionId,
  isLoading,
  onNewSession,
  onSwitchSession,
  onSendMessage,
  onResetSession,
  shouldShowWelcome,
  sidebarCollapsed,
  onToggleSidebar,
  menuPanelView,
  settingsSubView,
  engineSubView,
  menuPanelWidth,
  setMenuPanelWidth,
  currentContentPanel,
  onMenuClick,
  onCloseMenuPanel,
  onCloseContentPanel,
  onSaveConfig,
  initialEngineConfig,
  isFilePreviewOpen,
  previewFile,
  onFilePreview,
  onCloseFilePreview,
  executionLogs,
  onClearLogs,
  isGlobalDragging,
  isDraggingOverInput,
  setIsDraggingOverInput,
  showDragCursor,
  layoutSwapMode,
  onLayoutSwapModeChange,
  functionPanelPosition,
  onFunctionPanelPositionChange,
  onSendSkillMessage,
  functionPanel,
}: AppContentProps) {
  const MENU_PANEL_MIN_WIDTH = 240;
  const MENU_PANEL_MAX_WIDTH = 420;
  const showWelcome = shouldShowWelcome();
  // Function panel state
  const [functionPanelWidth, setFunctionPanelWidth] = useState<number>(480);
  const [functionPanelCollapsed, setFunctionPanelCollapsed] = useState<boolean>(false);
  const [isFunctionPanelMaximized, setIsFunctionPanelMaximized] = useState(false);
  const [prevMaximizedState, setPrevMaximizedState] = useState<boolean>(false);
  const [isFuncPanelResizeHover, setIsFuncPanelResizeHover] = useState(false);
  const [isMenuResizeHover, setIsMenuResizeHover] = useState(false);
  // Pending session requested via the OPEN_SUBSYSTEM event.
  const [pendingSession, setPendingSession] = useState<{ subsystem: string; sessionId: string } | null>(null);
  // Pending file path requested via the OPEN_SUBSYSTEM event (shell context menu).
  // Only consumed by subsystem pages that accept `initFilePath`.
  const [pendingFile, setPendingFile] = useState<{ subsystem: string; filePath: string } | null>(null);
  // AICV file path passed to the NLE subsystem via the NLE_IMPORT_AICV event.
  const [aicvFilePath, setAicvFilePath] = useState<string | null>(null);
  // Refs for page switching and resize
  const prevContentPanelRef = useRef<ContentPanelView | null>(null);
  const isFirstRenderRef = useRef<boolean>(true);
  const pendingCleanupRef = useRef<Set<string>>(new Set());
  const isDraggingFunctionPanel = useRef(false);
  const dragStartX = useRef(0);
  const dragStartWidth = useRef(0);
  /**
   * Listen for the OPEN_SUBSYSTEM event and switch to the target subsystem panel.
   */
  useEffect(() => {
    const cleanup = onOpenSubsystem(({ subsystem, sessionId, filePath }) => {
      if (!subsystem) return;
      // Audio editor keeps its own panel id so the page can select the audio
      // editing mode.
      const normalizedSubsystem = subsystem === "audio" ? "audioEditor" : subsystem;
      const target = getSubsystemEventInfo(normalizedSubsystem);
      if (!target) {
        // Unknown subsystem: fall back to general chat panel.
        onMenuClick("generalChat");
        return;
      }
      // Switch to the subsystem's content panel.
      onMenuClick(target.panel);
      // Remember the file path so the subsystem page can open it on mount.
      if (filePath) {
        setPendingFile({ subsystem: normalizedSubsystem, filePath });
      }
      // Remember the session id so the subsystem page can open it on mount.
      if (sessionId) {
        setPendingSession({ subsystem: normalizedSubsystem, sessionId });
      }
    });
    return cleanup;
  }, [onMenuClick]);
  /**
   * Listen for search result clicks and switch to the target subsystem session.
   */
  useEffect(() => {
    const handleSearchResult = (event: Event) => {
      const { subsystem, sessionId } = (event as CustomEvent).detail;
      console.log("[AppContent] SEARCH_RESULT received:", { subsystem, sessionId });
      if (!subsystem || !sessionId) return;
      const normalizedSubsystem = subsystem === "audio" ? "audioEditor" : subsystem;
      const target = getSubsystemEventInfo(normalizedSubsystem);
      console.log("[AppContent] Search result target:", { normalizedSubsystem, target });
      if (!target) {
        onMenuClick("generalChat");
        return;
      }
      onMenuClick(target.panel);
      setPendingSession({ subsystem: normalizedSubsystem, sessionId });
      // Dispatch sidebar selected event to highlight the subsystem
      window.dispatchEvent(
        new CustomEvent("SIDEBAR_SELECTED", {
          detail: { subsystem: normalizedSubsystem },
        }),
      );
      console.log("[AppContent] Set pendingSession:", { subsystem: normalizedSubsystem, sessionId });
    };
    window.addEventListener(APP_WINDOW_EVENTS.SEARCH_RESULT, handleSearchResult as EventListener);
    return () => {
      window.removeEventListener(APP_WINDOW_EVENTS.SEARCH_RESULT, handleSearchResult as EventListener);
    };
  }, [onMenuClick]);
  /**
   * Listen for the NLE_IMPORT_AICV event and switch to NLE subsystem with aicv file path.
   */
  useEffect(() => {
    const cleanup = onNleImportAicv(({ filePath }) => {
      if (!filePath) return;
      setAicvFilePath(filePath);
      onMenuClick("videoEditor");
      window.dispatchEvent(
        new CustomEvent(APP_WINDOW_EVENTS.SESSION_SELECTED, {
          detail: { sessionId: currentSessionId, subsystem: "video" },
        }),
      );
    });
    return cleanup;
  }, [onMenuClick, currentSessionId]);
  /**
   * Clear the pending session once the active panel no longer matches the
   * pending subsystem, so it is not re-applied on later remounts.
   */
  useEffect(() => {
    if (!pendingSession) return;
    const target = getSubsystemEventInfo(pendingSession.subsystem);
    if (!target || target.panel !== currentContentPanel) {
      setPendingSession(null);
    }
  }, [currentContentPanel, pendingSession]);
  /**
   * Clear the pending file once the active panel no longer matches the
   * pending subsystem, so it is not re-applied on later remounts.
   */
  useEffect(() => {
    if (!pendingFile) return;
    const target = getSubsystemEventInfo(pendingFile.subsystem);
    if (!target || target.panel !== currentContentPanel) {
      setPendingFile(null);
    }
  }, [currentContentPanel, pendingFile]);
  /**
   * Handle page switching with immediate cleanup
   * Destroys previous page and all its resources immediately
   */
  const performPageSwitch = useCallback((prevPage: ContentPanelView | null, currentPage: ContentPanelView | null) => {
    window.__pageSwitchLock = true;
    // 1. Clean up the previous page immediately
    if (prevPage) {
      const prevPageKey = prevPage as string;
      forceDestroyPage(prevPageKey);
    }
    // 2. If previous page was a subsystem page, force cleanup global resources
    if (prevPage && SUBSYSTEM_PAGES.includes(prevPage as PageType)) {
      cleanupPageResources(prevPage as PageType);
    }
    // 3. Destroy any other pages that are not the current one
    const allPageKeys = Object.keys(window.__pageResources || {});
    const currentPageKey = currentPage || PAGE_TYPES.GENERAL_CHAT;
    allPageKeys.forEach((pageKey) => {
      if (pageKey !== currentPageKey && !pendingCleanupRef.current.has(pageKey)) {
        pendingCleanupRef.current.add(pageKey);
        setTimeout(() => {
          forceDestroyPage(pageKey);
          pendingCleanupRef.current.delete(pageKey);
        }, 0);
      }
    });
    // 4. Clean up general chat if it's not the current page
    if (prevPage !== PAGE_TYPES.GENERAL_CHAT && currentPage !== PAGE_TYPES.GENERAL_CHAT) {
      forceDestroyPage(PAGE_TYPES.GENERAL_CHAT);
    }
    window.__pageSwitchLock = false;
  }, []);
  /**
   * Monitor page changes and trigger cleanup
   */
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      prevContentPanelRef.current = currentContentPanel;
      return;
    }
    const prevPage = prevContentPanelRef.current;
    const currentPage = currentContentPanel;
    if (prevPage === currentPage) {
      return;
    }
    // Perform page switch with immediate cleanup
    performPageSwitch(prevPage, currentPage);
    prevContentPanelRef.current = currentPage;
  }, [currentContentPanel, performPageSwitch]);
  /**
   * Toggle function panel maximize state
   */
  const toggleFunctionPanelMaximize = useCallback(() => {
    setIsFunctionPanelMaximized((prev) => !prev);
  }, []);
  /**
   * Save function panel width to localStorage
   */
  const saveFunctionPanelWidth = useCallback((w: number) => {
    localStorage.setItem("hippox-function-panel-width", w.toString());
  }, []);
  /**
   * Save function panel collapsed state to localStorage
   */
  const saveFunctionPanelCollapsed = useCallback((collapsed: boolean) => {
    localStorage.setItem("hippox-function-panel-collapsed", collapsed.toString());
  }, []);
  /**
   * Toggle function panel collapse state
   */
  const toggleFunctionPanelCollapse = useCallback(() => {
    setFunctionPanelCollapsed((prev) => {
      const newState = !prev;
      saveFunctionPanelCollapsed(newState);
      if (newState) {
        setPrevMaximizedState(isFunctionPanelMaximized);
        if (isFunctionPanelMaximized) {
          setIsFunctionPanelMaximized(false);
        }
      } else {
        if (prevMaximizedState) {
          setIsFunctionPanelMaximized(true);
        }
      }
      return newState;
    });
  }, [saveFunctionPanelCollapsed, isFunctionPanelMaximized, prevMaximizedState]);
  /**
   * Handle function panel resize mouse down
   */
  const handleFunctionPanelResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      isDraggingFunctionPanel.current = true;
      dragStartX.current = e.clientX;
      dragStartWidth.current = functionPanelWidth;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    },
    [functionPanelWidth],
  );
  /**
   * Function panel resize mouse move and up handlers
   */
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDraggingFunctionPanel.current) return;
      const delta = e.clientX - dragStartX.current;
      const adjustedDelta = functionPanelPosition === "right" ? -delta : delta;
      const newWidth = Math.min(800, Math.max(320, dragStartWidth.current + adjustedDelta));
      if (newWidth !== functionPanelWidth) {
        setFunctionPanelWidth(newWidth);
        saveFunctionPanelWidth(newWidth);
      }
    };
    const onMouseUp = () => {
      if (isDraggingFunctionPanel.current) {
        isDraggingFunctionPanel.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [functionPanelWidth, saveFunctionPanelWidth, functionPanelPosition]);
  /**
   * Handle maximize toggle from window event
   */
  useEffect(() => {
    const handleToggleMaximize = () => {
      setIsFunctionPanelMaximized((prev) => !prev);
    };
    window.addEventListener("toggle-function-panel-maximize", handleToggleMaximize);
    return () => {
      window.removeEventListener("toggle-function-panel-maximize", handleToggleMaximize);
    };
  }, []);
  /**
   * Restore function panel state from localStorage
   */
  useEffect(() => {
    const saved = localStorage.getItem("hippox-function-panel-width");
    if (saved) {
      const w = parseFloat(saved);
      if (!isNaN(w) && w > 0) setFunctionPanelWidth(w);
    }
    const savedCollapsed = localStorage.getItem("hippox-function-panel-collapsed");
    if (savedCollapsed) {
      setFunctionPanelCollapsed(savedCollapsed === "true");
    }
  }, []);
  /**
   * Handle session switch - minimize function panel
   */
  useEffect(() => {
    const handleSessionSwitch = () => {
      if (isFunctionPanelMaximized) {
        setIsFunctionPanelMaximized(false);
        setFunctionPanelWidth((prev) => prev);
      }
    };
    window.addEventListener("session-created", handleSessionSwitch);
    return () => {
      window.removeEventListener("session-created", handleSessionSwitch);
    };
  }, [isFunctionPanelMaximized]);
  /**
   * Minimize function panel when content panel changes
   */
  useEffect(() => {
    if (isFunctionPanelMaximized) {
      setIsFunctionPanelMaximized(false);
    }
  }, [currentContentPanel]);
  /**
   * Clear the aicv file path once the active panel no longer matches the video editor.
   */
  useEffect(() => {
    if (currentContentPanel !== "videoEditor") {
      setAicvFilePath(null);
    }
  }, [currentContentPanel]);
  /**
   * Handle file click - preview file and open function panel
   */
  const handleFileClick = (file: UploadFile) => {
    onFilePreview(file);
    functionPanel.openPreview(file);
  };
  /**
   * Render engine configuration panel based on subview
   */
  const renderEngineConfig = () => {
    switch (engineSubView) {
      case "engine_database":
        return <EngineDatabasePanel t={t} initialConfig={initialEngineConfig} onSave={onSaveConfig} />;
      case "engine_network":
        return <EngineNetworkPanel t={t} initialConfig={initialEngineConfig} onSave={onSaveConfig} />;
      case "engine_container":
        return <EngineContainerPanel t={t} initialConfig={initialEngineConfig} onSave={onSaveConfig} />;
      case "engine_notification":
        return <EngineNotificationPanel t={t} initialConfig={initialEngineConfig} onSave={onSaveConfig} />;
      default:
        return null;
    }
  };
  // Styles
  const styles = {
    mainLayout: {
      display: "flex" as const,
      flex: 1,
      overflow: "hidden" as const,
      position: "relative" as const,
    },
    contentArea: {
      flex: 1,
      overflow: "hidden" as const,
      display: "flex" as const,
      flexDirection: "column" as const,
    },
    handleLine: {
      position: "absolute" as const,
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "2px",
      height: "40px",
      background: "var(--text-muted)",
      borderRadius: "2px",
      opacity: 0.5,
      zIndex: 11,
    },
    functionPanelResizeHandle: {
      width: "1px",
      background: "var(--border-color)",
      cursor: "col-resize" as const,
      flexShrink: 0,
      position: "relative" as const,
      transition: "width 0.15s, background 0.15s",
    },
    functionPanelResizeHandleLine: {
      position: "absolute" as const,
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "2px",
      height: "40px",
      background: "var(--text-muted)",
      borderRadius: "2px",
      opacity: 0.5,
      zIndex: 11,
    },
  };
  const renderSubsystemPage = (pageKey: PageType, element: React.ReactNode): React.ReactNode => {
    return (
      <div key={pageKey} data-page-key={pageKey} style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }}>
        {element}
      </div>
    );
  };
  /**
   * resolve the pending session id for a given subsystem.
   */
  const getPendingSessionId = (...subsystems: string[]): string | null => {
    if (!pendingSession) return null;
    if (subsystems.includes(pendingSession.subsystem)) {
      return pendingSession.sessionId;
    }
    return null;
  };
  /**
   * resolve the pending file path for a given subsystem.
   */
  const getPendingFilePath = (...subsystems: string[]): string | null => {
    if (!pendingFile) return null;
    if (subsystems.includes(pendingFile.subsystem)) {
      return pendingFile.filePath;
    }
    return null;
  };
  /**
   * Render the main layout content
   */
  const renderMainLayout = () => {
    const isChatPage = !currentContentPanel || currentContentPanel === "generalChat";
    const isMapPage = currentContentPanel === "mapChat";
    const isChartPage = currentContentPanel === "chartChat";
    const isCodeEditorChat = currentContentPanel === "codeEditorChat";
    const isVideoEditor = currentContentPanel === "videoEditor";
    const isAudioEditor = currentContentPanel === "audioEditor";
    const isSandbox3d = currentContentPanel === "sandbox3d";
    const isBlockchain = currentContentPanel === "blockchain";
    const isImageEditor = currentContentPanel === "imageEditor";
    const isPixelEditor = currentContentPanel === "pixelEditor";
    const isDatabaseClient = currentContentPanel === "databaseClient";
    const isDockerClient = currentContentPanel === "dockerClient";
    const isApiClient = currentContentPanel === "apiClient";
    const isInfiniteCanvas = currentContentPanel === "infiniteCanvas";
    const isOffice = currentContentPanel === "office";
    let contentElement: React.ReactNode;
    if (isChatPage) {
      if (showWelcome && !currentContentPanel) {
        contentElement = (
          <WelcomePage
            onSendMessage={(msg, files, workflowMode) => onSendMessage(msg, currentSessionId, files, workflowMode)}
            t={t}
            onDragOverInputChange={setIsDraggingOverInput}
            onNavigateTo={(pageId) => {
              onMenuClick(pageId);
            }}
          />
        );
      } else {
        contentElement = renderSubsystemPage(
          PAGE_TYPES.GENERAL_CHAT,
          <GeneralChatPage
            layoutMode="horizontal"
            onLayoutModeChange={() => {}}
            leftTitle={t("chat.title") || "Chat"}
            rightTitle={t("terminal.title") || "Terminal"}
            isFunctionPanelMaximized={functionPanel.isOpen ? isFunctionPanelMaximized : false}
            currentSessionId={currentSessionId}
            onSwitchSession={(sessionId) => {
              onSwitchSession(sessionId);
            }}
            onCloseSkillsManager={onCloseContentPanel}
            t={t}
            onSendMessage={onSendMessage}
            onFileClick={handleFileClick}
            language={language}
            onDragOverInputChange={setIsDraggingOverInput}
            executionLogs={executionLogs}
            onClearLogs={onClearLogs}
          />,
        );
      }
    } else if (isMapPage) {
      contentElement = renderSubsystemPage(
        PAGE_TYPES.MAP_CHAT,
        <MapsPage
          layoutMode="horizontal"
          onLayoutModeChange={() => {}}
          leftTitle={t("chat.title") || "Chat"}
          rightTitle="Map"
          leftIcon={<MessageSquare size={18} />}
          rightIcon={<MapPin size={18} />}
          isFunctionPanelMaximized={functionPanel.isOpen ? isFunctionPanelMaximized : false}
          onCloseSkillsManager={onCloseContentPanel}
          t={t}
          theme={theme === "dark" ? "dark" : "light"}
          i18n={language === "zh" ? "zh-cn" : "en"}
          onFileClick={handleFileClick}
          language={language}
          onDragOverInputChange={setIsDraggingOverInput}
          executionLogs={executionLogs}
          onClearLogs={onClearLogs}
          initSessionId={getPendingSessionId("map")}
        />,
      );
    } else if (isChartPage) {
      contentElement = renderSubsystemPage(
        PAGE_TYPES.CHART_CHAT,
        <FinancePage
          layoutMode="horizontal"
          onLayoutModeChange={() => {}}
          leftTitle={t("chat.title") || "Chat"}
          rightTitle="Chart"
          leftIcon={<MessageSquare size={18} />}
          rightIcon={<BarChart3 size={18} />}
          isFunctionPanelMaximized={functionPanel.isOpen ? isFunctionPanelMaximized : false}
          t={t}
          theme={theme === "dark" ? "dark" : "light"}
          i18n={language === "zh" ? "zh-cn" : "en"}
          onFileClick={handleFileClick}
          language={language}
          onDragOverInputChange={setIsDraggingOverInput}
          executionLogs={executionLogs}
          onClearLogs={onClearLogs}
          initSessionId={getPendingSessionId("chart", "finance", "financial_analysis")}
        />,
      );
    } else if (isCodeEditorChat) {
      contentElement = renderSubsystemPage(
        PAGE_TYPES.CODE_EDITOR,
        <CodeEditorPage
          layoutMode="horizontal"
          onLayoutModeChange={() => {}}
          leftTitle={t("chat.title") || "Chat"}
          rightTitle={t("codeEditor.title") || "Code Editor"}
          isFunctionPanelMaximized={functionPanel.isOpen ? isFunctionPanelMaximized : false}
          onCloseSkillsManager={onCloseContentPanel}
          t={t}
          theme={theme === "dark" ? "dark" : "light"}
          i18n={language === "zh" ? "zh-cn" : "en"}
          onFileClick={handleFileClick}
          language={language}
          onDragOverInputChange={setIsDraggingOverInput}
          executionLogs={executionLogs}
          onClearLogs={onClearLogs}
          initSessionId={getPendingSessionId("codeeditor")}
        />,
      );
    } else if (isVideoEditor) {
      contentElement = renderSubsystemPage(
        PAGE_TYPES.VIDEO_EDITOR,
        <NLESystem t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("video", "videoediting")} initFilePath={getPendingFilePath("video", "videoediting")} nleEditMode="video" aicvFilePath={aicvFilePath} />,
      );
    } else if (isAudioEditor) {
      contentElement = renderSubsystemPage(
        PAGE_TYPES.AUDIO_EDITOR,
        <NLESystem t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("audioEditor", "audioediting", "audio")} initFilePath={getPendingFilePath("audioEditor", "audioediting", "audio")} nleEditMode="audio" />,
      );
    } else if (isSandbox3d) {
      contentElement = renderSubsystemPage(PAGE_TYPES.SANDBOX_3D, <SandBox3DPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("sandbox3d")} />);
    } else if (isBlockchain) {
      contentElement = renderSubsystemPage(PAGE_TYPES.BLOCKCHAIN, <BlockchainPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("blockchain")} />);
    } else if (isImageEditor) {
      // Render the image editor page
      contentElement = renderSubsystemPage(PAGE_TYPES.IMAGE_EDITOR, <ImageEditorPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("imageEditor", "imageeditor")} />);
    } else if (isPixelEditor) {
      // Render the pixel editor page
      contentElement = renderSubsystemPage(PAGE_TYPES.PIXEL_EDITOR, <PixelEditorPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("pixelEditor", "pixeleditor")} />);
    } else if (isDatabaseClient) {
      // Render the database client page
      contentElement = renderSubsystemPage(PAGE_TYPES.DATABASE_CLIENT, <DataBaseClientPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("databaseClient", "databaseclient")} />);
    } else if (isDockerClient) {
      // Render the docker client page
      contentElement = renderSubsystemPage(PAGE_TYPES.DOCKER_CLIENT, <DockerClientPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("dockerClient", "dockerclient")} />);
    } else if (isApiClient) {
      // Render the API client page
      contentElement = renderSubsystemPage(PAGE_TYPES.API_CLIENT, <ApiClientPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("apiClient", "apiclient")} />);
    } else if (isInfiniteCanvas) {
      contentElement = renderSubsystemPage(PAGE_TYPES.STORY_CANVAS, <InfiniteCanvasPage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("infinitecanvas")} />);
    } else if (isOffice) {
      contentElement = renderSubsystemPage(PAGE_TYPES.OFFICE, <OfficePage t={t} theme={theme === "dark" ? "dark" : "light"} i18n={language === "zh" ? "zh-cn" : "en"} initSessionId={getPendingSessionId("office")} />);
    } else {
      // Other non-subsystem panels
      switch (currentContentPanel) {
        case "taskQueue":
          contentElement = <TaskQueuePanel t={t} />;
          break;
        case "workspace":
          contentElement = <WorkspacePanel t={t} />;
          break;
        case "workspaceConfig":
          contentElement = <WorkspaceConfig t={t} onSaveWorkspace={onSaveConfig} />;
          break;
        case "logs":
          contentElement = <LogsPanel t={t} onClose={onCloseContentPanel} />;
          break;
        case "storage":
          contentElement = <StorageConfig t={t} onSave={onSaveConfig} />;
          break;
        case "settings":
          contentElement = <SettingsPanel subView={settingsSubView || "llmModel"} t={t} onSave={onSaveConfig} theme={theme} language={language} onThemeChange={onToggleTheme} onLanguageChange={onToggleLanguage} isInitializing={false} />;
          break;
        case "engine_group":
          contentElement = renderEngineConfig();
          break;
        case "skillsManager":
          contentElement = <SkillsManager t={t} onClose={onCloseContentPanel} currentSessionId={currentSessionId} onSendSkillMessage={onSendSkillMessage} />;
          break;
        case "scheduledTasks":
          contentElement = <ScheduledTasksManager t={t} onClose={onCloseContentPanel} currentSessionId={currentSessionId} />;
          break;
        case "userProfile":
          contentElement = <UserProfile t={t} onClose={onCloseContentPanel} currentSessionId={currentSessionId} />;
          break;
        default:
          contentElement = null;
      }
    }
    /**
     * Render the resize handle between content and function panel
     */
    const renderResizeHandle = () => (
      <div
        className="resize-handle resize-handle-vertical"
        onMouseDown={handleFunctionPanelResizeMouseDown}
        style={{
          ...styles.functionPanelResizeHandle,
          width: "3px",
          background: isFuncPanelResizeHover ? "var(--scrollbar-thumb)" : "var(--border-color)",
        }}
        onMouseEnter={() => setIsFuncPanelResizeHover(true)}
        onMouseLeave={() => setIsFuncPanelResizeHover(false)}
      >
        {isFuncPanelResizeHover && <div style={styles.functionPanelResizeHandleLine} className="function-panel-handle-line" />}
      </div>
    );
    /**
     * Render the function panel component
     */
    const renderFunctionPanelComponent = (collapsed: boolean) => (
      <FunctionPanel
        controller={functionPanel}
        theme={theme}
        i18n={language === "zh" ? "zh-cn" : "en"}
        t={t}
        currentSessionId={currentSessionId}
        onSendSkillMessage={onSendSkillMessage}
        width={isFunctionPanelMaximized ? "100%" : functionPanelWidth}
        isCollapsed={collapsed}
        onToggleCollapse={toggleFunctionPanelCollapse}
        functionPanelPosition={functionPanelPosition}
        isMaximized={isFunctionPanelMaximized}
        onToggleMaximize={toggleFunctionPanelMaximize}
      />
    );
    // If function panel is not open, render only content
    if (!functionPanel.isOpen) {
      if (isFunctionPanelMaximized) {
        setIsFunctionPanelMaximized(false);
      }
      return <div style={styles.contentArea}>{contentElement}</div>;
    }
    // If function panel is maximized, render only function panel
    if (isFunctionPanelMaximized) {
      return <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>{renderFunctionPanelComponent(functionPanelCollapsed)}</div>;
    }
    const functionPanelElement = renderFunctionPanelComponent(functionPanelCollapsed);
    const resizeHandle = functionPanelCollapsed ? null : renderResizeHandle();
    // Render based on function panel position
    if (functionPanelPosition === "left") {
      return (
        <>
          {functionPanelElement}
          {resizeHandle}
          <div style={styles.contentArea}>{contentElement}</div>
        </>
      );
    } else {
      return (
        <>
          <div style={styles.contentArea}>{contentElement}</div>
          {resizeHandle}
          {functionPanelElement}
        </>
      );
    }
  };
  /**
   * Cleanup all page resources on unmount
   */
  useEffect(() => {
    return () => {
      const allPageKeys = Object.keys(window.__pageResources || {});
      allPageKeys.forEach((pageKey) => {
        forceDestroyPage(pageKey);
      });
    };
  }, []);
  /**
   * Drawer state for the side menu panel.
   */
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerWidth, setDrawerWidth] = useState<number>(menuPanelWidth);
  const drawerResizeStartX = useRef(0);
  const drawerResizeStartWidth = useRef(0);
  const isResizingDrawer = useRef(false);
  /**
   * Keep drawer width in sync with the hook's menuPanelWidth when the drawer opens.
   */
  useEffect(() => {
    if (isDrawerOpen) {
      setDrawerWidth(menuPanelWidth);
    }
  }, [isDrawerOpen, menuPanelWidth]);
  /**
   * Open the drawer when a menu panel view is requested.
   */
  useEffect(() => {
    if (menuPanelView) {
      setIsDrawerOpen(true);
    }
  }, [menuPanelView]);
  /**
   * Close the drawer by calling onCloseMenuPanel, which clears the menu panel view.
   */
  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    onCloseMenuPanel();
  }, [onCloseMenuPanel]);
  /**
   * Handle resizing of the drawer.
   */
  const handleDrawerResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      isResizingDrawer.current = true;
      drawerResizeStartX.current = e.clientX;
      drawerResizeStartWidth.current = drawerWidth;
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    },
    [drawerWidth],
  );
  /**
   * Global mouse move and up handlers for drawer resizing.
   */
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isResizingDrawer.current) return;
      const delta = e.clientX - drawerResizeStartX.current;
      const newWidth = Math.min(MENU_PANEL_MAX_WIDTH, Math.max(MENU_PANEL_MIN_WIDTH, drawerResizeStartWidth.current + delta));
      if (newWidth !== drawerWidth) {
        setDrawerWidth(newWidth);
        setMenuPanelWidth(newWidth);
      }
    };
    const onMouseUp = () => {
      if (isResizingDrawer.current) {
        isResizingDrawer.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [drawerWidth, setMenuPanelWidth]);
  return (
    <div className="App" onContextMenu={(e) => e.preventDefault()} style={{ userSelect: "none", WebkitUserSelect: "none" }}>
      <style>{`
        .menu-panel-resize-handle {
          position: relative;
          z-index: 1;
        }
        .menu-panel-resize-handle::after {
          content: '';
          position: absolute;
          top: -10px;
          left: -8px;
          right: -8px;
          bottom: -10px;
          cursor: col-resize;
          z-index: 10;
        }
        .resize-handle-vertical {
          position: relative;
          z-index: 1;
        }
        .resize-handle-vertical::after {
          content: '';
          position: absolute;
          top: -10px;
          left: -8px;
          right: -8px;
          bottom: -10px;
          cursor: col-resize;
          z-index: 10;
        }
        @keyframes drawerSlideIn {
          from {
            left: -100%;
            opacity: 0.4;
          }
          to {
            left: 0;
            opacity: 1;
          }
        }
        @keyframes backdropFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .app-drawer {
          animation: drawerSlideIn 0.24s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .app-drawer-backdrop {
          animation: backdropFadeIn 0.18s ease-out;
        }
      `}</style>
      <CustomDragCursor isDragging={showDragCursor} />
      <GlobalDragOverlay isDragging={isGlobalDragging && !isDraggingOverInput} />
      <Toast />
      <Dialog />
      <TopBar
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={onToggleSidebar}
        onNewSession={onNewSession}
        currentTheme={theme}
        onToggleTheme={onToggleTheme}
        currentLanguage={language}
        onToggleLanguage={onToggleLanguage}
        t={t}
        layoutSwapMode={layoutSwapMode}
        functionPanelPosition={functionPanelPosition}
        onFunctionPanelPositionChange={onFunctionPanelPositionChange}
        onSwitchSession={onSwitchSession}
        currentSessionId={currentSessionId}
        onFileClick={handleFileClick}
      />
      <div style={styles.mainLayout}>
        {!sidebarCollapsed && <Sidebar collapsed={sidebarCollapsed} onResetSession={onResetSession} onClearLogs={onClearLogs} onMenuClick={onMenuClick} onNewSession={onNewSession} currentSessionId={currentSessionId} onSwitchSession={onSwitchSession} t={t} />}
        <div style={{ flex: 1, position: "relative", overflow: "hidden", display: "flex" }}>
          {renderMainLayout()}
          {/* Drawer overlay for the menu panel, confined to the main content area */}
          {isDrawerOpen && (
            <>
              {/* Backdrop with a click handler to close the drawer */}
              <div
                className="app-drawer-backdrop"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  // backgroundColor: "rgba(0, 0, 0, 0.28)",
                  zIndex: 280,
                }}
                onClick={closeDrawer}
              />
              {/* Drawer panel, anchored to the left edge of the main content area */}
              <div
                className="app-drawer"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  bottom: 0,
                  width: MENU_PANEL_WIDTH,
                  backgroundColor: "var(--bg-primary)",
                  borderRight: "1px solid var(--border-color)",
                  boxShadow: "8px 0 32px rgba(0, 0, 0, 0.32), 4px 0 12px rgba(0, 0, 0, 0.18)",
                  borderTopRightRadius: "14px",
                  borderBottomRightRadius: "14px",
                  zIndex: 290,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <MenuPanel
                  currentView={menuPanelView}
                  settingsSubView={settingsSubView}
                  engineSubView={engineSubView}
                  onClose={closeDrawer}
                  onSaveConfig={onSaveConfig}
                  t={t}
                  theme={theme}
                  language={language}
                  onThemeChange={onToggleTheme}
                  onLanguageChange={onToggleLanguage}
                  isInitializing={false}
                  currentSessionId={currentSessionId}
                  onSwitchSession={onSwitchSession}
                  initialEngineConfig={initialEngineConfig}
                  onCloseSkillsManager={onCloseContentPanel}
                  onSendSkillMessage={onSendSkillMessage}
                  layoutSwapMode={layoutSwapMode}
                  onLayoutSwapModeChange={onLayoutSwapModeChange}
                  functionPanelPosition={functionPanelPosition}
                  onFunctionPanelPositionChange={onFunctionPanelPositionChange}
                  onFileClick={handleFileClick}
                />
                {/* Resize handle for the drawer, positioned on the right edge */}
                {/* <div
                  className="menu-panel-resize-handle"
                  style={{
                    position: "absolute",
                    top: 0,
                    right: -3,
                    width: "6px",
                    height: "100%",
                    cursor: "col-resize",
                    background: "transparent",
                    zIndex: 1001,
                  }}
                  onMouseDown={handleDrawerResizeMouseDown}
                  onMouseEnter={() => setIsMenuResizeHover(true)}
                  onMouseLeave={() => setIsMenuResizeHover(false)}
                >
                  {isMenuResizeHover && <div style={styles.handleLine} className="handle-line" />}
                </div> */}
              </div>
            </>
          )}
        </div>
      </div>
      <BottomBar t={t} />
    </div>
  );
}

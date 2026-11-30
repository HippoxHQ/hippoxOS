import { useState } from "react";
import { MenuPanelView, EngineSubView } from "../../components/MenuPanel";
import { SettingsSubView } from "../../components/MenuPanel/SettingsPanel";
import { MENU_PANEL_WIDTH } from "../constants";
export type ContentPanelView =
  | "generalChat"
  | "favorites"
  | "skills"
  | "skillMarket"
  | "taskQueue"
  | "atomicSkills"
  | "workspace"
  | "workspaceConfig"
  | "logs"
  | "storage"
  | "settings"
  | "engine_group"
  | "skillsManager"
  | "scheduledTasks"
  | "userProfile"
  | "codeEditorChat"
  | "chartChat"
  | "mapChat"
  | "videoEditor"
  | "audioEditor"
  | "sandbox3d"
  | "blockchain"
  | "imageEditor"
  | "pixelEditor"
  | "databaseClient"
  | "dockerClient"
  | "apiClient"
  | "infiniteCanvas"
  | "office"
  | null;
/**
 * All panel ids that may be passed via the `?panel=` query parameter.
 */
const INITIAL_PANEL_WHITELIST: ContentPanelView[] = [
  "generalChat",
  "codeEditorChat",
  "chartChat",
  "mapChat",
  "videoEditor",
  "audioEditor",
  "sandbox3d",
  "blockchain",
  "imageEditor",
  "pixelEditor",
  "databaseClient",
  "dockerClient",
  "apiClient",
  "userProfile",
  "skillsManager",
  "scheduledTasks",
  "taskQueue",
  "workspace",
  "workspaceConfig",
  "logs",
  "storage",
  "settings",
  "engine_group",
];
/**
 * Read the initial content panel from the `?panel=` query parameter.
 */
function readInitialContentPanel(): ContentPanelView {
  try {
    const params = new URLSearchParams(window.location.search);
    const panel = params.get("panel");
    if (!panel) return null;
    if (INITIAL_PANEL_WHITELIST.includes(panel as ContentPanelView)) {
      return panel as ContentPanelView;
    }
  } catch {
  }
  return null;
}
export function useMenuPanel() {
  const [menuPanelView, setMenuPanelView] = useState<MenuPanelView | null>(null);
  const [settingsSubView, setSettingsSubView] = useState<SettingsSubView>("llmModel");
  const [engineSubView, setEngineSubView] = useState<EngineSubView>("engine_database");
  const [menuPanelWidth, setMenuPanelWidth] = useState<number>(MENU_PANEL_WIDTH);
  const [currentContentPanel, setCurrentContentPanel] = useState<ContentPanelView>(() => readInitialContentPanel());
  const switchMenuPanel = (view: string, subView?: string) => {
    if (view === "settings") {
      setMenuPanelView("settings");
      setSettingsSubView((subView as SettingsSubView) || "llmModel");
      setEngineSubView("engine_database");
      return;
    }
    if (
      subView === "engine_database" ||
      subView === "engine_network" ||
      subView === "engine_container" ||
      subView === "engine_notification"
    ) {
      setMenuPanelView("engine_group");
      setEngineSubView(subView as EngineSubView);
      setSettingsSubView("llmModel");
      return;
    }
    const menuViews: string[] = [
      "skills",
      "knowledge",
      "favorites",
      "skillMarket",
      "taskQueue",
      "executionHistory",
      "drivers",
      "workspace",
      "workspaceConfig",
      "logs",
      "storage",
      "terminal",
    ];
    if (menuViews.includes(view)) {
      setMenuPanelView(view as MenuPanelView);
    } else {
      setMenuPanelView(null);
    }
  };
  const closeMenuPanel = () => {
    setMenuPanelView(null);
  };
  const switchContentArea = (view: string) => {
    const contentViews: string[] = [
      "skillsManager",
      "scheduledTasks",
      "userProfile",
      "codeEditorChat",
      "chartChat",
      "mapChat",
      "generalChat",
      "videoEditor",
      "audioEditor",
      "sandbox3d",
      "blockchain",
      "imageEditor",
      "pixelEditor",
      "databaseClient",
      "dockerClient",
      "apiClient",
      "infiniteCanvas",
      "office",
    ];
    if (contentViews.includes(view)) {
      setCurrentContentPanel(view as ContentPanelView);
    }
  };
  const closeContentPanel = () => {
    setCurrentContentPanel(null);
  };
  const resetToChat = () => {
    setCurrentContentPanel(null);
  };
  return {
    menuPanelView,
    settingsSubView,
    engineSubView,
    menuPanelWidth,
    setMenuPanelWidth,
    closeMenuPanel,
    switchMenuPanel,
    switchContentArea,
    currentContentPanel,
    closeContentPanel,
    resetToChat,
  };
}
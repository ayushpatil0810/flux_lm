"use client";

import * as React from "react";
import type { CitationMetadata, Source } from "@/lib/api";

const shouldUseDrawers = () => window.matchMedia("(width < 64rem)").matches;

type MobileTab = "sources" | "chat" | "studio";

interface WorkspacePanelContextType {
  leftOpen: boolean;
  setLeftOpen: (open: boolean) => void;
  toggleLeftOpen: () => void;
  rightOpen: boolean;
  setRightOpen: (open: boolean) => void;
  toggleRightOpen: () => void;
  mobileTab: MobileTab;
  setMobileTab: (tab: MobileTab) => void;
  importDialogOpen: boolean;
  setImportDialogOpen: (open: boolean) => void;
}

interface WorkspacePreviewContextType {
  previewSource: Source | null;
  citation?: CitationMetadata;
  setPreviewSource: (
    source: Source | null,
    citation?: CitationMetadata,
  ) => void;
  previewArtifactId: string | null;
  setPreviewArtifactId: (id: string | null) => void;
  previewExpanded: boolean;
  setPreviewExpanded: (
    expanded: boolean | ((prev: boolean) => boolean),
  ) => void;
  togglePreviewExpanded: () => void;
  closePreview: () => void;
}

const WorkspacePanelContext =
  React.createContext<WorkspacePanelContextType | null>(null);

const WorkspacePreviewContext =
  React.createContext<WorkspacePreviewContextType | null>(null);

/**
 * Tracks workspace layout state:
 * - Sources (left) and Studio/Artifacts (right) panels
 * - Preview pane (active source or artifact, expanded canvas state)
 * - Mobile drawers and global shortcut orchestration (Cmd+B, Cmd+J, Cmd+E, Esc)
 */
export function WorkspacePanelProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Desktop sidebars: Sources starts open; Studio starts closed to give generous breathing room
  const [leftOpen, setLeftOpenInternal] = React.useState(true);
  const [rightOpen, setRightOpenInternal] = React.useState(false);

  // Mobile active surface tab (sources | chat | studio)
  const [mobileTab, setMobileTab] = React.useState<MobileTab>("chat");

  // Active preview
  const [citation, setCitation] = React.useState<CitationMetadata>();
  const [previewSource, setPreviewSourceInternal] =
    React.useState<Source | null>(null);
  const [previewArtifactId, setPreviewArtifactIdInternal] = React.useState<
    string | null
  >(null);

  // Expanded canvas state (when preview fills the central work surface)
  const [previewExpanded, setPreviewExpanded] = React.useState(false);

  // Global import modal state
  const [importDialogOpen, setImportDialogOpen] = React.useState(false);

  // Close mobile overlays on desktop breakpoint resize
  React.useEffect(() => {
    function handleResize() {
      if (!shouldUseDrawers()) {
        setMobileTab("chat");
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const setLeftOpen = React.useCallback((open: boolean) => {
    if (shouldUseDrawers()) setMobileTab(open ? "sources" : "chat");
    else setLeftOpenInternal(open);
  }, []);

  const toggleLeftOpen = React.useCallback(() => {
    if (shouldUseDrawers())
      setMobileTab((tab) => (tab === "sources" ? "chat" : "sources"));
    else setLeftOpenInternal((open) => !open);
  }, []);

  const setRightOpen = React.useCallback((open: boolean) => {
    if (shouldUseDrawers()) setMobileTab(open ? "studio" : "chat");
    else setRightOpenInternal(open);
  }, []);

  const toggleRightOpen = React.useCallback(() => {
    if (shouldUseDrawers())
      setMobileTab((tab) => (tab === "studio" ? "chat" : "studio"));
    else setRightOpenInternal((open) => !open);
  }, []);

  const closePreview = React.useCallback(() => {
    setPreviewSourceInternal(null);
    setPreviewArtifactIdInternal(null);
    setPreviewExpanded(false);
  }, []);

  const togglePreviewExpanded = React.useCallback(() => {
    setPreviewExpanded((expanded) => !expanded);
  }, []);

  const setPreviewSource = React.useCallback(
    (source: Source | null, citation?: CitationMetadata) => {
      setCitation(citation);
      setPreviewSourceInternal(source ? { ...source } : null);
      if (source) {
        setPreviewArtifactIdInternal(null);
        setLeftOpen(true);
        // Prevent 4-column squeeze on standard viewports: collapse right rail if open
        if (window.innerWidth < 1100) {
          setRightOpenInternal(false);
        }
      } else {
        setPreviewExpanded(false);
      }
    },
    [setLeftOpen],
  );

  const setPreviewArtifactId = React.useCallback(
    (id: string | null) => {
      setPreviewArtifactIdInternal(id);
      if (id) {
        setPreviewSourceInternal(null);
        setRightOpen(true);
        if (window.innerWidth < 1100) setLeftOpenInternal(false);
      } else {
        setPreviewExpanded(false);
      }
    },
    [setRightOpen],
  );

  // Global Keyboard Shortcuts (Cmd+B, Cmd+J, Cmd+E, Esc)
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented) return;
      const isMac =
        typeof navigator !== "undefined" &&
        navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const cmdKey = isMac ? e.metaKey : e.ctrlKey;

      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isTyping =
        activeTag === "input" ||
        activeTag === "textarea" ||
        (document.activeElement as HTMLElement)?.isContentEditable;

      // Cmd/Ctrl + B: Toggle Sources
      if (cmdKey && e.key.toLowerCase() === "b" && !e.shiftKey) {
        e.preventDefault();
        toggleLeftOpen();
        return;
      }

      // Cmd/Ctrl + J: Toggle Studio / Artifacts
      if (cmdKey && e.key.toLowerCase() === "j") {
        e.preventDefault();
        toggleRightOpen();
        return;
      }

      // Cmd/Ctrl + E: Toggle Preview Expand / Restore
      if (cmdKey && e.key.toLowerCase() === "e") {
        if (previewArtifactId) {
          e.preventDefault();
          togglePreviewExpanded();
          return;
        }
      }

      // Esc: Close preview or mobile sheets
      if (e.key === "Escape" && !isTyping) {
        if (previewSource || previewArtifactId) {
          closePreview();
        } else if (mobileTab !== "chat") {
          setMobileTab("chat");
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    toggleLeftOpen,
    toggleRightOpen,
    togglePreviewExpanded,
    closePreview,
    previewSource,
    previewArtifactId,
    mobileTab,
  ]);

  const panelValue = React.useMemo(
    () => ({
      leftOpen,
      setLeftOpen,
      toggleLeftOpen,
      rightOpen,
      setRightOpen,
      toggleRightOpen,
      mobileTab,
      setMobileTab,
      importDialogOpen,
      setImportDialogOpen,
    }),
    [
      leftOpen,
      setLeftOpen,
      toggleLeftOpen,
      rightOpen,
      setRightOpen,
      toggleRightOpen,
      mobileTab,
      setMobileTab,
      importDialogOpen,
      setImportDialogOpen,
    ],
  );

  const previewValue = React.useMemo(
    () => ({
      previewSource,
      citation,
      setPreviewSource,
      previewArtifactId,
      setPreviewArtifactId,
      previewExpanded,
      setPreviewExpanded,
      togglePreviewExpanded,
      closePreview,
    }),
    [
      previewSource,
      citation,
      setPreviewSource,
      previewArtifactId,
      setPreviewArtifactId,
      previewExpanded,
      setPreviewExpanded,
      togglePreviewExpanded,
      closePreview,
    ],
  );

  return (
    <WorkspacePanelContext.Provider value={panelValue}>
      <WorkspacePreviewContext.Provider value={previewValue}>
        {children}
      </WorkspacePreviewContext.Provider>
    </WorkspacePanelContext.Provider>
  );
}

export function useWorkspacePanel(): WorkspacePanelContextType {
  const context = React.useContext(WorkspacePanelContext);
  if (!context) {
    throw new Error(
      "useWorkspacePanel must be used within WorkspacePanelProvider",
    );
  }
  return context;
}

export function useWorkspacePreview(): WorkspacePreviewContextType {
  const context = React.useContext(WorkspacePreviewContext);
  if (!context) {
    throw new Error(
      "useWorkspacePreview must be used within WorkspacePanelProvider",
    );
  }
  return context;
}

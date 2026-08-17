import React, { useEffect, useCallback } from "react";

import { useIsMobile } from "../../../hooks/useIsMobile";
import { SidebarContent } from "./SidebarContent";

interface SidebarPanelProps {
  drawerOpen: boolean;
  setDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function SidebarPanel({
  drawerOpen,
  setDrawerOpen,
}: SidebarPanelProps) {
  const isMobile = useIsMobile();

  const closeDrawer = useCallback(() => setDrawerOpen(false), [setDrawerOpen]);

  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile, setDrawerOpen]);

  if (!isMobile) {
    return (
      <aside className="flex h-full w-[300px] shrink-0 flex-col border-r border-neutral-700/50 bg-neutral-800">
        <SidebarContent />
      </aside>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[9500] bg-black/60 backdrop-blur-[2px] transition-opacity duration-300"
        style={{
          opacity: drawerOpen ? 1 : 0,
          pointerEvents: drawerOpen ? "auto" : "none",
        }}
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <aside
        className="fixed top-0 left-0 z-[9999] flex h-full w-[300px] max-w-[85vw] flex-col bg-neutral-800 shadow-2xl transition-transform duration-300 ease-out"
        style={{
          transform: drawerOpen ? "translateX(0)" : "translateX(-100%)",
        }}
      >
        <SidebarContent onClose={closeDrawer} showClose />
      </aside>
    </>
  );
}

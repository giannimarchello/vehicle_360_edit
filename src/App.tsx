import { useRef, useState } from "react";
import { PanelLeftOpen } from "lucide-react";
import PanoController from "./components/PanoController";
import useImagePreloader from "./hooks/useImagePreloader";
import LoadingPage from "./components/LoadingPage";
import SidebarPanel from "./components/Editor/SidebarPanel";
import ViewerFrame from "./components/Editor/ViewerFrame";
import HotspotEditorModal from "./components/Editor/HotspotEditorModal";
import { EditorProvider, useEditor } from "./context/EditorContext";

function EditorLayout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {
    scenes,
    scenesFlat,
    setScenes,
    setScenesFlat,
    contextView,
    setContextView,
  } = useEditor();
  const { isReady, progress } = useImagePreloader({ scenesFlat });

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-900">
      <SidebarPanel drawerOpen={drawerOpen} setDrawerOpen={setDrawerOpen} />

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <ViewerFrame>
          {contextView && isReady ? (
            <PanoController
              scenes={scenes}
              scenesFlat={scenesFlat}
              setScenes={setScenes}
              canvasRef={canvasRef}
              setContextView={setContextView}
              contextView={contextView}
              setScenesFlat={setScenesFlat}
            />
          ) : null}
          {!isReady && <LoadingPage progress={progress} />}
        </ViewerFrame>
      </div>

      <HotspotEditorModal />

      {!drawerOpen && (
        <button
          onClick={() => setDrawerOpen(true)}
          className="fixed top-[15px] left-3 z-[9000]  flex lg:hidden size-7.5 items-center justify-center rounded-xl border border-white/[0.08] bg-neutral-800/90 text-neutral-300 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-neutral-700 hover:text-white active:scale-95"
        >
          <PanelLeftOpen size={18} />
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <EditorProvider>
      <EditorLayout />
    </EditorProvider>
  );
}

import { Image, MapPin, X } from "lucide-react";
import { HotspotList } from "./HotspotList";
import { ImageListFlat } from "./ImageListFlat";
import { SceneList360 } from "./SceneList360";
import { useState } from "react";
import { useEditor } from "../../../context/EditorContext";

type SidebarTab = "images" | "hotspots";

export function SidebarContent({
  onClose,
  showClose,
}: {
  onClose?: () => void;
  showClose?: boolean;
}) {
  const { contextView, setContextView } = useEditor();
  const [activeTab, setActiveTab] = useState<SidebarTab>("images");

  return (
    <>
      <div className="flex items-center gap-2 border-b border-neutral-700/50 px-4 py-3">
        <Image size={18} className="text-teal-400" />
        <h2 className="text-sm font-semibold text-neutral-100">Editeur 360</h2>
        {showClose && (
          <button
            onClick={onClose}
            className="ml-auto flex size-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-neutral-200"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="flex border-b border-neutral-700/50">
        <button
          onClick={() => {
            setContextView("flat");
            setActiveTab("images");
          }}
          className={`flex-1 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
            contextView === "flat"
              ? "border-b-2 border-teal-400 text-teal-400"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          Exterieur
        </button>
        <button
          onClick={() => {
            setContextView("360");
            setActiveTab("images");
          }}
          className={`flex-1 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
            contextView === "360"
              ? "border-b-2 border-teal-400 text-teal-400"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          Interieur 360
        </button>
      </div>

      <div className="flex border-b border-neutral-700/50">
        <button
          onClick={() => setActiveTab("images")}
          className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === "images"
              ? "bg-neutral-700/40 text-neutral-100"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          <Image size={13} />
          Images
        </button>
        <button
          onClick={() => setActiveTab("hotspots")}
          className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
            activeTab === "hotspots"
              ? "bg-neutral-700/40 text-neutral-100"
              : "text-neutral-400 hover:text-neutral-200"
          }`}
        >
          <MapPin size={13} />
          Hotspots
        </button>
      </div>

      <div className="flex-1 overflow-hidden px-3 py-3">
        {activeTab === "images" && (
          <>{contextView === "flat" ? <ImageListFlat /> : <SceneList360 />}</>
        )}
        {activeTab === "hotspots" && <HotspotList />}
      </div>
    </>
  );
}

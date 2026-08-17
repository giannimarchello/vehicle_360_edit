import { MapPin, Trash2 } from "lucide-react";
import { useEditor } from "../../../context/EditorContext";

export function HotspotList() {
  const { scenes, scenesFlat, contextView, removeHotspot } = useEditor();
  const items = contextView === "360" ? scenes : scenesFlat;

  const allHotspots = items.flatMap((scene) =>
    (scene.hotspotsImage || []).map((h) => ({
      ...h,
      sceneId: scene.id,
    }))
  );

  if (allHotspots.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <MapPin size={20} className="text-neutral-500" />
        <p className="text-xs text-neutral-500">
          Aucun hotspot. Double-cliquez sur la vue pour en ajouter.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {allHotspots.map((h) => (
        <div
          key={`${h.sceneId}-${h.id}`}
          className="group flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-neutral-700/50"
        >
          <div className="size-7 shrink-0 overflow-hidden rounded-full border border-neutral-600">
            <img
              src={h.url}
              alt={`hotspot-${h.id}`}
              className="size-full object-cover"
            />
          </div>
          <span className="flex-1 truncate text-xs text-neutral-300">
            Hotspot #{h.id}
          </span>
          <button
            onClick={() => removeHotspot(h.sceneId, contextView, h.id)}
            className="rounded p-1 text-neutral-500 opacity-0 transition-all hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100 cursor-pointer"
          >
            <Trash2 size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

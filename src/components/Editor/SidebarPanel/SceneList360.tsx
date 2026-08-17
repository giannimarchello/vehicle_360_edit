import { Eye, GripVertical, Plus, Trash2 } from "lucide-react";
import React, { useRef, useState } from "react";
import { useEditor } from "../../../context/EditorContext";

export function SceneList360() {
  const { scenes, removeScene360, reorderScenes360, addScene360 } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (idx: number) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverIndex(idx);
  };

  const handleDrop = (idx: number) => {
    if (dragIndex !== null && dragIndex !== idx) {
      reorderScenes360(dragIndex, idx);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleAddFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((f) => addScene360(f));
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between px-1 pb-2">
        <span className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
          Scenes
        </span>
        {!scenes.length ? (
          <>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 rounded-md bg-teal-600 px-2 py-1 text-xs font-medium text-white transition-colors hover:bg-teal-500"
            >
              <Plus size={12} />
              Ajouter
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAddFile}
            />
          </>
        ) : null}
      </div>

      <div
        className="sidebar-list flex flex-col gap-0.5 overflow-y-auto pr-1"
        style={{ maxHeight: "calc(100vh - 220px)" }}
      >
        {scenes.map((scene, idx) => (
          <div
            key={scene.id}
            draggable
            onDragStart={() => handleDragStart(idx)}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDrop={() => handleDrop(idx)}
            onDragEnd={handleDragEnd}
            className={`group flex items-center gap-2 rounded-lg px-2 py-1.5 transition-all ${
              dragOverIndex === idx
                ? "border-t-2 border-teal-400"
                : "border-t-2 border-transparent"
            } ${
              dragIndex === idx ? "opacity-40" : "opacity-100"
            } hover:bg-neutral-700/50`}
          >
            <GripVertical
              size={14}
              className="shrink-0 cursor-grab text-neutral-500 active:cursor-grabbing"
            />
            <div className="flex size-9 shrink-0 items-center justify-center rounded-md border border-neutral-600 bg-neutral-700">
              {scene.finalUrl ? (
                <img
                  src={scene.finalUrl}
                  alt={`360-${idx}`}
                  className="size-full rounded-md object-cover"
                  draggable={false}
                />
              ) : (
                <Eye size={14} className="text-neutral-400" />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-xs text-neutral-300">
                {scene.name || `Scene 360 #${scene.id}`}
              </span>
              <span className="text-[10px] text-neutral-500">
                {(scene.hotspotsImage || []).length} hotspot(s)
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeScene360(scene.id);
              }}
              className="rounded p-1 text-neutral-500 opacity-0 transition-all hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100 cursor-pointer"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

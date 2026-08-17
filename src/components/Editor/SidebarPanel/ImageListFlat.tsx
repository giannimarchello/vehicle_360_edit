import { GripVertical, Plus, Trash2 } from "lucide-react";
import React, { useRef, useState } from "react";
import { useEditor } from "../../../context/EditorContext";

export function ImageListFlat() {
  const {
    scenesFlat,
    removeImageFlat,
    removeAllImageFlat,
    reorderImagesFlat,
    addImageFlat,
  } = useEditor();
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
      reorderImagesFlat(dragIndex, idx);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((f) => addImageFlat(f));
    e.target.value = "";
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between px-1 pb-2">
        <div className="flex items-center gap-1">
          <span className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
            Images ({scenesFlat.length})
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeAllImageFlat();
            }}
            className="cursor-pointer rounded-2xl p-1 text-neutral-500 hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100"
          >
            <Trash2 size={13} className="cursor-pointer" />
          </button>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1 rounded-md bg-teal-600 px-2 py-1 text-xs font-medium text-white transition-colors hover:bg-teal-500 cursor-pointer"
        >
          <Plus size={12} />
          Ajouter
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleAddFiles}
        />
      </div>

      <div
        className="sidebar-list flex flex-col gap-0.5 overflow-y-auto pr-1"
        style={{ maxHeight: "calc(100vh - 220px)" }}
      >
        {scenesFlat.map((scene, idx) => (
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
            } hover:bg-neutral-700/50 cursor-pointer`}
          >
            <GripVertical
              size={14}
              className="shrink-0 cursor-grab text-neutral-500 active:cursor-grabbing"
            />
            <div className="size-9 shrink-0 overflow-hidden rounded-md border border-neutral-600">
              <img
                src={scene.finalUrl}
                alt={`ext-${idx}`}
                className="size-full object-cover"
                draggable={false}
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-xs text-neutral-300">
                {scene.name || `Image ${idx}`}
              </span>
              {scene?.hotspotsImage?.length ? (
                <span className="text-[10px] text-neutral-500">
                  {(scene.hotspotsImage || []).length} hotspot(s)
                </span>
              ) : null}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                removeImageFlat(scene.id);
              }}
              className="rounded p-1 text-neutral-500 opacity-0 transition-all hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

import { Globe } from "lucide-react";
import { useEditor } from "../../context/EditorContext";
import React, { useRef } from "react";

export default function EmptyScene() {
  const { addScene360 } = useEditor();
  const fileInputRef360 = useRef<HTMLInputElement>(null);

  const handleAdd360Files = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((f) => addScene360(f));
    e.target.value = "";
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-neutral-950">
      <div className="flex flex-col items-center gap-5">
        <div className="flex size-20 items-center justify-center rounded-2xl border border-dashed border-neutral-600 bg-neutral-800/50">
          <Globe size={32} className="text-neutral-500" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <h3 className="text-sm font-semibold text-neutral-300">
            Aucune scene 360
          </h3>
          <p className="max-w-[260px] text-center text-xs leading-relaxed text-neutral-500">
            Ajoutez une image panoramique pour creer la visite interieure 360.
          </p>
        </div>
        <button
          onClick={() => fileInputRef360.current?.click()}
          className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-500 cursor-pointer"
        >
          <Globe size={14} />
          Importer un panorama
        </button>
        <input
          ref={fileInputRef360}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleAdd360Files}
        />
      </div>
    </div>
  );
}

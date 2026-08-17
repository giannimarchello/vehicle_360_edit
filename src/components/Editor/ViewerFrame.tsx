import React from "react";
import { Globe, MousePointerClick, Undo2 } from "lucide-react";
import { useEditor } from "../../context/EditorContext";

interface ViewerFrameProps {
  children: React.ReactNode;
}

function ExterieurIcon() {
  return (
    <div className="flex gap-[-3px]">
      <Undo2
        className="text-teal-400 rotate-180 mr-[-5px] mt-[3px]"
        size={14}
      />
      <Undo2 className="text-teal-400" size={14} />
    </div>
  );
}

export default function ViewerFrame({ children }: ViewerFrameProps) {
  const { contextView } = useEditor();

  const viewLabel = contextView === "flat" ? "Exterieur 360" : "Interieur 360";
  const ViewIcon = contextView === "flat" ? ExterieurIcon : Globe;

  return (
    <div className="flex h-full w-full flex-col gap-4 p-2 px-2 py-2 sm:gap-4 sm:px-4 sm:py-4  pt-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 pl-11 sm:pl-9 lg:pl-0">
          <div className="flex items-center gap-2 rounded-lg bg-neutral-800 px-3 py-1.5 ring-1 ring-neutral-700/60">
            <ViewIcon size={14} className="text-teal-400" />
            <span className="text-xs font-semibold text-neutral-200">
              {viewLabel}
            </span>
          </div>
          <div className="h-4 w-px bg-neutral-700" />
          <div className="items-center gap-1.5 text-neutral-500 flex">
            <MousePointerClick size={12} />
            <span className="text-[11px]">
              Double-clic pour placer un hotspot
            </span>
          </div>
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden rounded-xl ring-1 ring-neutral-700/60">
        <div className="absolute inset-0">{children}</div>
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/[0.04]" />
      </div>
    </div>
  );
}

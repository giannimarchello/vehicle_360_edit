import { X, Upload, MapPin, Check } from "lucide-react";
import { useEditor } from "../../context/EditorContext";
import useHotspotEditor from "../../hooks/useHotspotEditor";

export default function HotspotEditorModal() {
  const { hotspotEditor } = useEditor();
  const hotspotEditorState = useHotspotEditor();

  if (!hotspotEditor || !hotspotEditorState) return null;

  const {
    previewUrl,
    setPreviewUrl,
    fileInputRef,
    handleConfirm,
    handleClose,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleInputChange,
    isDragging,
  } = hotspotEditorState;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-700 bg-neutral-800 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-700 px-5 py-4">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-teal-400" />
            <h3 className="text-sm font-semibold text-neutral-100">
              Nouveau Hotspot
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-neutral-200"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-4">
          <label className="mb-2 block text-xs font-medium text-neutral-400">
            Image du hotspot
          </label>

          {!previewUrl ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-10 transition-all ${
                isDragging
                  ? "border-teal-400 bg-teal-400/5"
                  : "border-neutral-600 bg-neutral-700/20 hover:border-neutral-500 hover:bg-neutral-700/40"
              }`}
            >
              <Upload
                size={28}
                className={isDragging ? "text-teal-400" : "text-neutral-500"}
              />
              <div className="text-center">
                <p className="text-xs font-medium text-neutral-300">
                  Glissez une image ici
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  ou cliquez pour parcourir
                </p>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-xl border border-neutral-600">
              <img
                src={previewUrl}
                alt="preview"
                className="h-48 w-full object-cover"
              />
              <button
                onClick={() => setPreviewUrl(null)}
                className="absolute top-2 right-2 rounded-lg bg-black/60 p-1.5 text-white transition-colors hover:bg-black/80"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInputChange}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-neutral-700 px-5 py-3">
          <button
            onClick={handleClose}
            className="rounded-lg px-4 py-2 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-neutral-200"
          >
            Annuler
          </button>
          <button
            onClick={handleConfirm}
            disabled={!previewUrl}
            className="flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check size={14} />
            Ajouter
          </button>
        </div>
      </div>
    </div>
  );
}

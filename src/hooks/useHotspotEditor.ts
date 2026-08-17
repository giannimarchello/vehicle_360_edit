import React, { useRef, useState } from "react";
import { useEditor } from "../context/EditorContext";

const useHotspotEditor = () => {
  const { hotspotEditor, closeHotspotEditor, addHotspot, scenes, scenesFlat } =
    useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  if (!hotspotEditor) return null;

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleConfirm = () => {
    if (!previewUrl) return;

    const items = hotspotEditor.sceneType === "360" ? scenes : scenesFlat;
    const scene = items.find((s) => s.id === hotspotEditor.sceneId);
    const existingIds = (scene?.hotspotsImage || []).map((h) => h.id);
    const newId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    addHotspot(hotspotEditor.sceneId, hotspotEditor.sceneType, {
      id: newId,
      url: previewUrl,
      position: hotspotEditor.position,
    });

    setPreviewUrl(null);
    closeHotspotEditor();
  };

  const handleClose = () => {
    setPreviewUrl(null);
    closeHotspotEditor();
  };
  return {
    fileInputRef,
    previewUrl,
    setPreviewUrl,
    handleConfirm,
    handleClose,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleInputChange,
    isDragging,
  };
};

export default useHotspotEditor;

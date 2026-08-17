import React, { createContext, useContext, useState, useCallback } from "react";
import VEHICLE_DATA from "../mockup_vehicle.json";
import {
  Scene,
  SceneFlat,
  VehicleData,
  ContextView,
  HotspotLinkData,
  HotspotEditorData,
} from "../types";

interface EditorContextValue {
  scenes: Scene[];
  scenesFlat: SceneFlat[];
  contextView: ContextView;
  hotspotEditor: HotspotEditorData | null;
  setScenes: React.Dispatch<React.SetStateAction<Scene[]>>;
  setScenesFlat: React.Dispatch<React.SetStateAction<SceneFlat[]>>;
  setContextView: React.Dispatch<React.SetStateAction<ContextView>>;
  openHotspotEditor: (data: HotspotEditorData) => void;
  closeHotspotEditor: () => void;
  addHotspot: (
    sceneId: number,
    sceneType: ContextView,
    hotspot: HotspotLinkData
  ) => void;
  removeHotspot: (
    sceneId: number,
    sceneType: ContextView,
    hotspotId: number
  ) => void;
  addImageFlat: (file: File) => void;
  removeImageFlat: (id: number) => void;
  removeAllImageFlat: () => void;
  reorderImagesFlat: (fromIndex: number, toIndex: number) => void;
  addScene360: (file: File) => void;
  removeScene360: (id: number) => void;
  reorderScenes360: (fromIndex: number, toIndex: number) => void;
}

const EditorContext = createContext<EditorContextValue | null>(null);

export function EditorProvider({ children }: { children: React.ReactNode }) {
  const vehicleData = VEHICLE_DATA as unknown as VehicleData;
  const [scenes, setScenes] = useState<Scene[]>(vehicleData.scenes);
  const [scenesFlat, setScenesFlat] = useState<SceneFlat[]>(
    vehicleData.scenesFlat
  );
  const [contextView, setContextView] = useState<ContextView>("flat");
  const [hotspotEditor, setHotspotEditor] = useState<HotspotEditorData | null>(
    null
  );

  const openHotspotEditor = useCallback((data: HotspotEditorData) => {
    setHotspotEditor(data);
  }, []);

  const closeHotspotEditor = useCallback(() => {
    setHotspotEditor(null);
  }, []);

  const addHotspot = useCallback(
    (sceneId: number, sceneType: ContextView, hotspot: HotspotLinkData) => {
      if (sceneType === "360") {
        setScenes((prev) =>
          prev.map((s) =>
            s.id === sceneId
              ? { ...s, hotspotsImage: [...(s.hotspotsImage || []), hotspot] }
              : s
          )
        );
      } else if (sceneType === "flat") {
        setScenesFlat((prev) =>
          prev.map((s) =>
            s.id === sceneId
              ? { ...s, hotspotsImage: [...(s.hotspotsImage || []), hotspot] }
              : s
          )
        );
      }
    },
    []
  );

  const removeHotspot = useCallback(
    (sceneId: number, sceneType: ContextView, hotspotId: number) => {
      if (sceneType === "360") {
        setScenes((prev) =>
          prev.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  hotspotsImage: (s.hotspotsImage || []).filter(
                    (h) => h.id !== hotspotId
                  ),
                }
              : s
          )
        );
      } else if (sceneType === "flat") {
        setScenesFlat((prev) =>
          prev.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  hotspotsImage: (s.hotspotsImage || []).filter(
                    (h) => h.id !== hotspotId
                  ),
                }
              : s
          )
        );
      }
    },
    []
  );

  const addImageFlat = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setScenesFlat((prev) => {
      const maxId = prev.reduce((max, s) => Math.max(max, s.id), -1);
      return [
        ...prev,
        {
          id: maxId + 1,
          type: "flat",
          current: false,
          hotspotsImage: [],
          finalUrl: url,
        },
      ];
    });
  }, []);

  const removeImageFlat = useCallback((id: number) => {
    setScenesFlat((prev) => prev.filter((s) => s.id !== id));
  }, []);
  const removeAllImageFlat = useCallback(() => {
    setScenesFlat([]);
  }, []);

  const reorderImagesFlat = useCallback(
    (fromIndex: number, toIndex: number) => {
      setScenesFlat((prev) => {
        const next = [...prev];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      });
    },
    []
  );

  const addScene360 = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setScenes((prev) => {
      const maxId = prev.reduce((max, s) => Math.max(max, s.id), 0);
      return [
        ...prev,
        {
          id: maxId + 1,
          type: "360",
          current: prev.length === 0,
          cameraPos: [0.88, 0.47, 0.03],
          hotspotsImage: [],
          finalUrl: url,
        },
      ];
    });
  }, []);

  const removeScene360 = useCallback((id: number) => {
    setScenes((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const reorderScenes360 = useCallback((fromIndex: number, toIndex: number) => {
    setScenes((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  return (
    <EditorContext.Provider
      value={{
        scenes,
        scenesFlat,
        contextView,
        hotspotEditor,
        setScenes,
        setScenesFlat,
        setContextView,
        openHotspotEditor,
        closeHotspotEditor,
        addHotspot,
        removeHotspot,
        addImageFlat,
        removeImageFlat,
        removeAllImageFlat,
        reorderImagesFlat,
        addScene360,
        removeScene360,
        reorderScenes360,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used within EditorProvider");
  return ctx;
}

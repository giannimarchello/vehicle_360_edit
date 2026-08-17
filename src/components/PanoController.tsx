import React from "react";
import PanoController3D from "./3D/PanoController3D";
import PanoControllerFlat from "./Flat/PanoControllerFlat";
import { ContextView, Scene, SceneFlat } from "../types";

interface PanoControllerProps {
  contextView: ContextView;
  setter?: string;
  scenes: Scene[];
  scenesFlat: SceneFlat[];
  setScenes: React.Dispatch<React.SetStateAction<Scene[]>>;
  setContextView: React.Dispatch<React.SetStateAction<ContextView>>;
  setScenesFlat: React.Dispatch<React.SetStateAction<SceneFlat[]>>;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

const PanoController = ({
  contextView,
  scenes,
  setScenes,
  setContextView,
  setScenesFlat,
  canvasRef,
  scenesFlat,
}: PanoControllerProps) => {
  return (
    <>
      {contextView === "360" && (
        <PanoController3D
          setter={"scenes"}
          scenes={scenes}
          setScenes={setScenes}
          setContextView={setContextView}
          contextView={contextView}
          setScenesFlat={setScenesFlat}
          canvasRef={canvasRef}
        />
      )}
      {contextView === "flat" && (
        <PanoControllerFlat
          scenesFlat={scenesFlat}
          setScenesFlat={setScenesFlat}
        />
      )}
    </>
  );
};

export default PanoController;

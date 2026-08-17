import React, { Suspense, useRef, useState } from "react";
import LoaderDot from "../LoaderDot";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import SceneLoader from "./SceneLoader";
import * as THREE from "three";
import LeftControls from "../LeftControls";
import { useGesture } from "@use-gesture/react";
import HotspotCameraFocus from "./HotspotCameraFocus";
import { MapPin } from "lucide-react";
import { CameraPosition, ContextView, Scene, SceneFlat } from "../../types";
import { Dolly } from "./Dolly";
import {
  FOV_DEFAULT,
  FOV_MIN,
  FOV_MAX,
  FOV_WHEEL_FACTOR,
  FOV_WHEEL_SIGN_FACTOR,
  CAMERA_INITIAL,
  ORBIT_DAMPING_FACTOR,
  ORBIT_AUTO_ROTATE_SPEED,
  ORBIT_ROTATE_SPEED,
  DOLLY_SIZE,
  TONE_MAPPING_EXPOSURE,
  DPR_RANGE,
} from "../../constants";
import EmptyScene from "./EmptyScene";

interface PanoController3DProps {
  setter: string;
  scenes: Scene[];
  setScenes: React.Dispatch<React.SetStateAction<Scene[]>>;
  setContextView: React.Dispatch<React.SetStateAction<ContextView>>;
  contextView: ContextView;
  setScenesFlat?: React.Dispatch<React.SetStateAction<SceneFlat[]>>;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  [key: string]: unknown;
}

const PanoController3D = ({
  setter,
  scenes,
  setScenes,
  canvasRef,
  ...rest
}: PanoController3DProps) => {
  const panoRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [focusHotspotPosition, setFocusHotspotPosition] = useState<
    [number, number, number] | null
  >(null);
  const [fov, setFov] = useState(FOV_DEFAULT);
  const [auto, setAuto] = useState(false);

  const store = (setter === "scenes" ? scenes : rest[setter]) as
    | Scene[]
    | undefined;

  const currentScene = store?.find((s) => s.current);
  // R3F ne lit `camera` qu'au montage : la valeur derivee suffit, un etat
  // synchronise par effet n'aurait aucun effet apres coup.
  const initialCameraPosition =
    (currentScene?.cameraPos as CameraPosition) ?? CAMERA_INITIAL;
  const hotspotCount = currentScene?.hotspotsImage?.length || 0;

  function onMouseWheel(e: React.WheelEvent) {
    if ((e.target as HTMLElement).nodeName === "CANVAS") {
      const fovVal =
        Math.sign(e.deltaY) * FOV_WHEEL_SIGN_FACTOR +
        fov +
        e.deltaY * FOV_WHEEL_FACTOR;
      setFov(THREE.MathUtils.clamp(fovVal, FOV_MIN, FOV_MAX));
    }
  }

  useGesture(
    {
      onDrag: () => {
        setAuto(false);
      },
    },
    {
      target: panoRef,
    }
  );

  if (!store?.length) {
    return <EmptyScene />;
  }

  return (
    <div
      onWheel={onMouseWheel}
      ref={panoRef}
      className="relative h-full w-full cursor-pointer select-none overflow-hidden bg-neutral-950 transition-all [&_canvas]:select-none [&_canvas]:transition-all [&_canvas]:duration-200 [&_canvas]:ease-in-out"
      style={{ minWidth: 0 }}
    >
      <LoaderDot loadingTransition={false} />
      <Canvas
        dpr={DPR_RANGE}
        camera={{ fov: fov, position: initialCameraPosition }}
        ref={canvasRef}
        linear={true}
        flat
        gl={{
          alpha: true,
          stencil: true,
          depth: true,
          antialias: false,
          preserveDrawingBuffer: true,
        }}
        onCreated={(state) =>
          (state.gl.toneMappingExposure = TONE_MAPPING_EXPOSURE)
        }
      >
        <Dolly fov={fov} size={DOLLY_SIZE} />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={ORBIT_DAMPING_FACTOR}
          autoRotate={auto}
          autoRotateSpeed={ORBIT_AUTO_ROTATE_SPEED}
          enableZoom={false}
          rotateSpeed={ORBIT_ROTATE_SPEED}
          enabled={true}
        />
        <HotspotCameraFocus
          controlsRef={controlsRef}
          targetHotspot={focusHotspotPosition}
        />

        <Suspense fallback={null}>
          <SceneLoader
            store={store!}
            canvasRef={canvasRef!}
            setScenes={setScenes}
            onRequestFocusHotspot={setFocusHotspotPosition}
          />
        </Suspense>
      </Canvas>

      <LeftControls variant="3d" setFov={setFov} fov={fov} panoRef={panoRef} />

      <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 rounded-lg border border-white/[0.08] bg-black/50 px-3 py-1.5 backdrop-blur-sm">
        <MapPin size={13} className="text-neutral-400" />
        <span className="text-[11px] font-medium tabular-nums text-neutral-400">
          {hotspotCount} hotspot{hotspotCount !== 1 ? "s" : ""}
        </span>
      </div>
    </div>
  );
};

export default PanoController3D;

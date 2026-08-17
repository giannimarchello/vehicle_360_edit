/* eslint-disable react/no-unknown-property */
import React, { RefObject, useRef, useState } from "react";
import * as THREE from "three";
import Hotspot from "./Hotspot";
import { Scene as SceneType } from "../../types";
import {
  SPHERE_RADIUS,
  SPHERE_WIDTH_SEGMENTS,
  SPHERE_HEIGHT_SEGMENTS,
  AMBIENT_LIGHT_INTENSITY,
} from "../../constants";
import { useThree } from "@react-three/fiber";
import { useEditor } from "../../context/EditorContext";
import useCloseOnCanvasClick from "../../hooks/useCloseOnCanvasClick";

interface SceneProps {
  texture: THREE.Texture;
  item: SceneType;
  setScenes?: React.Dispatch<React.SetStateAction<SceneType[]>>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onRequestFocusHotspot: (position: [number, number, number]) => void;
}

const Scene = ({
  texture,
  item,
  canvasRef,
  onRequestFocusHotspot,
}: SceneProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHotspotOpen, setIsHotspotOpen] = useState<number | null>(null);
  const { camera, raycaster, pointer } = useThree();
  const { openHotspotEditor } = useEditor();

  useCloseOnCanvasClick({
    canvasRef,
    enabled: isHotspotOpen !== null,
    onClose: () => setIsHotspotOpen(null),
  });

  const handleDoubleClick = () => {
    if (!meshRef.current) return;
    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObject(meshRef.current);
    if (intersects.length > 0) {
      const point = intersects[0].point;
      openHotspotEditor({
        position: [point.x, point.y, point.z],
        sceneId: item.id,
        sceneType: "360",
      });
    }
  };

  return (
    <group dispose={null}>
      <ambientLight intensity={AMBIENT_LIGHT_INTENSITY} />
      <directionalLight />
      <mesh ref={meshRef} onDoubleClick={handleDoubleClick}>
        <sphereGeometry
          args={[SPHERE_RADIUS, SPHERE_WIDTH_SEGMENTS, SPHERE_HEIGHT_SEGMENTS]}
        />
        <meshBasicMaterial
          attach="material"
          map={texture}
          side={THREE.DoubleSide}
        />
      </mesh>

      {item?.hotspotsImage?.length
        ? item.hotspotsImage.map((hotspot) => (
            <Hotspot
              key={hotspot.id}
              item={hotspot}
              isOpen={isHotspotOpen === hotspot.id}
              isAnotherOpen={
                isHotspotOpen !== null && isHotspotOpen !== hotspot.id
              }
              onToggle={() =>
                setIsHotspotOpen((current) =>
                  current === hotspot.id ? null : hotspot.id
                )
              }
              onRequestFocusHotspot={onRequestFocusHotspot}
            />
          ))
        : null}
    </group>
  );
};

export default Scene;

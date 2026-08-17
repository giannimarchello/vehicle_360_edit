import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DOLLY_ASPECT_RATIO } from "../../constants";

interface DollyProps {
  fov: number;
  size: number;
}

export function Dolly({ fov, size }: DollyProps) {
  useFrame((state) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const cameraHeight = Math.tan(THREE.MathUtils.degToRad(fov / size));
    const ratio = camera.aspect / DOLLY_ASPECT_RATIO;
    const newCameraHeight = cameraHeight / ratio;
    camera.fov = THREE.MathUtils.radToDeg(Math.atan(newCameraHeight)) * size;
    camera.updateProjectionMatrix();
  });
  return null;
}

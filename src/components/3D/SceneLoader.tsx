import React, { RefObject, useEffect, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Scene from "./Scene";
import { Scene as SceneType } from "../../types";

interface SceneLoaderProps {
  store: SceneType[];
  setScenes?: React.Dispatch<React.SetStateAction<SceneType[]>>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onRequestFocusHotspot: (position: [number, number, number]) => void;
}

const SceneLoader = ({
  store,
  canvasRef,
  setScenes,
  onRequestFocusHotspot,
}: SceneLoaderProps) => {
  const { gl } = useThree();
  const maxAnisotropy = gl.capabilities.getMaxAnisotropy();

  const urls = store
    .map((entry) => entry.finalUrl)
    .filter((url): url is string => url !== undefined);
  const loaded = useLoader(THREE.TextureLoader, urls);

  // Configurer une texture la mute : le faire dans un memo plutot qu'au fil du
  // rendu evite de rejouer ces ecritures a chaque passe de React.
  const maps = useMemo(() => {
    const list = Array.isArray(loaded) ? loaded : [loaded];

    list.forEach((texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.repeat.x = -1;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.anisotropy = maxAnisotropy;
    });

    return list;
  }, [loaded, maxAnisotropy]);

  // Pre-initialisation GPU, pour eviter la saccade au premier rendu. Vivait
  // dans un composant `Preloader` distinct qui rechargeait les memes URLs en
  // parallele de celui-ci.
  useEffect(() => {
    maps.forEach((texture) => gl.initTexture(texture));
  }, [gl, maps]);

  const index = store.findIndex((item) => item.current === true);

  if (index === -1) {
    return null;
  }

  return (
    <Scene
      texture={maps[index]}
      item={store[index]}
      canvasRef={canvasRef}
      setScenes={setScenes}
      onRequestFocusHotspot={onRequestFocusHotspot}
    />
  );
};

export default SceneLoader;

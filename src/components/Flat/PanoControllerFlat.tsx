import React, { useRef, useState } from "react";
import Sliders from "./Sliders";
import LeftControls from "../LeftControls";
import { Images } from "lucide-react";
import { SceneFlat } from "../../types";
import EmptySliders from "./EmptySliders";

interface PanoControllerFlatProps {
  scenesFlat: SceneFlat[];
  setScenesFlat: React.Dispatch<React.SetStateAction<SceneFlat[]>>;
}

const PanoControllerFlat = ({
  scenesFlat,
  setScenesFlat,
}: PanoControllerFlatProps) => {
  const panoRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [auto, setAuto] = useState(false);

  if (!scenesFlat.length) {
    return <EmptySliders />;
  }

  return (
    <div
      ref={panoRef}
      className="relative h-full w-full cursor-pointer select-none overflow-hidden bg-neutral-950"
    >
      <Sliders
        scenes={scenesFlat}
        setScenes={setScenesFlat}
        scale={scale}
        auto={auto}
        setAuto={setAuto}
        onScaleChange={setScale}
      />

      {scenesFlat.length ? (
        <LeftControls
          variant="flat"
          scale={scale}
          setScale={setScale}
          panoRef={panoRef}
        />
      ) : null}

      {scenesFlat.length ? (
        <div className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 rounded-lg border border-white/[0.08] bg-black/50 px-3 py-1.5 backdrop-blur-sm">
          <Images size={13} className="text-neutral-400" />
          <span className="text-[11px] font-medium tabular-nums text-neutral-400">
            {scenesFlat.length} images
          </span>
        </div>
      ) : null}
    </div>
  );
};

export default PanoControllerFlat;

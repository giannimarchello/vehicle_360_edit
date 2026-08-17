import React, { useState } from "react";
import HotspotLink from "./HotspotLink";
import { useSliderGesture } from "../../hooks/useSliderGesture";
import { SceneFlat } from "../../types";
import { FLAT_SCALE_OVERFLOW_THRESHOLD } from "../../constants";
import { useEditor } from "../../context/EditorContext";

interface SlidersProps {
  scenes: SceneFlat[];
  setScenes: React.Dispatch<React.SetStateAction<SceneFlat[]>>;
  /** Facteur de zoom courant (1 = 100%). */
  scale: number;
  auto: boolean;
  setAuto: React.Dispatch<React.SetStateAction<boolean>>;
  onScaleChange: (scale: number) => void;
}

const Sliders = ({
  scenes,
  scale,
  auto,
  setAuto,
  onScaleChange,
}: SlidersProps) => {
  const [activeHotspotId, setActiveHotspotId] = useState<number | null>(null);
  const [hasImageError, setHasImageError] = useState(false);
  const { openHotspotEditor } = useEditor();

  const { index, pano, imageRef, pan, isPinch, stepFrame, shouldShowHotspots } =
    useSliderGesture({
      scenes,
      scale,
      auto,
      setAuto,
      onScaleChange,
    });

  const isOverflowing = scale >= FLAT_SCALE_OVERFLOW_THRESHOLD;
  const currentScene = scenes[index];
  const hotspots = shouldShowHotspots
    ? (currentScene?.hotspotsImage ?? [])
    : [];

  const handleDoubleClick = (e: React.MouseEvent) => {
    const img = imageRef.current;
    if (!img || !currentScene) return;
    const rect = img.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

    openHotspotEditor({
      position: [xPercent, yPercent],
      sceneId: currentScene.id,
      sceneType: "flat",
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepFrame(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepFrame(-1);
    }
  };

  return (
    <div
      tabIndex={0}
      role="group"
      aria-label="Vue exterieure a 360 degres. Utilisez les fleches gauche et droite pour faire tourner le vehicule."
      onKeyDown={handleKeyDown}
      style={{
        width: "100%",
        height: "100%",
        touchAction: "none",
        // Contient le rebond et le pull-to-refresh au viewer, plutot que de
        // les bloquer globalement sur toute la page.
        overscrollBehavior: "contain",
      }}
      className="outline-none focus-visible:ring-2 focus-visible:ring-teal-400/70"
    >
      <div className="absolute inset-0 flex h-full w-full items-center bg-center bg-no-repeat bg-contain text-center">
        <div
          className="absolute inset-0 flex items-center justify-center h-full"
          style={{
            overflowX: isOverflowing ? "auto" : "hidden",
            overflowY: isOverflowing ? "auto" : "hidden",
          }}
        >
          <div style={{ overflow: "hidden" }}>
            {/* Source unique de la transformation : `scale` (slider/boutons)
                et `pan` (pinch) y sont composes. Toute autre ecriture de
                `transform` sur cet element en ecraserait une des deux. */}
            <div
              ref={pano}
              className="relative"
              onDoubleClick={handleDoubleClick}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
                transformOrigin: "center center",
                transition: isPinch ? "none" : "transform 200ms ease-out",
                willChange: "transform",
              }}
            >
              {/* Une seule balise dont on change la source : les images sont
                  deja en cache, en monter une par scene en `display:none`
                  forcerait le navigateur a toutes les decoder et retenir. */}
              {currentScene && !hasImageError && (
                <img
                  ref={imageRef}
                  draggable={false}
                  src={currentScene.finalUrl}
                  alt={`Vehicule vu sous l'angle ${index + 1} sur ${scenes.length}`}
                  className="w-full cursor-ew-resize"
                  onError={() => setHasImageError(true)}
                  onLoad={() => setHasImageError(false)}
                />
              )}

              {hasImageError && (
                <div className="flex aspect-video w-full items-center justify-center bg-neutral-900 text-xs text-neutral-500">
                  Image indisponible
                </div>
              )}

              {hotspots.map((item, idx) => (
                <HotspotLink
                  key={idx + 1}
                  top={`${item.position[1]}`}
                  left={`${item.position[0]}`}
                  item={item}
                  index={idx}
                  isActive={activeHotspotId === item.id}
                  onActivate={setActiveHotspotId}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sliders;

/* eslint-disable react/no-unknown-property */
import { Html } from "@react-three/drei";
type Position3D = [number, number, number];
import { HotspotLinkData } from "../../types";

interface HotspotProps {
  item: HotspotLinkData;
  /** Ce hotspot est le hotspot ouvert. */
  isOpen: boolean;
  /** Un autre hotspot est ouvert : celui-ci s'efface. */
  isAnotherOpen: boolean;
  onToggle: () => void;
  onRequestFocusHotspot: (position: Position3D) => void;
}

const Hotspot = ({
  item,
  isOpen,
  isAnotherOpen,
  onToggle,
  onRequestFocusHotspot,
}: HotspotProps) => {
  if (isAnotherOpen) {
    return null;
  }

  const handleHotspotClick = () => {
    onRequestFocusHotspot(item.position as Position3D);
    onToggle();
  };

  const size = 70;

  return (
    <mesh position={item.position as Position3D}>
      <Html
        center
        zIndexRange={isOpen ? [1100, 0] : [999, 0]}
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <div
          onClick={handleHotspotClick}
          className={`relative flex h-full w-full items-center justify-center animate-fade-in transition-all duration-500 ease-out ${
            isOpen
              ? "z-[1000] scale-[10.5] max-[600px]:scale-[7.5]"
              : "z-[800] scale-100"
          }`}
        >
          {/* Ping animation ring - only when closed */}
          {!isOpen && (
            <div
              className="absolute rounded-full border-2 border-teal-200"
              style={{
                width: 40,
                height: 40,
                animation:
                  "hotspot-ping 2s cubic-bezier(0, 0, 0.2, 1) infinite",
              }}
            />
          )}

          {/* Outer glow ring */}
          <div
            className="absolute rounded-full transition-all duration-500 ease-out"
            style={{
              width: isOpen ? 50 : 48,
              height: isOpen ? 50 : 48,
              border: isOpen
                ? "1px solid rgba(255,255,255,0.6)"
                : "2px solid rgba(255,255,255,0.5)",
              boxShadow: isOpen
                ? "0 0 20px rgba(255,255,255,0.12), inset 0 0 10px rgba(0,0,0,0.2)"
                : "0 0 12px rgba(255,255,255,0.1)",
              background: isOpen
                ? "none"
                : "radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)",
            }}
          />

          {/* Image circle */}
          <div
            className="relative overflow-hidden rounded-full transition-all duration-500 ease-out"
            style={{
              width: isOpen ? 48 : 46,
              height: isOpen ? 48 : 46,
            }}
          >
            <img
              src={item.url}
              alt="hotspot"
              draggable={false}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>
      </Html>
    </mesh>
  );
};

export default Hotspot;

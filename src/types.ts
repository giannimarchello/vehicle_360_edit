export interface HotspotLinkData {
  id: number;
  url: string;
  position: number[];
}

export interface Scene {
  id: number;
  name?: string;
  current: boolean;
  finalUrl?: string;
  type: string;
  cameraPos: number[];
  hotspotsImage?: HotspotLinkData[];
  position?: number[];
  Component?: string;
}

export interface SceneFlat {
  id: number;
  name?: string;
  current: boolean;
  finalUrl: string;
  type: string;
  hotspotsImage?: HotspotLinkData[];
  Component?: string;
}

export interface VehicleData {
  scenes: Scene[];
  scenesFlat: SceneFlat[];
}

export type ContextView = "flat" | "360" | null;

export type CameraPosition = [number, number, number];

export interface HotspotEditorData {
  position: number[];
  sceneId: number;
  sceneType: ContextView;
}

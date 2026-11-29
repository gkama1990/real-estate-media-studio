export type PropertyMediaKind = "photo" | "video" | "panorama-360";
export type PropertyRoom = "unclassified" | "exterior" | "living-room" | "kitchen" | "bedroom" | "bathroom" | "balcony" | "garden" | "view" | "other";
export type ProjectStatus = "draft" | "in-progress" | "ready";
export type SyncStatus = "local-only" | "pending" | "synced" | "conflict";

export interface PropertyProject {
  id: string;
  title: string;
  address?: string;
  area?: string;
  propertyType?: string;
  price?: number;
  sizeSqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  status: ProjectStatus;
  syncStatus: SyncStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  projectId: string;
  name: string;
  mimeType: string;
  kind: PropertyMediaKind;
  room: PropertyRoom;
  sizeBytes: number;
  localPath?: string;
  cloudObjectKey?: string;
  checksum?: string;
  syncStatus: SyncStatus;
  createdAt: string;
}

export interface VideoPreset {
  id: string;
  name: string;
  aspectRatio: "9:16" | "16:9" | "4:5" | "1:1";
  width: number;
  height: number;
  secondsPerPhoto: number;
  transition: "fade" | "slide" | "zoom";
  includeIntro: boolean;
  includeOutro: boolean;
}

export const DEFAULT_PRESETS: VideoPreset[] = [
  { id: "reel-vertical", name: "Real Estate Reel", aspectRatio: "9:16", width: 1080, height: 1920, secondsPerPhoto: 3, transition: "zoom", includeIntro: true, includeOutro: true },
  { id: "property-landscape", name: "Property Presentation", aspectRatio: "16:9", width: 1920, height: 1080, secondsPerPhoto: 4, transition: "fade", includeIntro: true, includeOutro: true },
  { id: "social-square", name: "Social Square", aspectRatio: "1:1", width: 1080, height: 1080, secondsPerPhoto: 3, transition: "slide", includeIntro: true, includeOutro: true }
];

export function createProject(title: string): PropertyProject {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), title: title.trim(), status: "draft", syncStatus: "local-only", createdAt: now, updatedAt: now };
}

export function classifyMedia(file: File): PropertyMediaKind | null {
  if (file.type.startsWith("image/")) return "photo";
  if (file.type.startsWith("video/")) return "video";
  return null;
}

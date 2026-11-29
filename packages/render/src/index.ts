import type { PropertyProject, VideoPreset } from "@rems/core";

export interface RenderPhoto { source: string; durationSeconds?: number; caption?: string; }
export interface RenderVideoRequest {
  project: PropertyProject;
  preset: VideoPreset;
  photos: RenderPhoto[];
  musicFile?: string;
  voiceOverFile?: string;
  watermarkFile?: string;
}
export interface RenderProgress {
  phase: "preparing" | "rendering" | "finalizing" | "complete" | "error";
  percent: number;
  message?: string;
}
export interface RenderAdapter {
  render(request: RenderVideoRequest, onProgress?: (progress: RenderProgress) => void): Promise<string>;
}
export function validateRenderRequest(request: RenderVideoRequest): string[] {
  const errors: string[] = [];
  if (!request.project.title.trim()) errors.push("Project title is required.");
  if (request.photos.length === 0) errors.push("At least one photo is required.");
  if (request.photos.some((photo) => !photo.source.trim())) errors.push("Every photo must have a source.");
  return errors;
}

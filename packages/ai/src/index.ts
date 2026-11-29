export type PhotoAiMode = "enhance" | "declutter" | "virtual-staging" | "renovation";
export interface PhotoAiRequest {
  projectId: string;
  assetId: string;
  mode: PhotoAiMode;
  instruction?: string;
  preserveGeometry: boolean;
  preserveOriginal: true;
}
export interface PhotoAiResult {
  output: Blob;
  provider: string;
  model: string;
  createdAt: string;
}
export interface PhotoAiProvider {
  readonly id: string;
  transformPhoto(original: Blob, request: PhotoAiRequest): Promise<PhotoAiResult>;
}
/**
 * Provider contract only. API credentials and image generation must run server-side.
 * The application must keep the original asset immutable and store AI output as a new version.
 */

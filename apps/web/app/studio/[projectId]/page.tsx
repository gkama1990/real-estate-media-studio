import "../studio.css";
import { PhotoWorkspace } from "../../../components/photo-workspace";
export default async function StudioPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <PhotoWorkspace projectId={projectId} />;
}

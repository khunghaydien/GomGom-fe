import { proxyProjectDocumentFile } from "@/lib/document-file-proxy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return proxyProjectDocumentFile(request, id, false);
}

import { API_URL } from "@/lib/api";

function isFileResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  return (
    response.ok &&
    !contentType.includes("application/json") &&
    !contentType.includes("application/xml") &&
    !contentType.includes("text/xml")
  );
}

export async function proxyProjectDocumentFile(
  request: Request,
  id: string,
  download: boolean,
) {
  const authorization = request.headers.get("authorization");
  const headers = new Headers();
  if (authorization) headers.set("Authorization", authorization);

  const path = download ? "download" : "file";
  const response = await fetch(`${API_URL}/project-documents/${id}/${path}`, {
    headers,
  });

  if (!isFileResponse(response) || !response.body) {
    let message = "Không tải được tài liệu";
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) message = payload.message;
    } catch {
      // Keep the default error message.
    }
    return Response.json(
      { message },
      { status: response.status === 404 ? 404 : response.status || 400 },
    );
  }

  const headersOut = new Headers();
  const contentType =
    response.headers.get("content-type") || "application/octet-stream";
  headersOut.set("Content-Type", contentType);
  const disposition = response.headers.get("content-disposition");
  if (disposition) {
    headersOut.set("Content-Disposition", disposition);
  } else {
    headersOut.set(
      "Content-Disposition",
      download ? "attachment" : "inline",
    );
  }
  const length = response.headers.get("content-length");
  if (length) headersOut.set("Content-Length", length);

  return new Response(response.body, { status: 200, headers: headersOut });
}

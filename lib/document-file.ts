import { ApiError } from "@/lib/api";
import { getAccessToken } from "@/lib/auth-storage";

const PREVIEWABLE_EXTENSIONS = new Set([
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "bmp",
  "avif",
  "ico",
  "txt",
  "csv",
  "json",
  "xml",
  "html",
  "htm",
  "mp3",
  "wav",
  "ogg",
  "m4a",
  "mp4",
  "webm",
  "ogv",
]);

function extensionFromValue(value: string) {
  const cleaned = value.split("?")[0]?.split("#")[0] ?? "";
  const lastSegment = cleaned.split("/").filter(Boolean).at(-1) ?? cleaned;
  const match = lastSegment.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] ?? "";
}

export function isPrivateStorageUrl(fileUrl: string) {
  try {
    const host = new URL(fileUrl).hostname.toLowerCase();
    return (
      host.endsWith(".r2.cloudflarestorage.com") || host.endsWith(".r2.dev")
    );
  } catch {
    return false;
  }
}

export function documentFileExtension(fileUrl: string, name?: string) {
  return extensionFromValue(fileUrl) || extensionFromValue(name ?? "");
}

export function canOpenDocumentInBrowser(fileUrl: string, name?: string) {
  const extension = documentFileExtension(fileUrl, name);
  if (!extension) {
    return true;
  }
  return PREVIEWABLE_EXTENSIONS.has(extension);
}

export function documentDownloadName(name: string, fileUrl: string) {
  const extension = documentFileExtension(fileUrl, name);
  const safeName = name.replace(/[\\/:*?"<>|]+/g, "_").trim() || "tai-lieu";
  if (extension && !safeName.toLowerCase().endsWith(`.${extension}`)) {
    return `${safeName}.${extension}`;
  }
  return safeName;
}

function triggerBrowserDownload(href: string, filename: string) {
  const anchor = window.document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.rel = "noreferrer";
  window.document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

async function fetchDocumentFile(documentId: string, download: boolean) {
  const token = getAccessToken();
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const path = download ? "download" : "file";
  const response = await fetch(
    `/api/project-documents/${documentId}/${path}`,
    { headers },
  );
  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok || contentType.includes("application/json")) {
    let message = "Không tải được tài liệu";
    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) message = payload.message;
    } catch {
      // Keep the default download error message.
    }
    throw new ApiError(message, response.status);
  }

  return response.blob();
}

export async function downloadDocumentFile(documentId: string, filename: string) {
  const blob = await fetchDocumentFile(documentId, true);
  const objectUrl = URL.createObjectURL(blob);
  triggerBrowserDownload(objectUrl, filename);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function openDocumentFile(documentId: string) {
  const blob = await fetchDocumentFile(documentId, false);
  const objectUrl = URL.createObjectURL(blob);
  window.open(objectUrl, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

export async function activateProjectDocument(document: {
  id: string;
  name: string;
  fileUrl: string;
}) {
  if (!isPrivateStorageUrl(document.fileUrl)) {
    window.open(document.fileUrl, "_blank", "noopener,noreferrer");
    return;
  }
  if (canOpenDocumentInBrowser(document.fileUrl, document.name)) {
    await openDocumentFile(document.id);
    return;
  }
  await downloadDocumentFile(
    document.id,
    documentDownloadName(document.name, document.fileUrl),
  );
}

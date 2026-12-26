"use client";

import { useRef, useState, type MouseEvent } from "react";
import {
  activateProjectDocument,
  isPrivateStorageUrl,
} from "@/lib/document-file";
import type { ProjectDocument } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function DocumentNameLink({
  document,
  disabled,
  onActivate,
}: {
  document: ProjectDocument;
  disabled?: boolean;
  onActivate?: () => void | Promise<void>;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const storedFile = isPrivateStorageUrl(document.fileUrl);
  const locked = Boolean(disabled || busy);

  async function onClick(event: MouseEvent<HTMLAnchorElement>) {
    event.stopPropagation();
    if (!storedFile) {
      return;
    }
    event.preventDefault();
    if (disabled || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      if (onActivate) {
        await onActivate();
      } else {
        await activateProjectDocument(document);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không tải được tài liệu",
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <a
      href={storedFile || locked ? undefined : document.fileUrl}
      target={storedFile ? undefined : "_blank"}
      rel="noreferrer"
      className="table-name-link"
      aria-disabled={locked}
      onClick={onClick}
    >
      {document.name}
    </a>
  );
}

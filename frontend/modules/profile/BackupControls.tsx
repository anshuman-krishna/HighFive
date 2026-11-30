"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/Button";
import { downloadBackup, restoreBackup } from "./backup";

export function BackupControls() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function onFilePicked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const result = await restoreBackup(file);
      setStatus(
        `restored ${result.profiles} profile${result.profiles === 1 ? "" : "s"}.`,
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "couldn't read that file.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="ghost" size="sm" onClick={downloadBackup}>
        download backup
      </Button>
      <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
        restore backup
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={onFilePicked}
      />
      {status && <p className="text-xs text-ink-faint">{status}</p>}
    </div>
  );
}

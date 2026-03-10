import JSZip from "jszip";
import type { SplitResult } from "./pdf-splitter";

export async function buildAndDownloadZip(files: SplitResult[]): Promise<void> {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.filename, file.data);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "chapters.zip";
  a.click();
  URL.revokeObjectURL(url);
}

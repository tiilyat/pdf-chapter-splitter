import { PDFDocument } from "pdf-lib";
import type { OutlineNode } from "../types/outline";

export interface SplitResult {
  filename: string;
  data: Uint8Array;
}

function sanitizeFilename(title: string): string {
  return title.replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s+/g, "_");
}

function deduplicateFilenames(filenames: string[]): string[] {
  const counts = new Map<string, number>();
  return filenames.map((name) => {
    const count = counts.get(name) ?? 0;
    counts.set(name, count + 1);
    return count === 0 ? name : `${name}_${count + 1}`;
  });
}

export async function splitPdf(
  fileBytes: ArrayBuffer,
  nodes: OutlineNode[],
  onProgress?: (done: number, total: number) => void,
): Promise<SplitResult[]> {
  const srcDoc = await PDFDocument.load(fileBytes);
  const results: SplitResult[] = [];
  const rawNames = nodes.map((n) => sanitizeFilename(n.title));
  const filenames = deduplicateFilenames(rawNames);

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const newDoc = await PDFDocument.create();
    const pageIndices = Array.from(
      { length: node.pageEnd - node.pageStart },
      (_, k) => node.pageStart + k,
    );
    const copiedPages = await newDoc.copyPages(srcDoc, pageIndices);
    for (const page of copiedPages) {
      newDoc.addPage(page);
    }
    const data = await newDoc.save();
    results.push({ filename: `${filenames[i]}.pdf`, data });
    onProgress?.(i + 1, nodes.length);
  }

  return results;
}

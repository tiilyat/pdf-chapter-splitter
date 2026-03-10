import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { OutlineNode } from "../types/outline";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export async function loadPdf(file: File): Promise<PDFDocumentProxy> {
  const buffer = await file.arrayBuffer();
  return pdfjsLib.getDocument({ data: buffer }).promise;
}

interface RawOutlineItem {
  title: string;
  dest: string | unknown[] | null;
  items: RawOutlineItem[];
}

async function resolvePageIndex(
  pdf: PDFDocumentProxy,
  dest: string | unknown[] | null,
): Promise<number> {
  if (!dest) return 0;

  let resolved: unknown[];
  if (typeof dest === "string") {
    resolved = (await pdf.getDestination(dest)) as unknown[];
  } else {
    resolved = dest;
  }

  if (!resolved || resolved.length === 0) return 0;

  const ref = resolved[0] as { num: number; gen: number };
  return pdf.getPageIndex(ref);
}

async function buildNodes(
  pdf: PDFDocumentProxy,
  items: RawOutlineItem[],
  totalPages: number,
): Promise<OutlineNode[]> {
  const nodes: OutlineNode[] = [];

  for (const item of items) {
    const pageStart = await resolvePageIndex(pdf, item.dest);
    const children = await buildNodes(pdf, item.items, totalPages);
    nodes.push({ title: item.title, pageStart, pageEnd: 0, children });
  }

  computePageEnds(nodes, totalPages);
  return nodes;
}

function computePageEnds(nodes: OutlineNode[], boundary: number) {
  for (let i = 0; i < nodes.length; i++) {
    const nextStart =
      i + 1 < nodes.length ? nodes[i + 1].pageStart : boundary;
    nodes[i].pageEnd = nextStart;

    if (nodes[i].children.length > 0) {
      computePageEnds(nodes[i].children, nodes[i].pageEnd);
    }
  }
}

export async function extractOutline(
  pdf: PDFDocumentProxy,
): Promise<OutlineNode[]> {
  const outline = (await pdf.getOutline()) as RawOutlineItem[] | null;
  if (!outline || outline.length === 0) {
    throw new Error("NO_OUTLINE");
  }
  return buildNodes(pdf, outline, pdf.numPages);
}

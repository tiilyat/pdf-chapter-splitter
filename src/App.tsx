import { useState, useCallback } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { OutlineNode } from "./types/outline";
import { loadPdf, extractOutline } from "./lib/pdf-parser";
import { splitPdf } from "./lib/pdf-splitter";
import { buildAndDownloadZip } from "./lib/zip-builder";
import { FileUpload } from "./components/FileUpload";
import { OutlineTree } from "./components/OutlineTree";
import { ExportPanel } from "./components/ExportPanel";

type AppState =
  | { step: "upload" }
  | {
      step: "select";
      outline: OutlineNode[];
      pdf: PDFDocumentProxy;
      fileBytes: ArrayBuffer;
      fileName: string;
    }
  | { step: "error"; message: string };

function findNodeById(nodes: OutlineNode[], id: string): OutlineNode | null {
  for (const node of nodes) {
    const nodeId = `${node.pageStart}-${node.pageEnd}-${node.title}`;
    if (nodeId === id) return node;
    const found = findNodeById(node.children, id);
    if (found) return found;
  }
  return null;
}

export default function App() {
  const [state, setState] = useState<AppState>({ step: "upload" });
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelected = useCallback(async (file: File) => {
    setError(null);
    try {
      const fileBytes = await file.arrayBuffer();
      const pdf = await loadPdf(file);
      const outline = await extractOutline(pdf);
      setState({
        step: "select",
        outline,
        pdf,
        fileBytes,
        fileName: file.name,
      });
      setSelectedIds(new Set());
    } catch (err) {
      if (err instanceof Error && err.message === "NO_OUTLINE") {
        setState({
          step: "error",
          message: "В этом PDF нет оглавления (bookmarks)",
        });
      } else {
        setState({
          step: "error",
          message: "Не удалось открыть PDF файл",
        });
      }
    }
  }, []);

  const handleExport = useCallback(async () => {
    if (state.step !== "select") return;
    setIsExporting(true);
    setProgress(0);

    const selectedNodes: OutlineNode[] = [];
    for (const id of selectedIds) {
      const node = findNodeById(state.outline, id);
      if (node) selectedNodes.push(node);
    }

    try {
      const results = await splitPdf(
        state.fileBytes,
        selectedNodes,
        (done, total) => setProgress(Math.round((done / total) * 100)),
      );
      await buildAndDownloadZip(results);
    } catch {
      setError("Ошибка при экспорте");
    } finally {
      setIsExporting(false);
    }
  }, [state, selectedIds]);

  const handleReset = useCallback(() => {
    setState({ step: "upload" });
    setSelectedIds(new Set());
    setError(null);
  }, []);

  return (
    <div className="relative mx-auto flex min-h-screen max-w-2xl flex-col px-6 py-16">
      <header className="mb-12">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground">
          Chapter Splitter
        </h1>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">
          Извлеките отдельные главы из PDF с встроенным оглавлением.
          <br />
          Файлы не покидают ваш браузер.
        </p>
      </header>

      <main className="flex flex-1 flex-col gap-8">
        {state.step === "upload" && (
          <div className="animate-in fade-in duration-500">
            <FileUpload onFileSelected={handleFileSelected} error={error} />
          </div>
        )}

        {state.step === "error" && (
          <div className="animate-in fade-in flex flex-col items-center gap-5 py-12 duration-300">
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-6 py-4">
              <p className="text-sm font-medium text-destructive">
                {state.message}
              </p>
            </div>
            <button
              onClick={handleReset}
              className="text-sm font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/70"
            >
              Загрузить другой файл
            </button>
          </div>
        )}

        {state.step === "select" && (
          <div className="animate-in fade-in flex flex-col gap-6 duration-500">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-xl font-medium text-foreground/90">
                {state.fileName}
              </h2>
              <button
                onClick={handleReset}
                className="text-xs font-medium tracking-wide text-muted-foreground uppercase transition-colors hover:text-foreground"
              >
                Другой файл
              </button>
            </div>
            <OutlineTree
              outline={state.outline}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
            />
            <ExportPanel
              selectedCount={selectedIds.size}
              isExporting={isExporting}
              progress={progress}
              onExport={handleExport}
            />
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-border/50 pt-6">
        <p className="text-xs tracking-wide text-muted-foreground/60">
          pdf.js + pdf-lib + JSZip &mdash; client-side only
        </p>
      </footer>
    </div>
  );
}

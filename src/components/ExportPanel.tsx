import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download } from "lucide-react";

interface ExportPanelProps {
  selectedCount: number;
  isExporting: boolean;
  progress: number;
  onExport: () => void;
}

export function ExportPanel({
  selectedCount,
  isExporting,
  progress,
  onExport,
}: ExportPanelProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border/40 bg-card/60 px-5 py-4">
      <span className="flex-1 text-sm text-muted-foreground">
        {selectedCount > 0
          ? `Выбрано: ${selectedCount}`
          : "Выберите главы"}
      </span>
      {isExporting && (
        <div className="w-32">
          <Progress value={progress} />
        </div>
      )}
      <Button
        onClick={onExport}
        disabled={selectedCount === 0 || isExporting}
        size="lg"
      >
        <Download data-icon="inline-start" className="size-4" />
        {isExporting ? "Экспорт..." : "Скачать ZIP"}
      </Button>
    </div>
  );
}

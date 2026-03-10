import { useState, useCallback, useRef } from "react";
import { FileUp } from "lucide-react";

interface FileUploadProps {
  onFileSelected: (file: File) => void;
  error: string | null;
}

export function FileUpload({ onFileSelected, error }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`group flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-8 py-20 transition-all duration-300 ${
          isDragging
            ? "scale-[1.01] border-primary/60 bg-primary/5 shadow-lg shadow-primary/5"
            : "border-border hover:border-primary/30 hover:bg-card hover:shadow-md hover:shadow-foreground/3"
        }`}
      >
        <div
          className={`mb-5 flex size-14 items-center justify-center rounded-xl transition-all duration-300 ${
            isDragging
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground group-hover:bg-primary/8 group-hover:text-primary/70"
          }`}
        >
          <FileUp className="size-6" strokeWidth={1.5} />
        </div>
        <p className="font-serif text-lg font-medium text-foreground/80">
          Перетащите PDF сюда
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          или нажмите для выбора файла
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>
      {error && (
        <p className="text-sm font-medium text-destructive">{error}</p>
      )}
    </div>
  );
}

import { useCallback } from "react";
import type { OutlineNode } from "../types/outline";
import { OutlineNodeComponent } from "./OutlineNode";
import { nodeId } from "../lib/outline-utils";

interface OutlineTreeProps {
  outline: OutlineNode[];
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
}

export function OutlineTree({
  outline,
  selectedIds,
  onSelectionChange,
}: OutlineTreeProps) {
  const handleToggle = useCallback(
    (id: string) => {
      const next = new Set(selectedIds);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      onSelectionChange(next);
    },
    [selectedIds, onSelectionChange],
  );

  return (
    <div className="max-h-[60vh] overflow-y-auto rounded-xl border border-border/60 bg-card p-1.5 shadow-sm">
      {outline.map((node) => (
        <OutlineNodeComponent
          key={nodeId(node)}
          node={node}
          depth={0}
          selectedIds={selectedIds}
          onToggle={handleToggle}
        />
      ))}
    </div>
  );
}

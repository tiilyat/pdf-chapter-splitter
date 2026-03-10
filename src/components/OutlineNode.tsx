import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import type { OutlineNode as OutlineNodeType } from "../types/outline";
import { nodeId } from "../lib/outline-utils";

interface OutlineNodeProps {
  node: OutlineNodeType;
  depth: number;
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
}

export function OutlineNodeComponent({
  node,
  depth,
  selectedIds,
  onToggle,
}: OutlineNodeProps) {
  const [expanded, setExpanded] = useState(true);
  const id = nodeId(node);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedIds.has(id);

  return (
    <div>
      <div
        className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-2 transition-colors ${
          isSelected ? "bg-primary/5" : "hover:bg-muted/70"
        }`}
        style={{ paddingLeft: `${depth * 20 + 10}px` }}
      >
        {hasChildren ? (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground/60 transition-colors hover:text-foreground"
          >
            <ChevronRight
              className={`size-3.5 transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
            />
          </button>
        ) : (
          <span className="size-5 shrink-0" />
        )}
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggle(id)}
        />
        <span className="flex-1 truncate text-[0.85rem] leading-snug">
          {node.title}
        </span>
        <span className="shrink-0 font-mono text-[0.7rem] tabular-nums text-muted-foreground/50">
          {node.pageStart + 1}
        </span>
      </div>
      {hasChildren && expanded && (
        <div className="animate-in fade-in duration-200">
          {node.children.map((child) => (
            <OutlineNodeComponent
              key={nodeId(child)}
              node={child}
              depth={depth + 1}
              selectedIds={selectedIds}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

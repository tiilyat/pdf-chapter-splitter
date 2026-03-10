import type { OutlineNode } from "../types/outline";

export function nodeId(node: OutlineNode): string {
  return `${node.pageStart}-${node.pageEnd}-${node.title}`;
}

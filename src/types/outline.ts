export interface OutlineNode {
  title: string;
  pageStart: number; // 0-based, inclusive
  pageEnd: number; // 0-based, exclusive
  children: OutlineNode[];
}

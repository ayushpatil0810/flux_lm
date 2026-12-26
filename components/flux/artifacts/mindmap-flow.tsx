"use client";

import * as React from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "@dagrejs/dagre";
import { Cancel01Icon } from "@/components/foundations/icons";

import { cx } from "@/utils/cx";

interface RawNode {
  id: string;
  label: string;
}

interface RawEdge {
  id?: string;
  source: string;
  target: string;
}

interface MindmapFlowProps {
  nodes: RawNode[];
  edges: RawEdge[];
  className?: string;
}

type LayoutMode = "balanced" | "tree";
type BranchSide = "left" | "right" | "root";

const BRANCH_COUNT = 6;

interface NodeMeta {
  label: string;
  depth: number;
  branchIndex: number;
  side: BranchSide;
  childCount: number;
  hiddenCount: number;
  isCollapsed: boolean;
  isFocused: boolean;
  isDimmed: boolean;
  onToggleCollapse: (id: string) => void;
}

function estimateNodeSize(label: string, depth: number) {
  const maxCharsPerLine = depth === 0 ? 22 : depth === 1 ? 24 : 26;
  const charWidth = depth === 0 ? 8.2 : 7.4;
  const longestLine = Math.min(label.length, maxCharsPerLine);
  const lines = Math.max(1, Math.ceil(label.length / maxCharsPerLine));
  const width = Math.max(
    depth === 0 ? 156 : depth === 1 ? 132 : 120,
    Math.min(longestLine * charWidth + (depth === 0 ? 52 : 56), depth === 0 ? 248 : 232),
  );
  const baseHeight = depth === 0 ? 50 : depth === 1 ? 44 : 38;
  const height = baseHeight + (lines - 1) * 18;
  return { width, height };
}

function MindmapNode({ id, data }: { id: string; data: NodeMeta }) {
  const {
    label,
    depth,
    branchIndex,
    side,
    childCount,
    hiddenCount,
    isCollapsed,
    isFocused,
    isDimmed,
    onToggleCollapse,
  } = data;

  const isRoot = depth === 0;
  const isLevel1 = depth === 1;
  const canCollapse = !isRoot && childCount > 0;
  const showLeftToggle = canCollapse && side === "left";
  const showRightToggle = canCollapse && side !== "left";

  return (
    <div
      className={cx(
        `flux-fc-theme-${branchIndex}`,
        "group relative flex items-center transition-all duration-200",
        isDimmed && "opacity-20",
        isRoot
          ? "max-w-[248px] justify-center rounded-2xl bg-accent-600 px-5 py-3 text-center text-body-semibold leading-snug text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring"
          : isLevel1
            ? "max-w-[232px] rounded-2xl border border-[var(--fc-border)] bg-[var(--fc-bg)] px-4 py-2.5 text-body-2-semibold leading-snug text-text-primary shadow-xs hover:shadow-sm"
            : cx(
                "max-w-[232px] rounded-xl border border-[var(--fc-border)] bg-background-primary-default px-3.5 py-2 text-caption-1-medium leading-snug text-text-primary shadow-2xs hover:shadow-xs",
                side === "left"
                  ? "border-e-[3px] border-e-[var(--fc-accent)]"
                  : "border-s-[3px] border-s-[var(--fc-accent)]",
              ),
        isFocused &&
          !isDimmed &&
          (isRoot
            ? "ring-2 ring-border-focus-ring ring-offset-2 ring-offset-background-primary-default"
            : "border-[var(--fc-accent)] shadow-md ring-2 ring-[var(--fc-accent)]/30"),
      )}
    >
      {/* Keep all four handle IDs mounted so layout switches never drop edges */}
      <Handle
        id="target-left"
        type="target"
        position={Position.Left}
        className="!pointer-events-none !opacity-0"
      />
      <Handle
        id="target-right"
        type="target"
        position={Position.Right}
        className="!pointer-events-none !opacity-0"
      />
      <Handle
        id="source-left"
        type="source"
        position={Position.Left}
        className="!pointer-events-none !opacity-0"
      />
      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        className="!pointer-events-none !opacity-0"
      />

      <span className="break-words">{label}</span>

      {showLeftToggle ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse(id);
          }}
          aria-label={
            isCollapsed
              ? `Expand ${hiddenCount} nested concepts`
              : "Collapse branch"
          }
          className={cx(
            "nodrag nopan absolute -start-3 top-1/2 flex h-5 min-w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--fc-border)] px-1 font-mono text-caption-2-semibold transition-all focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
            isCollapsed
              ? "bg-[var(--fc-accent-soft)] text-[var(--fc-accent)] opacity-100 shadow-xs"
              : "bg-background-primary-default text-text-secondary opacity-0 group-hover:opacity-100 hover:text-[var(--fc-accent)]",
          )}
        >
          {isCollapsed ? `+${hiddenCount}` : "−"}
        </button>
      ) : null}

      {showRightToggle ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse(id);
          }}
          aria-label={
            isCollapsed
              ? `Expand ${hiddenCount} nested concepts`
              : "Collapse branch"
          }
          className={cx(
            "nodrag nopan absolute -end-3 top-1/2 flex h-5 min-w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--fc-border)] px-1 font-mono text-caption-2-semibold transition-all focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
            isCollapsed
              ? "bg-[var(--fc-accent-soft)] text-[var(--fc-accent)] opacity-100 shadow-xs"
              : "bg-background-primary-default text-text-secondary opacity-0 group-hover:opacity-100 hover:text-[var(--fc-accent)]",
          )}
        >
          {isCollapsed ? `+${hiddenCount}` : "−"}
        </button>
      ) : null}
    </div>
  );
}

const nodeTypes = {
  mindmapNode: MindmapNode,
};

interface GraphIndex {
  nodeMap: Map<string, RawNode>;
  childrenMap: Map<string, string[]>;
  parentMap: Map<string, string>;
  roots: string[];
  depths: Map<string, number>;
  branchMap: Map<string, number>;
  descendantCounts: Map<string, number>;
  canBalance: boolean;
}

function buildGraphIndex(rawNodes: RawNode[], rawEdges: RawEdge[]): GraphIndex {
  const nodeMap = new Map<string, RawNode>(rawNodes.map((n) => [n.id, n]));
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string>();
  const hasIncoming = new Set<string>();

  for (const edge of rawEdges) {
    if (edge.source === edge.target) continue;
    if (!nodeMap.has(edge.source) || !nodeMap.has(edge.target)) continue;
    if (hasIncoming.has(edge.target)) continue; // keep tree structure acyclic for layout
    hasIncoming.add(edge.target);
    parentMap.set(edge.target, edge.source);
    const list = childrenMap.get(edge.source) ?? [];
    list.push(edge.target);
    childrenMap.set(edge.source, list);
  }

  const roots = rawNodes.filter((n) => !hasIncoming.has(n.id)).map((n) => n.id);
  if (roots.length === 0 && rawNodes.length > 0) {
    roots.push(rawNodes[0].id);
  }

  const depths = new Map<string, number>();
  const branchMap = new Map<string, number>();

  const queue: Array<{ id: string; depth: number; branch: number }> = [];
  roots.forEach((rootId, idx) => {
    depths.set(rootId, 0);
    branchMap.set(rootId, idx % BRANCH_COUNT);
    const children = childrenMap.get(rootId) ?? [];
    children.forEach((childId, childIdx) => {
      const branch = childIdx % BRANCH_COUNT;
      queue.push({ id: childId, depth: 1, branch });
    });
  });

  const visited = new Set<string>(roots);
  while (queue.length > 0) {
    const item = queue.shift()!;
    if (visited.has(item.id)) continue;
    visited.add(item.id);
    depths.set(item.id, item.depth);
    branchMap.set(item.id, item.branch);
    for (const next of childrenMap.get(item.id) ?? []) {
      if (!visited.has(next)) {
        queue.push({ id: next, depth: item.depth + 1, branch: item.branch });
      }
    }
  }

  for (const node of rawNodes) {
    if (!depths.has(node.id)) depths.set(node.id, 0);
    if (!branchMap.has(node.id)) branchMap.set(node.id, 0);
  }

  const descendantCounts = new Map<string, number>();
  function countDescendants(id: string, seen: Set<string>): number {
    if (seen.has(id)) return 0;
    seen.add(id);
    let total = 0;
    for (const childId of childrenMap.get(id) ?? []) {
      total += 1 + countDescendants(childId, seen);
    }
    descendantCounts.set(id, total);
    return total;
  }
  for (const node of rawNodes) {
    if (!descendantCounts.has(node.id)) {
      countDescendants(node.id, new Set());
    }
  }

  const primaryRootChildren =
    roots.length === 1 ? (childrenMap.get(roots[0]) ?? []).length : 0;

  return {
    nodeMap,
    childrenMap,
    parentMap,
    roots,
    depths,
    branchMap,
    descendantCounts,
    canBalance: roots.length === 1 && primaryRootChildren >= 2,
  };
}

function collectSubtreeIds(
  rootId: string,
  childrenMap: Map<string, string[]>,
  collapsedIds: ReadonlySet<string>,
  target: Set<string>,
) {
  const stack = [rootId];
  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (target.has(curr)) continue;
    target.add(curr);
    if (curr !== rootId && collapsedIds.has(curr)) continue;
    for (const childId of childrenMap.get(curr) ?? []) {
      stack.push(childId);
    }
  }
}

function runDagre(
  ids: Iterable<string>,
  edges: Array<{ source: string; target: string }>,
  rankdir: "LR" | "RL",
  depths: Map<string, number>,
  nodeMap: Map<string, RawNode>,
) {
  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir,
    ranksep: 88,
    nodesep: 28,
  });
  g.setDefaultEdgeLabel(() => ({}));

  const sizes = new Map<string, { width: number; height: number }>();
  for (const id of ids) {
    const node = nodeMap.get(id);
    if (!node) continue;
    const size = estimateNodeSize(node.label, depths.get(id) ?? 0);
    sizes.set(id, size);
    g.setNode(id, size);
  }

  for (const edge of edges) {
    if (sizes.has(edge.source) && sizes.has(edge.target)) {
      g.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(g);

  const positions = new Map<string, { x: number; y: number }>();
  for (const [id, size] of sizes) {
    const pos = g.node(id);
    if (pos) {
      positions.set(id, { x: pos.x - size.width / 2, y: pos.y - size.height / 2 });
    }
  }
  return positions;
}

function getLayoutedGraph(
  index: GraphIndex,
  rawEdges: RawEdge[],
  layoutMode: LayoutMode,
  collapsedIds: ReadonlySet<string>,
  focusedId: string | null,
  onToggleCollapse: (id: string) => void,
): { nodes: Node[]; edges: Edge[] } {
  const { nodeMap, childrenMap, parentMap, roots, depths, branchMap, descendantCounts } = index;

  const useBalanced = layoutMode === "balanced" && index.canBalance;
  const visibleIds = new Set<string>();
  const sideMap = new Map<string, BranchSide>();
  const positions = new Map<string, { x: number; y: number }>();

  if (useBalanced && roots.length === 1) {
    const rootId = roots[0];
    sideMap.set(rootId, "root");
    visibleIds.add(rootId);

    const topChildren = childrenMap.get(rootId) ?? [];
    const rightCount = Math.ceil(topChildren.length / 2);
    const rightChildren = topChildren.slice(0, rightCount);
    const leftChildren = topChildren.slice(rightCount);

    const rightIds = new Set<string>([rootId]);
    for (const childId of rightChildren) {
      const sub = new Set<string>();
      collectSubtreeIds(childId, childrenMap, collapsedIds, sub);
      for (const id of sub) {
        rightIds.add(id);
        visibleIds.add(id);
        sideMap.set(id, "right");
      }
    }

    const leftIds = new Set<string>([rootId]);
    for (const childId of leftChildren) {
      const sub = new Set<string>();
      collectSubtreeIds(childId, childrenMap, collapsedIds, sub);
      for (const id of sub) {
        leftIds.add(id);
        visibleIds.add(id);
        sideMap.set(id, "left");
      }
    }

    const rightPos = runDagre(
      rightIds,
      rawEdges.filter((e) => rightIds.has(e.source) && rightIds.has(e.target)),
      "LR",
      depths,
      nodeMap,
    );
    const leftPos = runDagre(
      leftIds,
      rawEdges.filter((e) => leftIds.has(e.source) && leftIds.has(e.target)),
      "RL",
      depths,
      nodeMap,
    );

    const rootSize = estimateNodeSize(nodeMap.get(rootId)?.label ?? "", 0);
    const rootCenterX = -rootSize.width / 2;
    const rootCenterY = -rootSize.height / 2;
    positions.set(rootId, { x: rootCenterX, y: rootCenterY });

    const rRoot = rightPos.get(rootId) ?? { x: 0, y: 0 };
    const dxRight = rootCenterX - rRoot.x;
    const dyRight = rootCenterY - rRoot.y;
    for (const id of rightIds) {
      if (id === rootId) continue;
      const p = rightPos.get(id);
      if (p) positions.set(id, { x: p.x + dxRight, y: p.y + dyRight });
    }

    const lRoot = leftPos.get(rootId) ?? { x: 0, y: 0 };
    const dxLeft = rootCenterX - lRoot.x;
    const dyLeft = rootCenterY - lRoot.y;
    for (const id of leftIds) {
      if (id === rootId) continue;
      const p = leftPos.get(id);
      if (p) positions.set(id, { x: p.x + dxLeft, y: p.y + dyLeft });
    }
  } else {
    for (const rootId of roots) {
      const sub = new Set<string>();
      collectSubtreeIds(rootId, childrenMap, collapsedIds, sub);
      for (const id of sub) {
        visibleIds.add(id);
        sideMap.set(id, id === rootId ? "root" : "right");
      }
    }

    const treePos = runDagre(
      visibleIds,
      rawEdges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target)),
      "LR",
      depths,
      nodeMap,
    );
    for (const [id, p] of treePos) positions.set(id, p);
  }

  // Highlight ancestor path back to root AND visible descendants of focused node.
  const activeSet = new Set<string>();
  const ancestorEdges = new Set<string>();
  if (focusedId && visibleIds.has(focusedId)) {
    activeSet.add(focusedId);

    // Ancestors
    let curr: string | undefined = focusedId;
    const seen = new Set<string>();
    while (curr && !seen.has(curr)) {
      seen.add(curr);
      const parent = parentMap.get(curr);
      if (parent && visibleIds.has(parent)) {
        activeSet.add(parent);
        ancestorEdges.add(`${parent}->${curr}`);
      }
      curr = parent;
    }

    // Visible descendants
    const queue = [focusedId];
    const descSeen = new Set<string>([focusedId]);
    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      if (nodeId !== focusedId && collapsedIds.has(nodeId)) continue;
      for (const childId of childrenMap.get(nodeId) ?? []) {
        if (visibleIds.has(childId) && !descSeen.has(childId)) {
          descSeen.add(childId);
          activeSet.add(childId);
          queue.push(childId);
        }
      }
    }
  }

  const hasFocus = activeSet.size > 0;

  const nodes: Node[] = [];
  for (const id of visibleIds) {
    const raw = nodeMap.get(id);
    if (!raw) continue;
    const pos = positions.get(id) ?? { x: 0, y: 0 };
    const depth = depths.get(id) ?? 0;
    const branchIndex = branchMap.get(id) ?? 0;
    const side = sideMap.get(id) ?? "right";
    const childCount = (childrenMap.get(id) ?? []).length;

    nodes.push({
      id,
      type: "mindmapNode",
      position: pos,
      data: {
        label: raw.label,
        depth,
        branchIndex,
        side,
        childCount,
        hiddenCount: descendantCounts.get(id) ?? 0,
        isCollapsed: collapsedIds.has(id),
        isFocused: focusedId === id,
        isDimmed: hasFocus && !activeSet.has(id),
        onToggleCollapse,
      } satisfies NodeMeta,
    });
  }

  const edges: Edge[] = [];
  rawEdges.forEach((edge, i) => {
    if (!visibleIds.has(edge.source) || !visibleIds.has(edge.target)) return;
    if (edge.source === edge.target) return;

    const targetSide = sideMap.get(edge.target) ?? "right";
    const branchIndex = branchMap.get(edge.target) ?? branchMap.get(edge.source) ?? 0;
    const targetDepth = depths.get(edge.target) ?? 1;
    const strokeWidth = targetDepth <= 1 ? 2.5 : targetDepth === 2 ? 2 : 1.5;

    const edgeKey = `${edge.source}->${edge.target}`;
    const inActive = activeSet.has(edge.source) && activeSet.has(edge.target);
    const isAncestorPath = ancestorEdges.has(edgeKey);

    edges.push({
      id: edge.id || `e-${edge.source}-${edge.target}-${i}`,
      source: edge.source,
      target: edge.target,
      sourceHandle: targetSide === "left" ? "source-left" : "source-right",
      targetHandle: targetSide === "left" ? "target-right" : "target-left",
      type: "default",
      animated: isAncestorPath,
      style: {
        stroke: `var(--flux-branch-${branchIndex})`,
        strokeWidth: isAncestorPath ? strokeWidth + 0.5 : strokeWidth,
        opacity: hasFocus ? (inActive ? 0.95 : 0.1) : 0.72,
        transition: "opacity 200ms ease, stroke-width 200ms ease",
      },
    });
  });

  return { nodes, edges };
}

function getBreadcrumbPath(nodeId: string, index: GraphIndex): string[] {
  const path: string[] = [];
  const seen = new Set<string>();
  let curr: string | undefined = nodeId;
  while (curr && !seen.has(curr)) {
    seen.add(curr);
    const label = index.nodeMap.get(curr)?.label;
    if (label) path.unshift(label);
    curr = index.parentMap.get(curr);
  }
  return path;
}

function MindmapCanvas({ nodes: rawNodes, edges: rawEdges, className }: MindmapFlowProps) {
  const backgroundId = React.useId();
  const { fitView } = useReactFlow();

  const index = React.useMemo(
    () => buildGraphIndex(rawNodes, rawEdges),
    [rawNodes, rawEdges],
  );

  const defaultMode: LayoutMode =
    index.roots.length === 1 &&
    (index.childrenMap.get(index.roots[0]) ?? []).length >= 3
      ? "balanced"
      : "tree";

  const [layoutMode, setLayoutMode] = React.useState<LayoutMode>(defaultMode);
  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(() => new Set());
  const [focusedId, setFocusedId] = React.useState<string | null>(null);

  const toggleCollapse = React.useCallback(
    (id: string) => {
      setCollapsedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          void fitView({ padding: 0.2, duration: 280 });
        });
      });
    },
    [fitView],
  );

  const collapsibleIds = React.useMemo(() => {
    const ids: string[] = [];
    for (const [id, depth] of index.depths) {
      if (depth >= 1 && (index.childrenMap.get(id) ?? []).length > 0) {
        ids.push(id);
      }
    }
    return ids;
  }, [index]);

  const allCollapsed =
    collapsibleIds.length > 0 && collapsibleIds.every((id) => collapsedIds.has(id));

  const layout = React.useMemo(
    () =>
      getLayoutedGraph(
        index,
        rawEdges,
        layoutMode,
        collapsedIds,
        focusedId,
        toggleCollapse,
      ),
    [index, rawEdges, layoutMode, collapsedIds, focusedId, toggleCollapse],
  );

  const switchLayout = React.useCallback(
    (next: LayoutMode) => {
      setLayoutMode(next);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          void fitView({ padding: 0.2, duration: 280 });
        });
      });
    },
    [fitView],
  );

  const toggleCollapseAll = React.useCallback(() => {
    setCollapsedIds(allCollapsed ? new Set() : new Set(collapsibleIds));
    setFocusedId(null);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        void fitView({ padding: 0.2, duration: 280 });
      });
    });
  }, [allCollapsed, collapsibleIds, fitView]);

  const focusedNode = focusedId ? index.nodeMap.get(focusedId) : null;
  const focusedBreadcrumbs = focusedId ? getBreadcrumbPath(focusedId, index) : [];
  const focusedChildrenCount = focusedId
    ? (index.childrenMap.get(focusedId) ?? []).length
    : 0;
  const focusedBranch = focusedId ? (index.branchMap.get(focusedId) ?? 0) : 0;

  return (
    <div
      className={cx(
        "relative h-[380px] w-full overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card sm:h-[460px] md:h-[540px]",
        className,
      )}
    >
      <ReactFlow
        nodes={layout.nodes}
        edges={layout.edges}
        nodeTypes={nodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        onNodeClick={(_, node) => {
          setFocusedId((prev) => (prev === node.id ? null : node.id));
        }}
        onPaneClick={() => setFocusedId(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          id={backgroundId}
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1}
          color="var(--color-foreground-icon-tertiary)"
          className="opacity-25"
        />

        {/* Floating top-right toolbar */}
        <Panel position="top-right" className="m-3">
          <div className="flex items-center gap-1 rounded-full border border-border-button-default bg-background-primary-default/90 p-1 shadow-sm backdrop-blur-md">
            {index.canBalance ? (
              <>
                <button
                  type="button"
                  aria-pressed={layoutMode === "balanced"}
                  onClick={() => switchLayout("balanced")}
                  className={cx(
                    "cursor-pointer rounded-full px-2.5 py-1 text-caption-2-semibold transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                    layoutMode === "balanced"
                      ? "bg-accent-600 text-text-white shadow-2xs"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  Balanced
                </button>
                <button
                  type="button"
                  aria-pressed={layoutMode === "tree"}
                  onClick={() => switchLayout("tree")}
                  className={cx(
                    "cursor-pointer rounded-full px-2.5 py-1 text-caption-2-semibold transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                    layoutMode === "tree"
                      ? "bg-accent-600 text-text-white shadow-2xs"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  Tree
                </button>
                <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-separator-border" />
              </>
            ) : null}

            {collapsibleIds.length > 0 ? (
              <button
                type="button"
                onClick={toggleCollapseAll}
                className="cursor-pointer rounded-full px-2.5 py-1 text-caption-2-semibold text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
              >
                {allCollapsed ? "Expand" : "Collapse"}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => void fitView({ padding: 0.2, duration: 280 })}
              className="cursor-pointer rounded-full px-2.5 py-1 text-caption-2-semibold text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              Fit
            </button>
          </div>
        </Panel>

        {/* Bottom-left focused concept breadcrumb inspector */}
        {focusedNode ? (
          <Panel position="bottom-left" className="m-3 max-w-[calc(100%-76px)] sm:max-w-sm">
            <div
              className={cx(
                `flux-fc-theme-${focusedBranch}`,
                "flex items-start gap-3 rounded-2xl border border-[var(--fc-border)] bg-background-primary-default/95 px-3.5 py-2.5 shadow-md backdrop-blur-md",
              )}
            >
              <span
                aria-hidden="true"
                className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[var(--fc-accent)]"
              />
              <div className="min-w-0 flex-1">
                {focusedBreadcrumbs.length > 1 ? (
                  <p className="truncate text-caption-2-medium text-text-tertiary">
                    {focusedBreadcrumbs.slice(0, -1).join(" › ")}
                  </p>
                ) : null}
                <p className="text-body-2-semibold leading-snug text-text-primary">
                  {focusedNode.label}
                </p>
                {focusedChildrenCount > 0 ? (
                  <p className="mt-0.5 text-caption-2-regular text-text-secondary">
                    {focusedChildrenCount}{" "}
                    {focusedChildrenCount === 1 ? "sub-concept" : "sub-concepts"}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Clear selection"
                onClick={() => setFocusedId(null)}
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-tertiary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
              >
                <Cancel01Icon className="size-3.5" aria-hidden />
              </button>
            </div>
          </Panel>
        ) : null}

        <Controls
          showInteractive={false}
          className="flux-map-controls overflow-hidden rounded-xl border border-border-button-default shadow-sm"
        />
      </ReactFlow>
    </div>
  );
}

export function MindmapFlow(props: MindmapFlowProps) {
  return (
    <ReactFlowProvider>
      <MindmapCanvas {...props} />
    </ReactFlowProvider>
  );
}

"use client";

import * as React from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "@dagrejs/dagre";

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

export interface MindmapFlowProps {
  nodes: RawNode[];
  edges: RawEdge[];
  className?: string;
}

function MindmapNode({
  data,
  selected,
}: {
  data: {
    label: string;
    depth: number;
    childCount?: number;
    isDimmed: boolean;
  };
  selected?: boolean;
}) {
  const { depth, isDimmed } = data;
  const isRoot = depth === 0;
  const isLevel1 = depth === 1;

  return (
    <div
      className={cx(
        "group relative flex items-center justify-between gap-2.5 shadow-xs transition-all duration-200",
        isDimmed && "opacity-30",
        selected &&
          !isDimmed &&
          "ring-2 ring-border-focus-ring ring-offset-2 ring-offset-background-primary-default",
        isRoot
          ? "rounded-2xl bg-text-primary px-4 py-2 text-body-2-semibold text-background-full shadow-sm"
          : isLevel1
            ? "rounded-xl border border-border-button-default border-s-2 border-s-chart-1-active bg-background-primary-default px-3.5 py-2 text-caption-1-semibold text-text-primary hover:border-border-button-hover"
            : "rounded-lg border border-border-button-default bg-background-primary-default px-3 py-1.5 text-caption-1-medium text-text-secondary hover:border-border-button-hover",
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!size-2 !border-2 !border-background-primary-default !bg-chart-1-active opacity-0 transition-opacity group-hover:opacity-100"
      />
      <span className="max-w-[220px] truncate leading-snug">{data.label}</span>
      {data.childCount && data.childCount > 0 ? (
        <span
          className={cx(
            "flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-caption-1-semibold",
            isRoot
              ? "bg-background-full/20 text-background-full"
              : "bg-background-secondary-default text-text-tertiary",
          )}
        >
          {data.childCount}
        </span>
      ) : null}
      <Handle
        type="source"
        position={Position.Right}
        className="!size-2 !border-2 !border-background-primary-default !bg-chart-1-active opacity-0 transition-opacity group-hover:opacity-100"
      />
    </div>
  );
}

const nodeTypes = {
  mindmapNode: MindmapNode,
};

function getLayoutedElements(rawNodes: RawNode[], rawEdges: RawEdge[]) {
  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: "LR",
    ranksep: 110,
    nodesep: 35,
  });
  g.setDefaultEdgeLabel(() => ({}));

  const targetNodeIds = new Set(rawEdges.map((e) => e.target));
  const rootNodeIds = new Set(
    rawNodes.filter((n) => !targetNodeIds.has(n.id)).map((n) => n.id),
  );
  if (rootNodeIds.size === 0 && rawNodes.length > 0) {
    rootNodeIds.add(rawNodes[0].id);
  }

  const depths = new Map<string, number>();
  const adj = new Map<string, string[]>();
  rawEdges.forEach((e) => {
    if (!adj.has(e.source)) adj.set(e.source, []);
    adj.get(e.source)!.push(e.target);
  });

  const queue = Array.from(rootNodeIds).map((id) => ({ id, d: 0 }));
  const visited = new Set<string>();
  while (queue.length > 0) {
    const { id, d } = queue.shift()!;
    if (!visited.has(id)) {
      visited.add(id);
      depths.set(id, d);
      for (const next of adj.get(id) || []) {
        queue.push({ id: next, d: d + 1 });
      }
    }
  }

  rawNodes.forEach((n) => {
    if (!depths.has(n.id)) depths.set(n.id, 0);
  });

  const childCounts = new Map<string, number>();
  for (const edge of rawEdges) {
    childCounts.set(edge.source, (childCounts.get(edge.source) || 0) + 1);
  }

  rawNodes.forEach((node) => {
    const depth = depths.get(node.id) || 0;
    const width = Math.max(140, Math.min(node.label.length * 8 + 48, 240));
    const height = depth === 0 ? 46 : depth === 1 ? 40 : 34;
    g.setNode(node.id, { width, height });
  });

  rawEdges.forEach((edge) => {
    if (edge.source !== edge.target) {
      g.setEdge(edge.source, edge.target);
    }
  });

  dagre.layout(g);

  const nodes: Node[] = rawNodes.map((node) => {
    const depth = depths.get(node.id) || 0;
    const nodeWithPos = g.node(node.id) || { x: 0, y: 0 };
    const width = Math.max(140, Math.min(node.label.length * 8 + 48, 240));
    const height = depth === 0 ? 46 : depth === 1 ? 40 : 34;

    return {
      id: node.id,
      type: "mindmapNode",
      data: {
        label: node.label,
        depth,
        childCount: childCounts.get(node.id) || 0,
        isDimmed: false,
      },
      targetPosition: Position.Left,
      sourcePosition: Position.Right,
      position: {
        x: nodeWithPos.x - width / 2,
        y: nodeWithPos.y - height / 2,
      },
    };
  });

  const edges: Edge[] = rawEdges.map((edge, i) => {
    const sourceDepth = depths.get(edge.source) || 0;
    const isRootEdge = sourceDepth === 0;

    return {
      id: edge.id || `e-${edge.source}-${edge.target}-${i}`,
      source: edge.source,
      target: edge.target,
      type: "default",
      animated: false,
      style: {
        stroke: isRootEdge
          ? "var(--color-chart-1-active)"
          : "var(--color-border-button-hover)",
        strokeWidth: isRootEdge ? 2 : 1.5,
        opacity: isRootEdge ? 0.6 : 0.75,
      },
      markerEnd: isRootEdge
        ? {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: "var(--color-chart-1-active)",
          }
        : undefined,
    };
  });

  return { nodes, edges };
}

export function MindmapFlow({
  nodes: rawNodes,
  edges: rawEdges,
  className,
}: MindmapFlowProps) {
  const backgroundId = React.useId();
  const layout = React.useMemo(
    () => getLayoutedElements(rawNodes, rawEdges),
    [rawNodes, rawEdges],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(layout.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layout.edges);

  const isFirstRender = React.useRef(true);
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setNodes(layout.nodes);
    setEdges(layout.edges);
  }, [layout, setNodes, setEdges]);

  const resetDimming = React.useCallback(() => {
    setNodes((nds) =>
      nds.map((n) => ({ ...n, data: { ...n.data, isDimmed: false } })),
    );
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        style: { ...e.style, opacity: e.markerEnd ? 0.6 : 0.75 },
      })),
    );
  }, [setNodes, setEdges]);

  const handleNodeClick = React.useCallback(
    (_: React.MouseEvent, node: Node) => {
      const descendants = new Set<string>([node.id]);
      const queue = [node.id];

      while (queue.length > 0) {
        const curr = queue.shift()!;
        const children = edges
          .filter((e) => e.source === curr)
          .map((e) => e.target);
        children.forEach((childId) => {
          if (!descendants.has(childId)) {
            descendants.add(childId);
            queue.push(childId);
          }
        });
      }

      if (descendants.size === 1) {
        resetDimming();
        return;
      }

      setNodes((nds) =>
        nds.map((n) => ({
          ...n,
          data: { ...n.data, isDimmed: !descendants.has(n.id) },
        })),
      );
      setEdges((eds) =>
        eds.map((e) => {
          const inTree = descendants.has(e.source) && descendants.has(e.target);
          const defaultOpacity = e.markerEnd ? 0.6 : 0.75;
          return {
            ...e,
            style: { ...e.style, opacity: inTree ? defaultOpacity : 0.12 },
          };
        }),
      );
    },
    [edges, setNodes, setEdges, resetDimming],
  );

  return (
    <div
      className={cx(
        "relative h-[340px] w-full overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-2xs sm:h-[440px] md:h-[500px]",
        className,
      )}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={resetDimming}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          id={backgroundId}
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--color-foreground-icon-tertiary)"
          className="opacity-30"
        />
        <Controls
          showInteractive={false}
          className="flux-map-controls overflow-hidden rounded-lg border border-border-button-default shadow-sm"
        />
      </ReactFlow>
    </div>
  );
}

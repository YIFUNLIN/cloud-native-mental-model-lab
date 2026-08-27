'use client';

import type { ArchitectureEdge, ArchitectureNode as NodeDefinition } from '../../types/lesson';
import { ArchitectureNode } from './ArchitectureNode';

function TreeNode({ node, nodes, edges, selectedId, onSelect }: { node: NodeDefinition; nodes: NodeDefinition[]; edges: ArchitectureEdge[]; selectedId: string | null; onSelect: (node: NodeDefinition) => void }) {
  const children = nodes.filter((candidate) => candidate.parentId === node.id);
  return (
    <div className="architecture-tree-node">
      <ArchitectureNode node={node} selected={selectedId === node.id} onSelect={onSelect} />
      {children.length > 0 && <div className="architecture-children">
        <span className="tree-edge-label">{edges.find((edge) => edge.source === node.id)?.label ?? 'contains'}</span>
        <div className="architecture-child-row">{children.map((child) => <TreeNode key={child.id} node={child} nodes={nodes} edges={edges} selectedId={selectedId} onSelect={onSelect} />)}</div>
      </div>}
    </div>
  );
}

export function ArchitectureGraph({ nodes, edges, selectedId, onSelect }: { nodes: NodeDefinition[]; edges: ArchitectureEdge[]; selectedId: string | null; onSelect: (node: NodeDefinition) => void }) {
  const roots = nodes.filter((node) => !node.parentId);
  const hasTree = nodes.some((node) => node.parentId);
  return (
    <div className="architecture-graph">
      <div className={`architecture-root-row ${hasTree ? 'tree-layout' : 'flat-layout'}`}>{roots.map((node) => <TreeNode key={node.id} node={node} nodes={nodes} edges={edges} selectedId={selectedId} onSelect={onSelect} />)}</div>
      {!hasTree && <div className="relationship-strip">{edges.map((edge) => {
        const source = nodes.find((node) => node.id === edge.source)?.type;
        const target = nodes.find((node) => node.id === edge.target)?.type;
        return <span key={`${edge.source}-${edge.target}`}><b>{source}</b><i>{edge.label} →</i><b>{target}</b></span>;
      })}</div>}
    </div>
  );
}

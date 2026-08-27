import type { ArchitectureNode as NodeDefinition } from '../../types/lesson';

export function ArchitectureNode({ node, selected, onSelect }: { node: NodeDefinition; selected: boolean; onSelect: (node: NodeDefinition) => void }) {
  return (
    <button className={`architecture-node architecture-node-${node.type.toLowerCase().replaceAll(' ', '-')} ${selected ? 'is-selected' : ''}`} type="button" onClick={() => onSelect(node)} aria-pressed={selected} aria-label={`${node.type} ${node.label}`}>
      <span className="architecture-node-icon" aria-hidden="true"><i /><i /><i /></span>
      <span className="architecture-node-copy"><span>{node.type}</span><strong>{node.label}</strong>{node.meta && <small>{node.meta}</small>}</span>
      <span className="inspect-mark" aria-hidden="true">+</span>
    </button>
  );
}

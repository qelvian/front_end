import atlas from '../data/atlas.json';

export type EntityType = 'organization' | 'department' | 'person' | 'product' | 'document';
export type RelationshipTypeId = 'owns' | 'reports' | 'supplies' | 'documents';

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  category: string;
  tags: string[];
  x: number;
  y: number;
}

export interface Relationship {
  id: string;
  from: string;
  to: string;
  type: RelationshipTypeId;
}

export interface RelationshipType {
  id: RelationshipTypeId;
  label: string;
  colour: string;
}

export interface Graph {
  entities: Entity[];
  relationships: Relationship[];
  types: RelationshipType[];
}

export const sampleGraph: Graph = {
  entities: atlas.entities as Entity[],
  relationships: atlas.relationships as Relationship[],
  types: atlas.relationshipTypes as RelationshipType[],
};

export const sampleOrganization = atlas.organization;

export const entityTypeLabels: Record<EntityType, string> = {
  organization: 'Organization',
  department: 'Department',
  person: 'Person',
  product: 'Product',
  document: 'Document',
};

export function entityById(graph: Graph, id: string): Entity | undefined {
  return graph.entities.find((e) => e.id === id);
}

export function typeLabel(graph: Graph, id: RelationshipTypeId): string {
  return graph.types.find((t) => t.id === id)?.label ?? id;
}

/** Relationships touching an entity, limited to the active types. */
export function relationshipsOf(graph: Graph, id: string, active?: Set<RelationshipTypeId>): Relationship[] {
  return graph.relationships.filter(
    (r) => (r.from === id || r.to === id) && (!active || active.has(r.type)),
  );
}

export function neighbourIds(graph: Graph, id: string, active?: Set<RelationshipTypeId>): string[] {
  return relationshipsOf(graph, id, active).map((r) => (r.from === id ? r.to : r.from));
}

export function describe(graph: Graph, r: Relationship): string {
  const from = entityById(graph, r.from)?.name ?? r.from;
  const to = entityById(graph, r.to)?.name ?? r.to;
  return `${from} ${typeLabel(graph, r.type)} ${to}`;
}

/** Matches name, category or any tag, case-insensitive. An empty query matches nothing. */
export function searchEntities(graph: Graph, query: string): Entity[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return graph.entities.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      e.tags.some((t) => t.toLowerCase().includes(q)),
  );
}

export interface PathResult {
  /** Entity ids from start to end, inclusive */
  nodes: string[];
  /** Relationships walked, in order */
  hops: Relationship[];
}

/**
 * Shortest path by number of hops (breadth-first search). Relationships are walked
 * in either direction. Returns null when the two entities are not connected.
 */
export function shortestPath(
  graph: Graph,
  start: string,
  end: string,
  active?: Set<RelationshipTypeId>,
): PathResult | null {
  if (start === end) return { nodes: [start], hops: [] };
  const cameFrom = new Map<string, Relationship>();
  const seen = new Set([start]);
  const queue = [start];

  while (queue.length) {
    const current = queue.shift()!;
    for (const r of relationshipsOf(graph, current, active)) {
      const next = r.from === current ? r.to : r.from;
      if (seen.has(next)) continue;
      seen.add(next);
      cameFrom.set(next, r);
      if (next === end) return walkBack(cameFrom, start, end);
      queue.push(next);
    }
  }
  return null;
}

function walkBack(cameFrom: Map<string, Relationship>, start: string, end: string): PathResult {
  const nodes = [end];
  const hops: Relationship[] = [];
  let at = end;
  while (at !== start) {
    const r = cameFrom.get(at)!;
    hops.unshift(r);
    at = r.from === at ? r.to : r.from;
    nodes.unshift(at);
  }
  return { nodes, hops };
}

/** Splits a long name over two lines for labels inside the drawing. */
export function labelLines(name: string, max = 13): string[] {
  if (name.length <= max) return [name];
  const words = name.split(' ');
  let first = '';
  while (words.length && (first + ' ' + words[0]).trim().length <= max) {
    first = (first + ' ' + words.shift()).trim();
  }
  if (!first) first = words.shift() ?? '';
  return words.length ? [first, words.join(' ')] : [first];
}

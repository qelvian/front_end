import { describe, expect, it } from 'vitest';
import { labelLines, sampleGraph, searchEntities, shortestPath, type RelationshipTypeId } from '../../src/lib/graph';
import { neighbourInDirection } from '../../src/lib/atlasGeometry';

const names = (ids: string[]) => ids.map((id) => sampleGraph.entities.find((e) => e.id === id)!.name);

describe('shortestPath', () => {
  it('finds a known one-hop path', () => {
    const path = shortestPath(sampleGraph, 'p1', 'd1')!;
    expect(path.nodes).toEqual(['p1', 'd1']);
    expect(path.hops.map((h) => h.id)).toEqual(['r11']);
  });

  it('finds the shortest route, not just any route', () => {
    // Nadia K. reports to Procurement, which supplies the Field Sensor Kit.
    expect(names(shortestPath(sampleGraph, 'p1', 'pr1')!.nodes)).toEqual(['Nadia K.', 'Procurement', 'Field Sensor Kit']);
    expect(shortestPath(sampleGraph, 'p4', 'p5')!.hops).toHaveLength(4);
  });

  it('walks relationships in either direction', () => {
    const path = shortestPath(sampleGraph, 'd1', 'p1')!;
    expect(path.nodes).toEqual(['d1', 'p1']);
  });

  it('returns null when there is no connection', () => {
    expect(shortestPath(sampleGraph, 'doc5', 'o1')).toBeNull();
    const onlyDocuments = new Set<RelationshipTypeId>(['documents']);
    expect(shortestPath(sampleGraph, 'p1', 'pr1', onlyDocuments)).toBeNull();
  });

  it('treats the same entity as a zero-hop path', () => {
    expect(shortestPath(sampleGraph, 'd2', 'd2')).toEqual({ nodes: ['d2'], hops: [] });
  });

  it('respects relationship type filters', () => {
    const noSupplies = new Set<RelationshipTypeId>(['owns', 'reports', 'documents']);
    expect(names(shortestPath(sampleGraph, 'p1', 'pr1', noSupplies)!.nodes)).toEqual([
      'Nadia K.',
      'Procurement',
      'Supplier Contract 2025',
      'Field Sensor Kit',
    ]);
  });
});

describe('helpers', () => {
  it('search ignores case and empty queries', () => {
    expect(searchEntities(sampleGraph, '  ')).toEqual([]);
    expect(searchEntities(sampleGraph, 'BILLING').map((e) => e.id)).toEqual(['d4', 'pr3']);
  });

  it('splits long labels over two lines', () => {
    expect(labelLines('Legal')).toEqual(['Legal']);
    expect(labelLines('Data Retention Policy')).toEqual(['Data', 'Retention Policy']);
  });

  it('picks the neighbour in the arrow direction', () => {
    const at = { id: 'a', name: '', type: 'person' as const, category: '', tags: [], x: 0, y: 0 };
    const up = { ...at, id: 'up', y: -100 };
    const right = { ...at, id: 'right', x: 100 };
    expect(neighbourInDirection(at, [up, right], 'ArrowUp')?.id).toBe('up');
    expect(neighbourInDirection(at, [up, right], 'ArrowRight')?.id).toBe('right');
    expect(neighbourInDirection(at, [up, right], 'ArrowLeft')).toBeUndefined();
  });
});

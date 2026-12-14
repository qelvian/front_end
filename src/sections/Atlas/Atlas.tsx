import { useId, useMemo, useRef, useState } from 'react';
import {
  describe,
  entityById,
  entityTypeLabels,
  labelLines,
  neighbourIds,
  relationshipsOf,
  sampleGraph,
  searchEntities,
  type Entity,
  type Graph,
  type RelationshipTypeId,
} from '../../lib/graph';
import { ATLAS_SIZE, isArrowKey, neighbourInDirection, ribbonPath } from '../../lib/atlasGeometry';
import { EntityIcon, EntityShape } from '../../components/Shapes/EntityShape';
import { plural } from '../../lib/text';
import './Atlas.css';

const entityOrder = ['organization', 'department', 'person', 'product', 'document'] as const;

interface AtlasProps {
  graph?: Graph;
}

export default function Atlas({ graph = sampleGraph }: AtlasProps) {
  const allTypes = useMemo(() => graph.types.map((t) => t.id), [graph]);
  const [activeTypes, setActiveTypes] = useState<Set<RelationshipTypeId>>(() => new Set(allTypes));
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const nodeRefs = useRef(new Map<string, SVGGElement>());
  const uid = `atlas${useId()}`;

  const matches = useMemo(() => new Set(searchEntities(graph, query).map((e) => e.id)), [graph, query]);
  const searching = query.trim() !== '';
  const focusId = hovered ?? pinned;

  // What stays bright: the focused shape and its neighbours, or the search matches.
  const lit = useMemo(() => {
    if (focusId) return new Set([focusId, ...neighbourIds(graph, focusId, activeTypes)]);
    if (searching) return matches;
    return null;
  }, [graph, focusId, activeTypes, searching, matches]);

  const pinnedEntity = pinned ? entityById(graph, pinned) : undefined;
  const hoveredEntity = hovered ? entityById(graph, hovered) : undefined;

  function pin(id: string | null, moveFocus = false) {
    setPinned(id);
    if (!id) {
      setAnnouncement('Selection cleared.');
      return;
    }
    const entity = entityById(graph, id)!;
    const count = relationshipsOf(graph, id, activeTypes).length;
    setAnnouncement(
      `Pinned ${entity.name}, ${entityTypeLabels[entity.type].toLowerCase()}. ${plural(count, 'relationship')} listed.`,
    );
    if (moveFocus) nodeRefs.current.get(id)?.focus();
  }

  function toggleType(id: RelationshipTypeId) {
    const next = new Set(activeTypes);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setActiveTypes(next);
    const names = graph.types.filter((t) => next.has(t.id)).map((t) => t.label);
    setAnnouncement(names.length ? `Showing ${names.join(', ')} relationships.` : 'All relationship types are hidden.');
  }

  function onSearch(value: string) {
    setQuery(value);
    const found = searchEntities(graph, value);
    if (!value.trim()) setAnnouncement('Search cleared.');
    else setAnnouncement(found.length ? `${plural(found.length, 'entity', 'entities')} match.` : 'No entities match.');
  }

  function reset() {
    setActiveTypes(new Set(allTypes));
    setQuery('');
    setHovered(null);
    setPinned(null);
    setAnnouncement('View reset. All relationships shown.');
  }

  function onNodeKey(event: React.KeyboardEvent, entity: Entity) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pin(pinned === entity.id ? null : entity.id);
    } else if (event.key === 'Escape') {
      if (pinned) pin(null);
    } else if (isArrowKey(event.key)) {
      event.preventDefault();
      const neighbours = neighbourIds(graph, entity.id, activeTypes).map((id) => entityById(graph, id)!);
      const next = neighbourInDirection(entity, neighbours, event.key);
      if (next) nodeRefs.current.get(next.id)?.focus();
    }
  }

  const visibleRelationships = graph.relationships.filter((r) => activeTypes.has(r.type));
  const listRows = buildRows(graph, activeTypes, searching ? matches : null);

  return (
    <div className="atlas" onKeyDown={(event) => event.key === 'Escape' && pinned && pin(null)}>
      <div className="atlas__controls needs-js">
        <div className="atlas__filters" role="group" aria-label="Relationship types shown">
          {graph.types.map((type) => (
            <button
              key={type.id}
              type="button"
              className="atlas__filter"
              data-type={type.id}
              aria-pressed={activeTypes.has(type.id)}
              onClick={() => toggleType(type.id)}
            >
              <span className="atlas__swatch" aria-hidden="true" />
              {type.label}
            </button>
          ))}
        </div>
        <div className="atlas__search">
          <label htmlFor={`${uid}-search`}>Find an entity</label>
          <input
            id={`${uid}-search`}
            type="search"
            value={query}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Name, category or tag"
            autoComplete="off"
          />
        </div>
        <div className="atlas__actions">
          <button type="button" className="button button--paper button--small" onClick={reset}>
            Reset view
          </button>
          <button
            type="button"
            className="button button--mint button--small"
            aria-expanded={showList}
            aria-controls={`${uid}-list`}
            onClick={() => setShowList((v) => !v)}
          >
            {showList ? 'Hide list' : 'Show as list'}
          </button>
        </div>
      </div>

      <div className="atlas__key" aria-hidden="true">
        {entityOrder.map((type) => (
          <span key={type}>
            <EntityIcon type={type} size={20} />
            {entityTypeLabels[type]}
          </span>
        ))}
      </div>

      <div className="atlas__stage">
        <p className="atlas__sticker">
          Sample data, not a real organization
        </p>

        <svg
          className="atlas__map"
          viewBox={`0 0 ${ATLAS_SIZE} ${ATLAS_SIZE}`}
          role="group"
          aria-label={`Sample atlas of ${plural(graph.entities.length, 'entity', 'entities')} and ${plural(visibleRelationships.length, 'relationship')}. Tab to a shape, press Enter to pin it, arrow keys move to a connected shape.`}
        >
          <circle className="atlas__disc-shadow" cx="390" cy="390" r="368" />
          <circle className="atlas__disc" cx="380" cy="380" r="368" />

          <g className="atlas__ribbons" aria-hidden="true">
            {visibleRelationships.map((r, i) => {
              const a = entityById(graph, r.from)!;
              const b = entityById(graph, r.to)!;
              const touching = focusId ? r.from === focusId || r.to === focusId : null;
              const state = touching === null ? '' : touching ? ' is-lit' : ' is-faded';
              const d = ribbonPath(a, b, r.id);
              return (
                <g key={r.id} className={`ribbon ribbon--${r.type}${state}`} style={{ '--i': i } as React.CSSProperties}>
                  <path className="ribbon__edge" d={d} pathLength={1} />
                  <path className="ribbon__colour" d={d} pathLength={1} />
                </g>
              );
            })}
          </g>

          {graph.entities.map((entity) => {
            const state = [
              lit && (lit.has(entity.id) ? 'is-lit' : 'is-faded'),
              pinned === entity.id && 'is-selected',
              searching && matches.has(entity.id) && 'is-match',
            ]
              .filter(Boolean)
              .join(' ');
            const count = relationshipsOf(graph, entity.id, activeTypes).length;
            const lines = labelLines(entity.name);
            const labelY = entity.y + (entity.type === 'person' ? 42 : 52);
            return (
              <g
                key={entity.id}
                ref={(el) => {
                  if (el) nodeRefs.current.set(entity.id, el);
                  else nodeRefs.current.delete(entity.id);
                }}
                className={`atlas__node ${state}`}
                data-id={entity.id}
                tabIndex={0}
                role="button"
                aria-pressed={pinned === entity.id}
                aria-label={`${entity.name}, ${entityTypeLabels[entity.type].toLowerCase()}, ${plural(count, 'relationship')}`}
                onMouseEnter={() => setHovered(entity.id)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(entity.id)}
                onBlur={() => setHovered(null)}
                onClick={() => pin(pinned === entity.id ? null : entity.id)}
                onKeyDown={(event) => onNodeKey(event, entity)}
              >
                <circle className="atlas__ring" cx={entity.x} cy={entity.y} r="54" />
                <EntityShape type={entity.type} x={entity.x} y={entity.y} />
                <text className="atlas__label" x={entity.x} y={labelY} textAnchor="middle" aria-hidden="true">
                  {lines.map((line, i) => (
                    <tspan key={line} x={entity.x} dy={i === 0 ? 0 : 19}>
                      {i < lines.length - 1 ? `${line} ` : line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredEntity && (
          <div
            className={`atlas__card${hoveredEntity.x > ATLAS_SIZE * 0.6 ? ' is-left' : ''}`}
            style={{
              left: `${(hoveredEntity.x / ATLAS_SIZE) * 100}%`,
              top: `${(hoveredEntity.y / ATLAS_SIZE) * 100}%`,
            }}
            aria-hidden="true"
          >
            <strong>{hoveredEntity.name}</strong>
            <span>
              <span className="label">Type</span> {entityTypeLabels[hoveredEntity.type]}
            </span>
            <span>
              <span className="label">Category</span> {hoveredEntity.category}
            </span>
            <span>
              <span className="label">Tags</span> {hoveredEntity.tags.join(', ')}
            </span>
          </div>
        )}

        {pinnedEntity && (
          <aside className="atlas__panel paper" aria-labelledby={`${uid}-panel-title`}>
            <div className="atlas__panel-head">
              <EntityIcon type={pinnedEntity.type} size={30} />
              <div>
                <h2 id={`${uid}-panel-title`} className="atlas__panel-title">
                  {pinnedEntity.name}
                </h2>
                <p className="label">
                  {entityTypeLabels[pinnedEntity.type]} / {pinnedEntity.category}
                </p>
              </div>
            </div>
            <p className="atlas__tags">
              <span className="visually-hidden">Tags: </span>
              {pinnedEntity.tags.map((tag) => (
                <span key={tag} className="atlas__tag">
                  {tag}
                </span>
              ))}
            </p>
            <PanelRelationships graph={graph} entity={pinnedEntity} active={activeTypes} onGo={(id) => pin(id, true)} />
            <button type="button" className="button button--paper button--small" onClick={() => pin(null, false)}>
              Unpin
            </button>
          </aside>
        )}
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>

      <div id={`${uid}-list`} className={`atlas__list${showList ? ' is-open' : ''}`}>
        <table>
          <caption>
            Sample atlas as a list: {plural(listRows.length, 'row')}
          </caption>
          <thead>
            <tr>
              <th scope="col">Entity</th>
              <th scope="col">Type</th>
              <th scope="col">Category</th>
              <th scope="col">Relationship</th>
              <th scope="col">Connected to</th>
            </tr>
          </thead>
          <tbody>
            {listRows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.entity.name}</th>
                <td>{entityTypeLabels[row.entity.type]}</td>
                <td>{row.entity.category}</td>
                <td>{row.relationship}</td>
                <td>{row.connected}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PanelRelationships({
  graph,
  entity,
  active,
  onGo,
}: {
  graph: Graph;
  entity: Entity;
  active: Set<RelationshipTypeId>;
  onGo: (id: string) => void;
}) {
  const rels = relationshipsOf(graph, entity.id, active);
  if (!rels.length) {
    return <p className="atlas__none">No relationships recorded yet, or their types are filtered out.</p>;
  }
  return (
    <>
      <h3 className="atlas__panel-sub">{plural(rels.length, 'relationship')}</h3>
      <ul className="atlas__rels">
        {rels.map((r) => {
          const other = entityById(graph, r.from === entity.id ? r.to : r.from)!;
          return (
            <li key={r.id} data-type={r.type}>
              <span className="atlas__swatch" aria-hidden="true" />
              <span className="atlas__rel-text">{describe(graph, r)}</span>
              <button type="button" className="atlas__go" onClick={() => onGo(other.id)}>
                Open {other.name}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

interface Row {
  key: string;
  entity: Entity;
  relationship: string;
  connected: string;
}

/** One row per relationship, plus a row for any entity with nothing recorded. */
function buildRows(graph: Graph, active: Set<RelationshipTypeId>, only: Set<string> | null): Row[] {
  const rows: Row[] = [];
  for (const r of graph.relationships) {
    if (!active.has(r.type)) continue;
    if (only && !only.has(r.from) && !only.has(r.to)) continue;
    rows.push({
      key: r.id,
      entity: entityById(graph, r.from)!,
      relationship: graph.types.find((t) => t.id === r.type)!.label,
      connected: entityById(graph, r.to)!.name,
    });
  }
  for (const entity of graph.entities) {
    if (only && !only.has(entity.id)) continue;
    if (!graph.relationships.some((r) => r.from === entity.id || r.to === entity.id)) {
      rows.push({ key: `none-${entity.id}`, entity, relationship: 'None recorded yet', connected: 'Nothing' });
    }
  }
  return rows;
}

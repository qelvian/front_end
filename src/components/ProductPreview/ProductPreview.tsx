import { useMemo, useState } from 'react';
import { EntityIcon } from '../Shapes/EntityShape';
import {
  describe,
  entityById,
  entityTypeLabels,
  relationshipsOf,
  sampleGraph,
  shortestPath,
  type EntityType,
  type RelationshipTypeId,
} from '../../lib/graph';
import './ProductPreview.css';

type PreviewTab = 'explorer' | 'tracer' | 'audit';
type AuditAction = 'all' | 'added' | 'changed' | 'removed';

interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: 'added' | 'changed' | 'removed';
  summary: string;
  target: string;
}

const AUDIT_LOG: AuditEntry[] = [
  {
    id: 'aud-1',
    timestamp: '12 Mar · 14:22',
    user: 'Tomas R.',
    action: 'changed',
    summary: 'Updated renewal date metadata (2025 → 1 March 2026)',
    target: 'Supplier Contract 2025',
  },
  {
    id: 'aud-2',
    timestamp: '08 Mar · 11:05',
    user: 'Priya S.',
    action: 'added',
    summary: 'Added relationship: Product Engineering owns Route Planner',
    target: 'Route Planner',
  },
  {
    id: 'aud-3',
    timestamp: '02 Mar · 16:40',
    user: 'Nadia K.',
    action: 'added',
    summary: 'Added relationship: Supplier Contract 2025 documents Field Sensor Kit',
    target: 'Field Sensor Kit',
  },
  {
    id: 'aud-4',
    timestamp: '24 Feb · 09:15',
    user: 'Tomas R.',
    action: 'removed',
    summary: 'Retired legacy link: Finance supplies Field Sensor Kit',
    target: 'Finance',
  },
  {
    id: 'aud-5',
    timestamp: '18 Feb · 10:30',
    user: 'Nadia K.',
    action: 'changed',
    summary: 'Updated category classification to Core Hardware & Telemetry',
    target: 'Sensor Kit Spec',
  },
  {
    id: 'aud-6',
    timestamp: '03 Feb · 08:50',
    user: 'Nadia K.',
    action: 'added',
    summary: 'Registered record and linked Procurement owns Supplier Contract 2025',
    target: 'Supplier Contract 2025',
  },
];

const ENTITY_TYPES: Array<{ id: 'all' | EntityType; label: string }> = [
  { id: 'all', label: 'All types' },
  { id: 'organization', label: 'Organization' },
  { id: 'department', label: 'Department' },
  { id: 'person', label: 'Person' },
  { id: 'product', label: 'Product' },
  { id: 'document', label: 'Document' },
];

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('explorer');

  // Tab 1: Explorer state
  const [entityFilter, setEntityFilter] = useState<'all' | EntityType>('all');
  const [activeRelTypes, setActiveRelTypes] = useState<Set<RelationshipTypeId>>(
    () => new Set(sampleGraph.types.map((t) => t.id)),
  );
  const [selectedId, setSelectedId] = useState<string>('doc1');

  // Tab 2: Shortest-path tracer state
  const [fromId, setFromId] = useState<string>('per1'); // Nadia K.
  const [toId, setToId] = useState<string>('pro2'); // Route Planner

  // Tab 3: Audit filter state
  const [auditFilter, setAuditFilter] = useState<AuditAction>('all');

  const filteredEntities = useMemo(() => {
    if (entityFilter === 'all') return sampleGraph.entities;
    return sampleGraph.entities.filter((e) => e.type === entityFilter);
  }, [entityFilter]);

  const selectedEntity = entityById(sampleGraph, selectedId) ?? sampleGraph.entities[0];
  const selectedLinks = useMemo(
    () => relationshipsOf(sampleGraph, selectedEntity.id, activeRelTypes),
    [selectedEntity.id, activeRelTypes],
  );

  const traceResult = useMemo(
    () => shortestPath(sampleGraph, fromId, toId, activeRelTypes),
    [fromId, toId, activeRelTypes],
  );

  const filteredAudit = useMemo(() => {
    if (auditFilter === 'all') return AUDIT_LOG;
    return AUDIT_LOG.filter((entry) => entry.action === auditFilter);
  }, [auditFilter]);

  const toggleRelType = (id: RelationshipTypeId) => {
    setActiveRelTypes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="preview-shell paper">
      <div className="preview-shell__bar">
        <p className="preview-shell__notice">
          <span className="label preview-shell__sample-badge">Sample</span>
          <span>Illustrative sample data — not a live organization ({sampleGraph.entities.length} records)</span>
        </p>
        <div className="preview-tabs" role="tablist" aria-label="Interactive product preview modes">
          <button
            type="button"
            role="tab"
            id="tab-explorer"
            aria-selected={activeTab === 'explorer'}
            aria-controls="panel-explorer"
            className={`preview-tab${activeTab === 'explorer' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('explorer')}
          >
            1. Entity &amp; Relationship Explorer
          </button>
          <button
            type="button"
            role="tab"
            id="tab-tracer"
            aria-selected={activeTab === 'tracer'}
            aria-controls="panel-tracer"
            className={`preview-tab${activeTab === 'tracer' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('tracer')}
          >
            2. Shortest-Path Tracer
          </button>
          <button
            type="button"
            role="tab"
            id="tab-audit"
            aria-selected={activeTab === 'audit'}
            aria-controls="panel-audit"
            className={`preview-tab${activeTab === 'audit' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            3. Audit &amp; History Log
          </button>
        </div>
      </div>

      {/* Tab 1: Entity & Relationship Explorer */}
      <div
        id="panel-explorer"
        role="tabpanel"
        aria-labelledby="tab-explorer"
        hidden={activeTab !== 'explorer'}
        className="preview-panel"
      >
        <div className="preview-controls">
          <div className="preview-filter-group" role="group" aria-label="Filter by entity type">
            <span className="label">Entity type:</span>
            <div className="preview-chips">
              {ENTITY_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`preview-chip${entityFilter === t.id ? ' is-active' : ''}`}
                  aria-pressed={entityFilter === t.id}
                  onClick={() => {
                    setEntityFilter(t.id);
                    if (t.id !== 'all') {
                      const first = sampleGraph.entities.find((e) => e.type === t.id);
                      if (first) setSelectedId(first.id);
                    }
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="preview-filter-group" role="group" aria-label="Filter by relationship type">
            <span className="label">Relationships:</span>
            <div className="preview-chips">
              {sampleGraph.types.map((rt) => {
                const on = activeRelTypes.has(rt.id);
                return (
                  <button
                    key={rt.id}
                    type="button"
                    className={`preview-chip preview-chip--rel${on ? ' is-active' : ''}`}
                    aria-pressed={on}
                    onClick={() => toggleRelType(rt.id)}
                  >
                    <span className={`record__swatch record__swatch--${rt.id}`} aria-hidden="true" />
                    {rt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="preview-explorer-grid">
          <div className="preview-list-col" role="group" aria-label="Sample records">
            <ul className="preview-entity-list">
              {filteredEntities.map((entity) => {
                const count = relationshipsOf(sampleGraph, entity.id, activeRelTypes).length;
                const isSelected = entity.id === selectedEntity.id;
                return (
                  <li key={entity.id}>
                    <button
                      type="button"
                      className={`preview-entity-btn${isSelected ? ' is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(entity.id)}
                    >
                      <EntityIcon type={entity.type} size={28} />
                      <span className="preview-entity-btn__text">
                        <strong>{entity.name}</strong>
                        <small>
                          {entityTypeLabels[entity.type]} · {count} {count === 1 ? 'link' : 'links'}
                        </small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <article className="record__sheet paper preview-detail-card" aria-labelledby="preview-record-name">
            <div className="record__top">
              <EntityIcon type={selectedEntity.type} size={44} />
              <div>
                <h3 id="preview-record-name" className="record__name">
                  {selectedEntity.name}
                </h3>
                <p className="record__type">{entityTypeLabels[selectedEntity.type]}</p>
              </div>
            </div>

            <dl className="record__fields">
              <div>
                <dt>Category</dt>
                <dd>{selectedEntity.category}</dd>
              </div>
              <div>
                <dt>Tags</dt>
                <dd>{selectedEntity.tags.join(', ')}</dd>
              </div>
              <div>
                <dt>{selectedEntity.id === 'doc1' ? 'Renewal' : 'Record ID'}</dt>
                <dd>{selectedEntity.id === 'doc1' ? '1 March 2026' : selectedEntity.id.toUpperCase()}</dd>
              </div>
            </dl>

            <h4 className="record__part">Connected Relationships ({selectedLinks.length})</h4>
            {selectedLinks.length > 0 ? (
              <ul className="record__links">
                {selectedLinks.map((r) => {
                  const otherId = r.from === selectedEntity.id ? r.to : r.from;
                  const other = entityById(sampleGraph, otherId);
                  return (
                    <li key={r.id}>
                      <span className={`record__swatch record__swatch--${r.type}`} aria-hidden="true" />
                      <span className="preview-link-desc">{describe(sampleGraph, r)}</span>
                      {other && (
                        <button
                          type="button"
                          className="preview-jump-btn"
                          onClick={() => {
                            setEntityFilter('all');
                            setSelectedId(other.id);
                          }}
                        >
                          Inspect {other.name}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="preview-empty">No relationships match the active relationship filters.</p>
            )}
          </article>
        </div>
      </div>

      {/* Tab 2: Shortest-Path Dependency Tracer */}
      <div
        id="panel-tracer"
        role="tabpanel"
        aria-labelledby="tab-tracer"
        hidden={activeTab !== 'tracer'}
        className="preview-panel"
      >
        <div className="tracer-controls">
          <label className="tracer-field">
            <span className="label">Start record</span>
            <select value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {sampleGraph.entities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({entityTypeLabels[e.type]})
                </option>
              ))}
            </select>
          </label>

          <label className="tracer-field">
            <span className="label">Target record</span>
            <select value={toId} onChange={(e) => setToId(e.target.value)}>
              {sampleGraph.entities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({entityTypeLabels[e.type]})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="button button--small button--paper"
            onClick={() => {
              setFromId(toId);
              setToId(fromId);
            }}
          >
            Swap ends
          </button>
        </div>

        <div className="tracer-output">
          {fromId === toId ? (
            <p className="tracer-status">
              Select two different records to trace the shortest dependency path between them.
            </p>
          ) : traceResult ? (
            <>
              <p className="tracer-status">
                Shortest path found: <strong>{traceResult.hops.length}</strong>{' '}
                {traceResult.hops.length === 1 ? 'hop' : 'hops'} across{' '}
                <strong>{traceResult.nodes.length}</strong> records.
              </p>
              <ol className="tracer-hops">
                {traceResult.hops.map((hop, idx) => {
                  const fromEntity = entityById(sampleGraph, traceResult.nodes[idx]);
                  const toEntity = entityById(sampleGraph, traceResult.nodes[idx + 1]);
                  const relLabel = sampleGraph.types.find((t) => t.id === hop.type)?.label ?? hop.type;
                  return (
                    <li key={hop.id} className="tracer-hop">
                      <span className="tracer-hop__step">Hop {idx + 1}</span>
                      <span className="tracer-hop__node">{fromEntity?.name}</span>
                      <span className={`tracer-hop__rel tracer-hop__rel--${hop.type}`}>
                        {relLabel}
                      </span>
                      <span className="tracer-hop__node">{toEntity?.name}</span>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <p className="tracer-status">
              No connection found between these records with the current relationship filters enabled.
            </p>
          )}
        </div>
      </div>

      {/* Tab 3: Audit & Relationship History Log */}
      <div
        id="panel-audit"
        role="tabpanel"
        aria-labelledby="tab-audit"
        hidden={activeTab !== 'audit'}
        className="preview-panel"
      >
        <div className="preview-controls">
          <div className="preview-filter-group" role="group" aria-label="Filter audit entries by action">
            <span className="label">Action type:</span>
            <div className="preview-chips">
              {(['all', 'added', 'changed', 'removed'] as const).map((action) => (
                <button
                  key={action}
                  type="button"
                  className={`preview-chip${auditFilter === action ? ' is-active' : ''}`}
                  aria-pressed={auditFilter === action}
                  onClick={() => setAuditFilter(action)}
                >
                  {action === 'all' ? 'All actions' : action}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ol className="audit-ledger">
          {filteredAudit.map((entry) => (
            <li key={entry.id} className="audit-ledger__row">
              <span className="audit-ledger__time">{entry.timestamp}</span>
              <span className={`audit-ledger__badge audit-ledger__badge--${entry.action}`}>
                {entry.action}
              </span>
              <div className="audit-ledger__body">
                <strong>{entry.target}</strong>
                <p>{entry.summary}</p>
              </div>
              <span className="audit-ledger__user">{entry.user}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

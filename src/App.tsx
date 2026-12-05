'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  STATUSES,
  emptyApplication,
  loadApplications,
  sampleApplications,
  saveApplications,
  type Application,
  type ApplicationDraft,
  type Status,
  type StatusFilter,
} from './applications';
import ApplicationForm from './components/ApplicationForm';
import Board from './components/Board';

// App owns the saved applications; the board and form receive data and callbacks from here.
export default function App() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [ready, setReady] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Load after the browser takes over, because localStorage is unavailable during server rendering.
  useEffect(() => {
    setApplications(loadApplications());
    setReady(true);
  }, []);

  // Do not save the initial empty server state over the user's stored applications.
  useEffect(() => {
    if (!ready) return;
    saveApplications(applications);
  }, [applications, ready]);

  const editing = applications.find((application) => application.id === editingId) ?? null;

  // Search and status results are derived from the saved list, so they do not need their own state.
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesStatus = statusFilter === 'all' || application.status === statusFilter;
      const haystack = `${application.company} ${application.role}`.toLowerCase();
      return matchesStatus && (!needle || haystack.includes(needle));
    });
  }, [applications, query, statusFilter]);

  // Reuse an id when editing; create a new id only when adding a role.
  function handleSubmit(values: ApplicationDraft) {
    if (editing) {
      setApplications((current) =>
        current.map((application) =>
          application.id === editing.id ? { ...application, ...values } : application,
        ),
      );
      setEditingId(null);
      return;
    }

    setApplications((current) => [{ id: crypto.randomUUID(), ...values }, ...current]);
    setFormKey((key) => key + 1);
  }

  function handleStatus(id: string, status: Status) {
    setApplications((current) =>
      current.map((application) => (application.id === id ? { ...application, status } : application)),
    );
  }

  function handleRemove(id: string) {
    const application = applications.find((item) => item.id === id);
    if (!application) return;
    const confirmed = window.confirm(`Remove ${application.role} at ${application.company}?`);
    if (!confirmed) return;
    setApplications((current) => current.filter((item) => item.id !== id));
    if (editingId === id) setEditingId(null);
  }

  function handleLoadSamples() {
    setApplications(sampleApplications());
    setEditingId(null);
    setQuery('');
    setStatusFilter('all');
  }

  // Group the already-filtered applications for display; the board itself does not own this data.
  const columns = (statusFilter === 'all' ? STATUSES : STATUSES.filter((status) => status.id === statusFilter))
    .map((status) => ({
      ...status,
      applications: visible.filter((application) => application.status === status.id),
    }));

  if (!ready) {
    return (
      <div className="page">
        <p className="lede">Loading your applications…</p>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="top">
        <div>
          <p className="eyebrow">Applications</p>
          <h1>Job tracker</h1>
          <p className="lede">
            Keep each role in one place, from the first save through an offer.
          </p>
        </div>
        <p className="count">
          <strong>{applications.length}</strong>
          <span>{applications.length === 1 ? 'role' : 'roles'}</span>
          <strong>{visible.length}</strong>
          <span>{visible.length === 1 ? 'visible role' : 'visible roles'}</span>
        </p>
      </header>

      <ApplicationForm
        key={editing ? editing.id : `new-${formKey}`}
        initial={editing ?? emptyApplication()}
        editing={Boolean(editing)}
        onSubmit={handleSubmit}
        onCancel={() => setEditingId(null)}
      />

      <div className="toolbar">
        <label className="search">
          <span>Search</span>
          <input
            type="search"
            value={query}
            placeholder="Company or role"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="filters" role="group" aria-label="Filter by status">
          <button
            type="button"
            className={statusFilter === 'all' ? 'chip is-on' : 'chip'}
            onClick={() => setStatusFilter('all')}
          >
            All
          </button>
          {STATUSES.map((status) => (
            <button
              key={status.id}
              type="button"
              className={statusFilter === status.id ? 'chip is-on' : 'chip'}
              onClick={() => setStatusFilter(status.id)}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {applications.length === 0 ? (
        <section className="empty">
          <h2>No applications yet</h2>
          <p>Add a role you want to pursue, or load a few examples to see the board.</p>
          <button type="button" className="button button-secondary" onClick={handleLoadSamples}>
            Load examples
          </button>
        </section>
      ) : (
        <Board
          columns={columns}
          onEdit={setEditingId}
          onStatus={handleStatus}
          onRemove={handleRemove}
          filteredEmpty={visible.length === 0}
        />
      )}
    </div>
  );
}

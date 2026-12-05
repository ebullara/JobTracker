import { useState, type FormEvent } from 'react';
import { STATUSES, isStatus, type ApplicationDraft } from '../applications';

type ApplicationFormProps = {
  initial: ApplicationDraft;
  editing: boolean;
  onSubmit: (values: ApplicationDraft) => void;
  onCancel: () => void;
};

export default function ApplicationForm({ initial, editing, onSubmit, onCancel }: ApplicationFormProps) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');

  // The field name determines the value type, so a status cannot accidentally receive arbitrary text.
  function update<Field extends keyof ApplicationDraft>(field: Field, value: ApplicationDraft[Field]) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  // Prevent a browser page reload, validate the draft, then pass the finished values to the parent.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const company = values.company.trim();
    const role = values.role.trim();
    const url = values.url.trim();
    if (!company || !role) {
      setError('Company and role are required.');
      return;
    }
    if (url && !url.startsWith('https://')) {
      setError('Link must start with https://');
      return;
    }


    setError('');
    onSubmit({
      company,
      role,
      status: values.status,
      date: values.date,
      url: values.url.trim(),
      notes: values.notes.trim(),
    });
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-head">
        <h2>{editing ? 'Edit application' : 'Add an application'}</h2>
      </div>
      <div className="form-grid">
        <label>
          Company
          <input
            value={values.company}
            onChange={(event) => update('company', event.target.value)}
            autoComplete="organization"
            required
          />
        </label>
        <label>
          Role
          <input
            value={values.role}
            onChange={(event) => update('role', event.target.value)}
            required
          />
        </label>
        <label>
          Status
          <select
            value={values.status}
            onChange={(event) => {
              if (isStatus(event.target.value)) update('status', event.target.value);
            }}
          >
            {STATUSES.map((status) => (
              <option key={status.id} value={status.id}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            value={values.date}
            onChange={(event) => update('date', event.target.value)}
          />
        </label>
        <label className="span-2">
          Link
          <input
            type="url"
            value={values.url}
            placeholder="https://"
            onChange={(event) => update('url', event.target.value)}
          />
        </label>
        <label className="span-2">
          Notes
          <textarea
            rows={3}
            value={values.notes}
            onChange={(event) => update('notes', event.target.value)}
          />
        </label>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="form-actions">
        <button type="submit" className="button">
          {editing ? 'Save changes' : 'Add application'}
        </button>
        {editing ? (
          <button type="button" className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}

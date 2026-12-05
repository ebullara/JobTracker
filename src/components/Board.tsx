import { STATUSES, formatDate, isStatus, type Column, type Status } from '../applications';

// The parent supplies both the board data and the actions that can change it.
type BoardProps = {
  columns: Column[];
  onEdit: (id: string) => void;
  onStatus: (id: string, status: Status) => void;
  onRemove: (id: string) => void;
  filteredEmpty: boolean;
};

// Render the data from props and send user actions back through callbacks.
export default function Board({ columns, onEdit, onStatus, onRemove, filteredEmpty }: BoardProps) {
  if (filteredEmpty) {
    return (
      <section className="empty">
        <h2>Nothing matches</h2>
        <p>Try a different company, role, or status.</p>
      </section>
    );
  }

  return (
    <div className={`board board-${columns.length}`}>
      {columns.map((column) => (
        <section key={column.id} className={`column status-${column.id}`} aria-label={column.label}>
          <header className="column-head">
            <h2>{column.label}</h2>
            <span>{column.applications.length}</span>
          </header>
          <div className="cards">
            {column.applications.length === 0 ? (
              <p className="column-empty">None yet</p>
            ) : (
              column.applications.map((application) => (
                <article key={application.id} className="card">
                  <div className="card-top">
                    <h3>{application.company}</h3>
                    <p>{application.role}</p>
                  </div>
                  <p className="card-date">{formatDate(application.date)}</p>
                  {application.notes ? <p className="card-notes">{application.notes}</p> : null}
                  {application.url ? (
                    <a href={application.url} target="_blank" rel="noreferrer">
                      Open listing
                    </a>
                  ) : null}
                  <div className="card-actions">
                    <label>
                      <span className="sr-only">Status for {application.role} at {application.company}</span>
                      <select
                        value={application.status}
                        onChange={(event) => {
                          if (isStatus(event.target.value)) onStatus(application.id, event.target.value);
                        }}
                      >
                        {STATUSES.map((status) => (
                          <option key={status.id} value={status.id}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="button" onClick={() => onEdit(application.id)}>
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => onRemove(application.id)}>
                      Remove
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

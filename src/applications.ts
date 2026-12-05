// Keep status ids and their display labels together; the ids also define the Status type below.
export const STATUSES = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'rejected', label: 'Rejected' }
] as const;

// Read the exact id values from STATUSES so the type stays in sync with the options.
export type Status = (typeof STATUSES)[number]['id'];
export type StatusFilter = Status | 'all';

export type ApplicationDraft = {
  company: string;
  role: string;
  status: Status;
  date: string;
  url: string;
  notes: string;
};

export type Application = ApplicationDraft & {
  id: string;
};

export type Column = {
  id: Status;
  label: string;
  applications: Application[];
};

const STORAGE_KEY = 'job-tracker.applications';

export function isStatus(value: unknown): value is Status {
  return STATUSES.some((status) => status.id === value);
}

// localStorage contains untrusted JSON, so check its shape before using it as an Application.
function isApplication(value: unknown): value is Application {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string'
    && typeof item.company === 'string'
    && typeof item.role === 'string'
    && typeof item.date === 'string'
    && typeof item.url === 'string'
    && typeof item.notes === 'string'
    && isStatus(item.status);
}

export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function emptyApplication(): ApplicationDraft {
  return {
    company: '',
    role: '',
    status: 'saved',
    date: today(),
    url: '',
    notes: '',
  };
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso || 'No date';
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Browser storage is read only in the browser; the server render starts with an empty list.
export function loadApplications(): Application[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isApplication);
  } catch {
    return [];
  }
}

export function saveApplications(applications: Application[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

export function sampleApplications(): Application[] {
  return [
    {
      id: crypto.randomUUID(),
      company: 'Northwind',
      role: 'Frontend Engineer',
      status: 'interview',
      date: '2026-11-18',
      url: 'https://example.com/jobs/northwind',
      notes: 'Recruiter screen done. Hiring manager conversation is next Tuesday.',
    },
    {
      id: crypto.randomUUID(),
      company: 'Lumen Lab',
      role: 'UI Engineer',
      status: 'applied',
      date: '2026-11-28',
      url: 'https://example.com/jobs/lumen',
      notes: 'Applied through the careers page. Asked for a React portfolio.',
    },
    {
      id: crypto.randomUUID(),
      company: 'Harbor',
      role: 'Product Engineer',
      status: 'saved',
      date: today(),
      url: '',
      notes: 'Small team. Read the engineering blog before applying.',
    },
  ];
}

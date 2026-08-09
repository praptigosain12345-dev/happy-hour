import type { ValidationStatus } from '../types';

const labels: Record<ValidationStatus, { text: string; className: string }> = {
  unverified: { text: 'Unverified', className: 'badge-unverified' },
  community: { text: '✓ Community verified', className: 'badge-verified' },
  recent: { text: '✓ Recently verified', className: 'badge-recent' },
};

export function ValidationBadge({ status }: { status: ValidationStatus }) {
  const { text, className } = labels[status];
  return <span className={`badge ${className}`}>{text}</span>;
}

export function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="stars" aria-label={`${rating} stars`}>
      {'★'.repeat(full)}
      {'☆'.repeat(5 - full)}
    </span>
  );
}

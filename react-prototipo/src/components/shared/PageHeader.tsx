interface PageHeaderProps {
  title: string;
  description: string;
  eyebrow?: string;
  actionLabel: string;
  onAction: () => void;
}

export function PageHeader({ title, description, eyebrow, actionLabel, onAction }: PageHeaderProps) {
  return <header className="page-heading">
    <div className="page-heading-copy">
      {eyebrow && <span className="page-heading-eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    <button type="button" className="action primary page-heading-action" onClick={onAction}>
      <span className="page-heading-action-icon" aria-hidden="true">+</span>
      {actionLabel}
    </button>
  </header>;
}
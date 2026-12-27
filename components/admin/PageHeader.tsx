export function PageHeader({ title, count }: { title: string; count?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2 border-l-4 border-accent pl-3">
      <h1 className="text-lg font-extrabold text-foreground">{title}</h1>
      {count && (
        <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-bold text-foreground-soft">
          {count}
        </span>
      )}
    </div>
  );
}

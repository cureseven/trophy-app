export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-extrabold uppercase text-foreground"
    >
      {name.slice(0, 1)}
    </span>
  );
}

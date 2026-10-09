import { splitByUrls } from "@/lib/linkify";

export function LinkifiedText({ text }: { text: string }) {
  return (
    <>
      {splitByUrls(text).map((part, i) =>
        part.type === "url" ? (
          <a
            key={i}
            href={part.value}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 text-accent-strong underline break-all hover:opacity-80"
          >
            {part.value}
          </a>
        ) : (
          <span key={i}>{part.value}</span>
        ),
      )}
    </>
  );
}

// Renders question text as printed: line breaks kept, [u]..[/u] underlined.
export function QuestionText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/\[u\](.*?)\[\/u\]/g);
  return (
    <p className={`whitespace-pre-line ${className}`}>
      {parts.map((p, i) => (i % 2 ? <u key={i}>{p}</u> : p))}
    </p>
  );
}

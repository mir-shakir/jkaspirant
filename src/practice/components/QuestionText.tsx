import Image from "next/image";
import type { Question } from "../papers";

// Renders question text as printed: line breaks kept, [u]..[/u] underlined, [b]..[/b] bold.
export function QuestionText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/(\[u\].*?\[\/u\]|\[b\].*?\[\/b\])/g);
  return (
    <p className={`whitespace-pre-line ${className}`}>
      {parts.map((p, i) => (i % 2 ? p.startsWith("[u]") ? <u key={i}>{p.slice(3, -4)}</u> : <strong key={i}>{p.slice(3, -4)}</strong> : p))}
    </p>
  );
}

/** Question text with its figure: where the paper prints it ([figure] in the text), else after the text. */
export function QuestionBody({ q, className = "" }: { q: Question; className?: string }) {
  const [before, after] = q.text.split("\n[figure]\n");
  if (after === undefined)
    return (
      <div className="min-w-0">
        <QuestionText text={q.text} className={className} />
        <QuestionFigure q={q} />
      </div>
    );
  return (
    <div className="min-w-0">
      <QuestionText text={before} className={className} />
      <QuestionFigure q={q} />
      <QuestionText text={after} className={`mt-2 ${className}`} />
    </div>
  );
}

/** The figure a question depends on, cropped from the official paper. */
export function QuestionFigure({ q }: { q: Question }) {
  if (!q.figure) return null;
  return (
    <Image
      src={q.figure}
      alt={q.figureNote ?? `Figure for question ${q.n}`}
      width={900}
      height={600}
      className="mt-3 h-auto w-full max-w-md rounded-lg border bg-white"
      unoptimized
    />
  );
}

/** Option content: its text, or the option's picture when the options are figures. */
export function OptionContent({ q, k }: { q: Question; k: number }) {
  const img = q.optionFigures?.[k];
  if (!img) return <>{q.options[k]}</>;
  return (
    <span className="inline-flex flex-col gap-1">
      {q.options[k] && q.options[k] !== "[figure]" ? <span>{q.options[k]}</span> : null}
      <Image src={img} alt={`Option ${k + 1} of question ${q.n}`} width={300} height={200} className="h-auto w-40 rounded border bg-white" unoptimized />
    </span>
  );
}

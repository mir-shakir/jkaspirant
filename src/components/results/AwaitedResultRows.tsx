import { Row } from "@/components/ui";
import { getResultsForExam, resultName, resultState } from "@/content/results";

/** Rows to an exam's result pages, for pages whose rank predictor is still open. */
export function AwaitedResultRows({ examSlug }: { examSlug: string }) {
  return (
    <>
      {getResultsForExam(examSlug).map((r) => {
        const state = resultState(r);
        return (
          <Row
            key={r.slug}
            href={`/results/${r.slug}`}
            title={`${resultName(r)} result ${r.examDate.slice(-4)}`}
            sub={state === "out" ? "Search by roll number or name" : state === "declared" ? "Declared · official PDF" : "Not declared yet · where it stands"}
          />
        );
      })}
    </>
  );
}

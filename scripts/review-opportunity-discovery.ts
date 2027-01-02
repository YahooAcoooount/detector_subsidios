import { appendFile } from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { connectDatabase } from "../src/db";
import { recordOpportunityDiscoveryReview } from "../src/repositories/gemini-opportunity-discovery";

async function main() {
  loadEnvConfig(process.cwd());
  if (process.env.GITHUB_ACTIONS !== "true" || process.env.GITHUB_REF !== "refs/heads/main") {
    throw new Error("Las decisiones de candidatos solo se registran desde workflow_dispatch en main.");
  }

  const result = await recordOpportunityDiscoveryReview(connectDatabase(), {
    sourceItemKey: process.env.REVIEW_OPPORTUNITY_KEY ?? "",
    decision: process.env.REVIEW_OPPORTUNITY_DECISION ?? "",
    note: process.env.REVIEW_OPPORTUNITY_NOTE ?? "",
    evidenceUrl: process.env.REVIEW_OPPORTUNITY_EVIDENCE_URL ?? "",
    reviewedBy: process.env.GITHUB_ACTOR ?? "",
    workflowRunId: process.env.GITHUB_RUN_ID ?? "",
  });
  console.log(JSON.stringify(result));
  if (process.env.GITHUB_STEP_SUMMARY) {
    const outcome = result.decision === "verified_for_follow_up"
      ? "Verificado para seguimiento manual; no se publicó en el catálogo"
      : result.decision === "not_an_opportunity"
        ? "Descartado como oportunidad; no se modificó el catálogo"
        : "En espera de evidencia adicional";
    await appendFile(
      process.env.GITHUB_STEP_SUMMARY,
      `\n## Decisión de candidato\n\n- Clave: \`${result.sourceItemKey}\`\n- Fuente: ${result.sourceKey}\n- Resultado: ${outcome}\n- Revisor: ${process.env.GITHUB_ACTOR}\n- Evidencia revisada: ${process.env.REVIEW_OPPORTUNITY_EVIDENCE_URL}\n`,
      "utf8",
    );
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "No se pudo registrar la decisión del candidato.");
  process.exitCode = 1;
});

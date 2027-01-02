import { connectDatabase } from "../src/db";
import { createOpportunityDiscoveryStore } from "../src/repositories/gemini-opportunity-discovery";
import { discoverOfficialPageCandidates } from "../src/services/sources/official-page-discovery";
import {
  discoverOpportunitySourceCandidates,
  OpportunityDiscoverySourceError,
} from "../src/services/sources/opportunity-discovery";
import {
  buildDiscoverySourceHealth,
  discoverySourceRegistry,
  discoverySourceRegistrySummary,
} from "../src/services/sources/discovery-source-registry";
import {
  requestGeminiOpportunityProposal,
  runGeminiOpportunityDiscovery,
} from "../src/services/sources/gemini-opportunity-discovery";

async function main() {
  const store = createOpportunityDiscoveryStore(connectDatabase());
  const result = await runGeminiOpportunityDiscovery(store, {
    apiKey: process.env.GEMINI_API_KEY,
    discover: async () => {
      const officialPages = await discoverOfficialPageCandidates();
      let socrata: Awaited<ReturnType<typeof discoverOpportunitySourceCandidates>>;
      try {
        socrata = await discoverOpportunitySourceCandidates(fetch, undefined, store.searchCache);
      } catch (error) {
        if (error instanceof OpportunityDiscoverySourceError) {
          error.sourceObservations = [
            ...officialPages.sourceObservations,
            ...error.sourceObservations,
          ];
        }
        throw error;
      }
      const skippedReasons = { ...socrata.skippedReasons };
      for (const failure of officialPages.sourceFailures) {
        const key = `official_source_${failure.sourceId}_${failure.errorCode.toLowerCase()}`;
        skippedReasons[key] = (skippedReasons[key] ?? 0) + 1;
      }
      const permissionRequired = discoverySourceRegistry.filter(
        (source) => !source.enabled && source.permissionStatus === "permission_required",
      ).length;
      if (permissionRequired > 0) {
        skippedReasons.permission_required_not_fetched = permissionRequired;
      }
      return {
        candidates: [...officialPages.candidates, ...socrata.candidates],
        metrics: {
          sourcesChecked: officialPages.sourcesChecked + socrata.sourcesChecked,
          pagesExtracted: officialPages.pagesExtracted + socrata.pagesExtracted,
          skippedReasons,
          metadataSearchesByCategory: socrata.metadataSearchesByCategory,
          metadataCandidatesByCategory: socrata.metadataCandidatesByCategory,
          metadataSkippedReasonsByCategory: socrata.metadataSkippedReasonsByCategory,
          sourceObservations: [
            ...officialPages.sourceObservations,
            socrata.sourceObservation,
          ],
        },
      };
    },
    analyze: (item, observedAt, apiKey) =>
      requestGeminiOpportunityProposal(item, apiKey, observedAt),
  });
  console.log(JSON.stringify({
    ...result,
    sourceRegistry: discoverySourceRegistrySummary,
  }));
  if (result.status === "blocked_quota" || result.status === "failed") process.exitCode = 1;
}

main().catch((error: unknown) => {
  const sourceError = error instanceof OpportunityDiscoverySourceError ? error : null;
  console.error(JSON.stringify({
    status: sourceError?.blockedQuota ? "blocked_quota" : "failed",
    errorCode: sourceError?.errorCode ?? "DISCOVERY_RUN_FAILED",
    sourceHealth: sourceError
      ? buildDiscoverySourceHealth(sourceError.sourceObservations)
      : undefined,
  }));
  process.exitCode = 1;
});

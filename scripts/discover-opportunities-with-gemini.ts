import { connectDatabase } from "../src/db";
import { createOpportunityDiscoveryStore } from "../src/repositories/gemini-opportunity-discovery";
import { discoverOfficialPageCandidates } from "../src/services/sources/official-page-discovery";
import { discoverOpportunitySourceCandidates } from "../src/services/sources/opportunity-discovery";
import {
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
      const socrata = await discoverOpportunitySourceCandidates(fetch, undefined, store.searchCache);
      const skippedReasons = { ...socrata.skippedReasons };
      const permissionRequired = discoverySourceRegistry.filter(
        (source) => !source.enabled && source.permissionStatus === "permission_required",
      ).length;
      if (permissionRequired > 0) {
        skippedReasons.permission_required_not_fetched = permissionRequired;
      }
      return {
        candidates: [...officialPages, ...socrata.candidates],
        metrics: {
          sourcesChecked: officialPages.length + socrata.sourcesChecked,
          pagesExtracted: officialPages.length + socrata.pagesExtracted,
          skippedReasons,
        },
      };
    },
    analyze: (item, observedAt, apiKey) =>
      requestGeminiOpportunityProposal(item, apiKey, observedAt),
  });
  console.log(JSON.stringify({ ...result, sourceRegistry: discoverySourceRegistrySummary }));
  if (result.status === "blocked_quota" || result.status === "failed") process.exitCode = 1;
}

main().catch(() => {
  console.error(JSON.stringify({ status: "failed", errorCode: "DISCOVERY_RUN_FAILED" }));
  process.exitCode = 1;
});

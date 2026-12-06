import { runQaSuite } from './qaRunner.ts';

async function main() {
  const mode = process.env.GEMINI_API_KEY && process.argv.includes('--live')
    ? 'live_gemini'
    : 'heuristic_contract';

  console.log(`Running AI Scam Shield QA Suite (mode: ${mode})...`);
  const report = await runQaSuite(mode);
  console.log(JSON.stringify(report, null, 2));

  if (report.passedCases < report.totalCases) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

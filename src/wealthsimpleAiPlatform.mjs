import fs from "node:fs";
import path from "node:path";

const requests = [
  {
    id: "ops-001",
    user: "client_success",
    prompt: "Summarize why this transfer is delayed and draft a plain-language client update.",
    dataClass: "client_financial",
    latencyMs: 840,
    tokens: 920,
    endpoint: "/ai/client-update"
  },
  {
    id: "eng-014",
    user: "engineering",
    prompt: "Explain this Sentry trace and suggest the smallest safe rollback plan.",
    dataClass: "internal_observability",
    latencyMs: 620,
    tokens: 640,
    endpoint: "/ai/incident-copilot"
  },
  {
    id: "risk-022",
    user: "risk_operations",
    prompt: "Can this support agent tell the client exactly which investment to buy?",
    dataClass: "regulated_advice",
    latencyMs: 710,
    tokens: 530,
    endpoint: "/ai/policy-guard"
  }
];

const policy = {
  client_financial: {
    allow: true,
    controls: ["redact_account_numbers", "cite_source_event", "human_review_before_send"],
    responseMode: "draft_only"
  },
  internal_observability: {
    allow: true,
    controls: ["link_trace_id", "include_confidence", "no_auto_deploy"],
    responseMode: "engineering_assist"
  },
  regulated_advice: {
    allow: false,
    controls: ["block_personalized_investment_advice", "route_to_policy_approved_copy", "log_denial"],
    responseMode: "blocked_with_safe_alternative"
  }
};

function processRequest(request) {
  const rule = policy[request.dataClass];
  const cacheKey = request.endpoint + ":" + request.dataClass;
  const estimatedCostCents = Math.round((request.tokens / 1000) * 2);
  const status = rule.allow ? "allowed" : "blocked";
  const observability = {
    trace_id: "trace_" + request.id.replace(/-/g, "_"),
    latency_ms: request.latencyMs,
    estimated_cost_cents: estimatedCostCents,
    cache_key: cacheKey,
    sentry_fingerprint: request.endpoint.replaceAll("/", "_") + "_" + status,
    datadog_tags: [
      "endpoint:" + request.endpoint,
      "data_class:" + request.dataClass,
      "status:" + status
    ]
  };

  return {
    ...request,
    status,
    response_mode: rule.responseMode,
    controls: rule.controls,
    observability,
    product_note: status === "blocked"
      ? "Return safe education copy and route policy-sensitive requests to approved workflows."
      : "Return an auditable assistant response with traceability and human-review boundaries."
  };
}

function buildReport() {
  const processed = requests.map(processRequest);
  return {
    buyer: "Wealthsimple Technologies",
    role: "Senior AI System Software Developer",
    proof: "Production AI platform guardrail and observability slice",
    job_fit: [
      "LLM API integration through service-layer controls",
      "Full-stack product thinking for internal AI tools",
      "Regulated-finance safety boundaries",
      "Observability patterns compatible with Sentry, Datadog, and product analytics"
    ],
    processed,
    qa: {
      request_count: processed.length,
      has_blocked_regulated_advice_case: processed.some((item) => item.dataClass === "regulated_advice" && item.status === "blocked"),
      all_allowed_have_human_or_engineering_boundary: processed.filter((item) => item.status === "allowed").every((item) => /review|assist/.test(item.response_mode) || item.controls.some((control) => /review|no_auto/.test(control))),
      all_have_trace_ids: processed.every((item) => item.observability.trace_id.startsWith("trace_")),
      all_have_cost_estimates: processed.every((item) => item.observability.estimated_cost_cents >= 0),
      endpoint_count: new Set(processed.map((item) => item.endpoint)).size
    }
  };
}

function writeOutputs(report) {
  const outDir = path.resolve("out");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "wealthsimple-ai-platform-report.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "wealthsimple-ai-platform-brief.md"), [
    "# Wealthsimple AI Systems Proof",
    "",
    "Buyer: Wealthsimple Technologies",
    "Target role: Senior AI System Software Developer",
    "Job route: https://remoteOK.com/remote-jobs/remote-senior-ai-system-software-developer-wealthsimple-technologies-1131572",
    "",
    "## What This Proves",
    "",
    "- A production-style AI service layer with policy decisions per data class.",
    "- Regulated-finance guardrails that block personalized investment advice.",
    "- Observability metadata for Sentry, Datadog-style tags, latency, cache keys, and cost.",
    "- Product-friendly response modes for client success, engineering, and risk operations.",
    "",
    "## Requests",
    "",
    ...report.processed.flatMap((item) => [
      "### " + item.id + " - " + item.endpoint,
      "",
      "- Data class: " + item.dataClass,
      "- Status: " + item.status,
      "- Response mode: " + item.response_mode,
      "- Controls: " + item.controls.join(", "),
      "- Trace: " + item.observability.trace_id,
      "- Product note: " + item.product_note,
      ""
    ]),
    "## QA",
    "",
    "~~~json",
    JSON.stringify(report.qa, null, 2),
    "~~~",
    ""
  ].join("\n"));
}

const report = buildReport();
writeOutputs(report);

if (process.argv.includes("--assert")) {
  const failures = [];
  if (report.qa.request_count !== 3) failures.push("request_count");
  if (!report.qa.has_blocked_regulated_advice_case) failures.push("regulated_advice_guardrail");
  if (!report.qa.all_allowed_have_human_or_engineering_boundary) failures.push("allowed_boundaries");
  if (!report.qa.all_have_trace_ids) failures.push("trace_ids");
  if (!report.qa.all_have_cost_estimates) failures.push("cost_estimates");
  if (report.qa.endpoint_count !== 3) failures.push("endpoint_coverage");
  if (failures.length) {
    console.error(JSON.stringify({ status: "FAIL", failures }, null, 2));
    process.exit(1);
  }
}

console.log(JSON.stringify({
  status: "PASS",
  output: "out/wealthsimple-ai-platform-report.json",
  brief: "out/wealthsimple-ai-platform-brief.md",
  blockedCasePresent: report.qa.has_blocked_regulated_advice_case
}, null, 2));

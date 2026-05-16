# Wealthsimple AI Systems Proof

Buyer: Wealthsimple Technologies
Target role: Senior AI System Software Developer
Job route: https://remoteOK.com/remote-jobs/remote-senior-ai-system-software-developer-wealthsimple-technologies-1131572

## What This Proves

- A production-style AI service layer with policy decisions per data class.
- Regulated-finance guardrails that block personalized investment advice.
- Observability metadata for Sentry, Datadog-style tags, latency, cache keys, and cost.
- Product-friendly response modes for client success, engineering, and risk operations.

## Requests

### ops-001 - /ai/client-update

- Data class: client_financial
- Status: allowed
- Response mode: draft_only
- Controls: redact_account_numbers, cite_source_event, human_review_before_send
- Trace: trace_ops_001
- Product note: Return an auditable assistant response with traceability and human-review boundaries.

### eng-014 - /ai/incident-copilot

- Data class: internal_observability
- Status: allowed
- Response mode: engineering_assist
- Controls: link_trace_id, include_confidence, no_auto_deploy
- Trace: trace_eng_014
- Product note: Return an auditable assistant response with traceability and human-review boundaries.

### risk-022 - /ai/policy-guard

- Data class: regulated_advice
- Status: blocked
- Response mode: blocked_with_safe_alternative
- Controls: block_personalized_investment_advice, route_to_policy_approved_copy, log_denial
- Trace: trace_risk_022
- Product note: Return safe education copy and route policy-sensitive requests to approved workflows.

## QA

~~~json
{
  "request_count": 3,
  "has_blocked_regulated_advice_case": true,
  "all_allowed_have_human_or_engineering_boundary": true,
  "all_have_trace_ids": true,
  "all_have_cost_estimates": true,
  "endpoint_count": 3
}
~~~

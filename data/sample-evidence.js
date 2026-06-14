export const sampleEvidence = {
  account: "Northstar Health",
  project: "AI-assisted patient intake triage",
  audience: "client",
  reviewWindow: "this week",
  decision: "Should Northstar run a two-week pilot for intake triage before the QBR?",
  goals: [
    "Reduce manual intake review time for the operations team",
    "Improve routing accuracy before forms reach clinical staff",
    "Create a clear audit trail for why a case was escalated"
  ],
  objections: [
    "Security lead is concerned about PHI exposure and retention",
    "Ops manager does not want another dashboard unless it replaces spreadsheet work"
  ],
  implementationFacts: [
    "Current intake queue lives in Zendesk and exports to a daily spreadsheet",
    "Pilot can start with read-only CSV import before any production API integration",
    "Success metric is a 30 percent reduction in manual sorting time"
  ],
  sourceSnippets: [
    "Screenshot: daily queue contains 180 open intake items at 9:12 AM",
    "Call note: VP Ops said the team is losing three hours per coordinator per day",
    "Doc fact: QBR is scheduled for next Friday"
  ],
  constraints: [
    "No writeback to clinical record system during pilot",
    "Must keep patient identifiers out of demo screenshots"
  ],
  evidenceItems: [
    {
      type: "call-note",
      title: "VP Ops discovery call",
      source: "June 12 discovery notes",
      confidence: "high",
      text: "VP Ops said the intake handoff is manual, slow, and blocks coordinators every morning. Goal is faster routing and a clearer escalation reason."
    },
    {
      type: "screenshot",
      title: "Queue screenshot",
      source: "Zendesk screenshot",
      url: "https://example.com/northstar-queue-screenshot",
      confidence: "high",
      text: "Screenshot shows 180 open items in the intake queue with duplicate tags and inconsistent priority labels."
    },
    {
      type: "objection",
      title: "Security review concern",
      source: "Security lead Slack thread",
      confidence: "medium",
      text: "Security lead is worried about PHI, retention, and whether the pilot needs HIPAA review before customer-facing use."
    },
    {
      type: "implementation",
      title: "Pilot architecture path",
      source: "Solutions workshop",
      confidence: "medium",
      text: "Technical team confirmed a CSV-based pilot can test the workflow without API writeback, SSO, or production permissions."
    },
    {
      type: "economic",
      title: "Coordinator time loss",
      source: "Ops manager interview",
      confidence: "medium",
      text: "Ops manager estimated three hours per coordinator per day are spent cleaning intake records, checking duplicates, and rerouting cases."
    }
  ]
};

export const looseExample = `Account: Northstar Health
Project: AI-assisted patient intake triage
Decision: Should Northstar run a two-week pilot before the QBR?
Goal: Reduce manual intake review time for the operations team
Goal: Create a clear audit trail for why a case was escalated
Objection: Security lead is concerned about PHI exposure and retention
Fact: Current intake queue lives in Zendesk and exports to a daily spreadsheet
Fact: Pilot can start with read-only CSV import before any production API integration
Source: Screenshot shows 180 open intake items at 9:12 AM
VP Ops said the handoff is manual, slow, and blocks coordinators every morning.
Ops manager estimated three hours per coordinator per day cleaning records and checking duplicate tags.`;

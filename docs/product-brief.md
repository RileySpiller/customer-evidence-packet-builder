# Product Brief

## Product Thesis

Customer-facing AI work often fails between discovery and decision.

Teams collect notes, screenshots, objections, goals, links, rough facts, stakeholder comments, and implementation constraints. The hard part is not storing the evidence. The hard part is compressing it into a review surface that helps a client, internal team, investor, or technical reviewer decide what to do next.

Customer Evidence Packet Builder turns messy evidence into a concise packet with the recommendation, support, risks, implementation move, open questions, and source map in one place.

## User

Primary user:

```text
A customer-facing AI builder who needs to turn discovery evidence into a decision-ready packet.
```

Secondary users:

- Forward Deployed Engineers
- Applied AI Engineers
- AI Product Engineers
- Solutions Engineers
- founders running customer discovery
- implementation leads preparing technical review

## Workflow

```text
messy customer evidence -> signal extraction -> readiness score -> audience-specific packet -> next implementation move
```

## Audience Modes

Client:

- favors clarity, confidence, and next commitment

Internal team:

- favors ownership, scope, risk, and rollout path

Investor:

- favors market pull, urgency, proof, and expansion potential

Technical review:

- favors systems fit, constraints, security, and implementation details

## Current Implementation

The prototype uses deterministic heuristics instead of a paid model API.

That is deliberate:

- runs offline
- has no external spend
- makes scoring inspectable
- keeps the proof GitHub-ready
- leaves room for a later LLM extraction layer

## What A Model Would Add

An LLM layer could improve:

- entity extraction
- source summarization
- objection clustering
- stakeholder mapping
- evidence deduplication
- audience-specific tone
- implementation risk discovery

The deterministic builder should remain as a fallback and test oracle.

## Why It Matters For FDE And Applied AI Roles

This is a miniature version of the field-builder loop:

- walk into ambiguity
- turn customer language into structured signal
- identify what is proven versus assumed
- communicate tradeoffs to non-technical and technical stakeholders
- produce the next scoped implementation move

## Evaluation Criteria

The product is working if it helps the user:

- decide whether to move forward
- explain the decision to a stakeholder
- preserve source-backed evidence
- avoid hiding objections
- define the next small implementation step

## Future Architecture

```text
Browser UI
  -> local packet state
  -> deterministic evidence engine
  -> optional LLM extraction layer
  -> packet templates
  -> markdown, JSON, CRM, or project-management export
```

## Portfolio Read

This repo should tell a hiring manager:

```text
Riley can take messy customer discovery material, design the decision surface, build the first working system, and explain how it becomes a real implementation workflow.
```

# Architecture Decisions

---

## ADR-001

Date: 28-Jun-2026

Decision

PWM will follow an Event Driven Accounting Model.

Reason

Users record only business events.

The Posting Engine automatically creates

• Asset Updates
• Ledger Entries
• Future Reports

Status

Accepted

## ADR-002

Date: 28-Jun-2026

Decision

Assets are the single source of truth for balances.

Reason

Balances are never entered manually after asset creation.

Every balance is derived from transactions.

Status

Accepted

## ADR-003

Date: 28-Jun-2026

Decision

Transactions are immutable.

Reason

Users never edit history.

Corrections are performed through reversal entries.

Status

Accepted


## ADR-004

Date: 28-Jun-2026

Decision

Business modules never modify balances directly.

Reason

Only the Posting Engine updates balances.

Status

Accepted

## ADR-005

Date: 28-Jun-2026

Decision

One Posting Engine will serve every module.

Reason

Avoid duplicate business logic.

Status

Accepted


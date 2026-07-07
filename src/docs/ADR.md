# PWM - Architecture Decision Records (ADR)

> This document records all major architectural decisions for the Personal Wealth Manager (PWM) project.
>
> Once a decision is marked **Accepted**, it must not be changed during an implementation sprint unless a new ADR supersedes it.

---

# Section A - Core Principles

| ADR | Version | Decision | Reason | Status |
|------|---------|----------|--------|--------|
| ADR-001 | V1 | PWM follows an Event-Driven Accounting Model. | Users record business events. The Posting Engine updates Assets, Ledger and Reports automatically. | ✅ Accepted |
| ADR-002 | V1 | Assets are the single source of truth for balances. | Opening Balance is entered only during asset creation. Every balance afterwards is derived from Transactions. | ✅ Accepted |
| ADR-003 | V1 | Transactions are immutable. | Transactions are never edited. Corrections are performed using reversal entries. | ✅ Accepted |
| ADR-004 | V1 | Business modules never modify balances directly. | Only the Posting Engine is allowed to update balances. | ✅ Accepted |
| ADR-005 | V1 | One Posting Engine serves every module. | Centralizes business rules and avoids duplicate logic. | ✅ Accepted |
| ADR-017 | V1 | Assets are the Master Registry for Businesses and Investments. | Business and Investment modules reference Assets instead of duplicating master information. This ensures a single source of truth for names, values, status and classifications. | ✅ Accepted |
| ADR-018 | V1 |Business and Investment modules extend Asset records rather than duplicating them.	Assets remain the master registry. Business and Investment modules store only domain-specific information and reference Assets through assetId.	| ✅ Accepted
---

# Section B - Software Architecture

| ADR | Version | Decision | Reason | Status |
|------|---------|----------|--------|--------|
| ADR-006 | V1 | Constants are the Master Data source. | Enables rapid development. Master data will move to database tables in V2. | ✅ Accepted |
| ADR-007 | V1 | Types define data structure only. Constants define allowed values. | Keeps business rules in a single location. | ✅ Accepted |
| ADR-008 | V1 | Every module follows the same architecture. | `types → constants → services → postingEngine → Entry → Summary → Table → page integration`. | ✅ Accepted |
| ADR-009 | V1 | Components are presentation-only. | CRUD, Posting Engine and Local Storage are handled outside UI components. | ✅ Accepted |
| ADR-010 | V1 | Services contain CRUD logic only. | Separates UI, business logic and data operations. | ✅ Accepted |
| ADR-011 | V1 | Posting Engine identifies records using IDs. | IDs are unique and immutable. Display names are for UI only. | ✅ Accepted |
| ADR-012 | V1 | Posting Engine never mutates objects. | Returns new objects/arrays to ensure predictable React state updates. | ✅ Accepted |

---

# Section C - Product Decisions

| ADR | Version | Decision | Reason | Status |
|------|---------|----------|--------|--------|
| ADR-013 | V1 | Current Value is system maintained. | Users provide Opening Value only. Current Value is updated exclusively through the Posting Engine. | ✅ Accepted |
| ADR-014 | V1 | Version 1 supports predefined Business Types. | Finance, Real Estate, Rental and Solar are sufficient to validate the engine. | ✅ Accepted |
| ADR-015 | V2 | PWM will support Dynamic Business Types. | Users can create new business types, fields, forms and tables without code changes. | 📌 Planned |
| ADR-016 | V1 | Architecture is frozen during implementation sprints. | Prevents repeated redesigns and keeps development focused. | ✅ Accepted |

---

# Rules

1. Accepted ADRs must not be modified during a sprint.
2. Any architectural change requires a new ADR.
3. Superseded ADRs remain in this document for historical reference.
4. Feature requests belong in BACKLOG.md, not here.

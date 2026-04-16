<!--
SYNC IMPACT REPORT
==================
Version change: [TEMPLATE] → 1.0.0 (initial ratification)
Modified principles: N/A (initial setup)
Added sections:
  - Core Principles (5 principles defined)
  - Technology Constraints
  - Development Workflow
  - Governance
Removed sections: N/A
Templates reviewed:
  - .specify/templates/plan-template.md ✅ aligned (Constitution Check section present)
  - .specify/templates/spec-template.md ✅ aligned (user story + acceptance criteria format matches Principle II)
  - .specify/templates/tasks-template.md ✅ aligned (phased delivery + TDD gate matches Principle III)
Follow-up TODOs:
  - TODO(TECH_STACK): Confirm primary language/framework once technology decisions are made
  - TODO(DEPLOYMENT_TARGET): Confirm target platform (web, mobile, desktop) once scoped
-->

# Meal Planner Constitution

## Core Principles

### I. Spec-First Development

Every feature MUST be fully specified before implementation begins. The specification
MUST include user scenarios with acceptance criteria, functional requirements, and
success metrics. Implementation MUST NOT start until the spec is reviewed and accepted.

**Rationale**: Prevents scope creep and ensures all stakeholders share a common
understanding of what is being built before any code is written.

### II. User-Scenario-Driven Design

All requirements MUST trace back to at least one user scenario. Features without
a clear user story and acceptance test are out of scope. Each user story MUST be
independently testable and deliver standalone value (MVP increment).

**Rationale**: Keeps development grounded in real user value and enables incremental
delivery without breaking existing functionality.

### III. Test-First (NON-NEGOTIABLE)

Tests MUST be written before implementation code. The Red-Green-Refactor cycle is
strictly enforced:
1. Write failing test that describes desired behaviour.
2. Get user or team approval on the test.
3. Implement only enough code to make the test pass.
4. Refactor while keeping tests green.

No production code is merged without corresponding passing tests.

**Rationale**: Early test authorship surfaces ambiguities in requirements and provides
a safety net for future changes.

### IV. Modular & Incremental Architecture

The system MUST be decomposed into loosely coupled modules. Each module MUST be
independently buildable and testable. Shared dependencies MUST be explicitly declared.
Features MUST be deliverable in priority order (P1 → P2 → P3) without rework.

**Rationale**: Enables parallel development, reduces merge conflicts, and allows
early delivery of high-priority functionality.

### V. Simplicity (YAGNI)

The simplest solution that satisfies the acceptance criteria MUST be preferred.
Complexity MUST be justified in the implementation plan's Complexity Tracking section.
Premature abstractions, over-engineering, and speculative features are forbidden.

**Rationale**: Keeps the codebase maintainable and reduces the risk of building
features that are never used.

## Technology Constraints

TODO(TECH_STACK): Confirm primary language, framework, and storage technology once
initial spike or technology decision is complete.

Interim constraints (update when resolved):
- Target platform: TODO(DEPLOYMENT_TARGET) — web app / mobile / desktop TBD
- Data persistence: MUST support offline-capable local storage as a baseline
- Accessibility: UI MUST meet WCAG 2.1 AA standards
- Performance: Core user journeys (browse, plan, save) MUST complete in under 2 seconds
  on a mid-range device with a standard internet connection

## Development Workflow

All development MUST follow the SpecKit workflow:

1. **Specify** (`/speckit.specify`): Capture user stories, requirements, success criteria
2. **Clarify** (`/speckit.clarify`): Resolve open questions before planning
3. **Plan** (`/speckit.plan`): Technical design, architecture, constitution check
4. **Tasks** (`/speckit.tasks`): Decompose plan into prioritised, parallelisable tasks
5. **Implement** (`/speckit.implement`): Code against spec, test-first
6. **Checklist** (`/speckit.checklist`): Verify all acceptance criteria are met

Skipping steps requires explicit written justification stored in the relevant spec directory.

Code review MUST verify:
- Constitution Check passed (documented in plan.md)
- All acceptance criteria covered by tests
- No complexity introduced without justification in plan.md

## Governance

This constitution supersedes all other project practices. Any deviation MUST be
documented as a Complexity Tracking entry in the relevant plan.md and approved
before implementation.

**Amendment procedure**:
1. Propose change as a PR updating `.specify/memory/constitution.md`
2. Increment version per semantic versioning rules (see Version Policy below)
3. Update Sync Impact Report comment at top of this file
4. Propagate changes to affected templates and workflow docs
5. PR MUST be approved before the new constitution takes effect

**Version policy**:
- MAJOR: Backward-incompatible governance change or principle removal/redefinition
- MINOR: New principle or section added, or materially expanded guidance
- PATCH: Clarification, wording fix, or non-semantic refinement

**Compliance review**: Constitution compliance MUST be verified at every PR review
using the Constitution Check in plan.md.

Runtime development guidance: `.specify/` directory contains all templates and
workflow documentation.

**Version**: 1.0.0 | **Ratified**: 2026-04-16 | **Last Amended**: 2026-04-16

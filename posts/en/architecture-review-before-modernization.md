---
title: 'Architecture Review Before Modernization: What to Look at in a Legacy Platform'
date: '2026-10-21'
image: '/images/posts/architecture-review-before-modernization.jpg'
lead: 'Many modernization programs start with a target architecture and end with a half-finished migration. A two-week architecture review turns the order around: first find out where the legacy platform slows delivery, which technical debt carries business risk and what to change first, then write the roadmap.'
metaDescription: 'How a software architecture review of a legacy platform works: the four questions it answers, the two-week method of interviews, system walkthrough, CI/CD review and targeted code review, and what a prioritized 90-day modernization roadmap contains.'
tags:
    - Software Architecture Review
    - Legacy Modernization
    - Monolith Decomposition
    - Technical Debt
    - Modernization Roadmap
    - Custom Software Engineering
---

## The rewrite that stalls

Many modernization programs begin with a decision that sounds reasonable. The monolith has to go, so the team designs its replacement. A target architecture appears, with services, an event bus and a new data model. A year or two later the old system still serves the customers, the new one serves a fraction of them, and both need maintenance.

In our view the target architecture is rarely the problem in these cases. The team designed the new system too early, before it had assessed the existing one.

A platform that has grown for years carries decisions nobody remembers making. Boundaries exist in the org chart but not in the code. Two services share a database because that was faster once. An integration everybody depends on is documented in one person's head. Anyone who draws a target architecture without this knowledge is guessing, and the real constraints come out during the migration, usually after an incident.

That is why an architecture review starts with the existing system. We describe how it works today, find the places where it slows the team down or puts the business at risk, and turn that into an order of work. This takes us two weeks. The findings are written down, so that later decisions can be checked against them.

## When a review pays for itself

The signal is usually a set of symptoms the team has learned to live with:

- Releases take days. Manual approvals, long regression cycles, or a single deployable unit that blocks everyone.
- Teams step on each other. Conflicting changes, a shared database and unclear ownership turn every sprint into negotiation.
- Integration failures cascade. One service goes down and takes three others with it, because there are no circuit breakers and no clean contracts.
- Production problems surface through user complaints. The first hour of an incident goes to finding out which service is at fault.
- New hires ramp up slowly. The codebase can be understood only with the knowledge in old colleagues' heads, and the documentation is incomplete or stale.
- Scaling means scaling everything. The busiest parts cannot be scaled on their own, so the whole monolith grows together.

When several of these are present at once, the limits of the system set the pace of delivery, and the team reacts to problems instead of planning. That is a good time for an independent look at the system.

Not every situation calls for a review. If the system is simple and its architecture does not hold development back, a backlog is enough. If the team only needs more development capacity, it should look for engineers. And where the lowest price decides, a review will lose to a quote that promises a rewrite.

## Four questions the review answers

The review is built around four questions.

### Where are the boundaries, really?

The first days go to the system as it is: the code, the infrastructure, the data flows, and the people who know them. The output is a system map with the services and modules, the dependencies between them, the shared data stores, and the paths a failure takes when it propagates.

The map is drawn from evidence. Call graphs, deployment manifests, database schemas and message topics show where the boundaries are, and the interviews explain why they are there. The first finding usually comes from a difference between what the evidence shows and what the team believes.

### Where does delivery slow down?

The second question follows a change from a developer's branch to production. We look at where it waits for a review, an environment, a manual test cycle or the next scheduled release. We also note which steps are automated and which depend on one person. The output is a process map of the delivery pipeline with the points where releases slow down or get stuck.

This part of the review is often the cheapest to act on. Removing a pipeline bottleneck can take weeks, while moving a service boundary can take quarters.

### Which debt carries business risk?

Every legacy system has technical debt, and not all of it needs fixing. The review has to separate the debt that costs money from the debt that merely offends engineers. Single points of failure, undocumented integrations, data consistency gaps between systems, and dependencies on components nobody can patch any more belong in the first group. A module that uses an older pattern but works and rarely changes belongs in the second.

The output is a ranked list of risks, each with the business impact it carries: lost revenue during an outage, a regulatory exposure, a release that cannot ship. Ranking the risks by business impact makes the list usable by people who do not read code.

### What first?

The last question turns the findings into an order. The output is a roadmap for the next 90 days, sorted by priority, dependency and execution risk. Each item names the symptom it removes and what it needs from the items before it.

A 90-day plan describes work that can start on Monday and be checked at the end of the quarter.

## Visual: from symptoms to an ordered plan

```mermaid
flowchart LR
    S[Symptoms the team lives with] --> A[Architecture deep-dive<br/>system map]
    A --> B[Bottleneck mapping<br/>delivery process map]
    B --> R[Risk assessment<br/>ranked by business impact]
    R --> P[Prioritized 90-day roadmap]
    P --> D{What next?}
    D -->|in-house| T[The team executes]
    D -->|with help| E[Delivery engagement]
```

## How the two weeks go

Interviews with the key developers come first. We ask everyone the same questions:

- What should change first?
- What breaks most often?
- What does nobody want to touch?

The answers converge faster than people expect, and the places where they disagree deserve a closer look.

The system walkthrough follows: the code of the critical services, the infrastructure definitions, the CI/CD configuration and the data flows. Targeted code review in the services the interviews pointed at checks whether the problem is where people think it is.

The delivery pipeline review looks at CI/CD, environments and the handoffs between teams, and follows one change through all of them.

Findings are written down as they appear, so that the second week can go to checking them with the people who know the system and to building the roadmap. The result is a written report and a closing summary for the engineering leadership.

We need the following from the team:

- read access to the repositories, the infrastructure and the pipelines
- a few hours of the key developers' time
- someone who can say which business consequences matter most

## What a usable roadmap looks like

Before accepting a roadmap, check it against four criteria:

1. Each item names the symptom it removes. "Introduce an event bus" does not say what it would fix. "Stop order updates from failing when the inventory service is slow" does.
2. The first item is small and observable. It should take weeks, and at the end the team should be able to say whether it worked.
3. Dependencies are explicit: which contracts need formalizing before a service can be split off, and where observability has to exist before a migration can be measured.
4. Effort is estimated per item, and each estimate says what it assumes.

The roadmap for a legacy platform usually begins with the things that make a service extraction safe:

- an explicit contract on the boundary that will move
- tracing across that boundary, so the migration can be measured
- a pipeline that can release the new piece on its own

The strangler fig pattern works because the old system keeps running while the new one gradually takes over its functions.

## Running it yourself

A team can run this review on its own platform with the questions above, but it is harder from inside. The people who built the system know why each earlier decision was made, which makes its current risks harder to see. And whoever runs the review has to tell colleagues which part of their work is now a risk.

An outside reviewer helps mainly because they took no part in the earlier decisions. The method is the same either way:

1. Map the system from evidence.
2. Follow a change through the pipeline.
3. Rank the debt by business impact.
4. Write a 90-day plan whose first item is small.

If you need outside help with this, our two-week [software architecture review](/platform-modernization-review) has a fixed scope and ends with written findings and a prioritized 90-day roadmap.

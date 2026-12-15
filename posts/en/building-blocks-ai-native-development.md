---
title: 'Your Building Blocks Set the Ceiling on AI-Assisted Delivery'
date: '2026-08-11'
image: '/images/posts/building-blocks-ai-native-development.jpg'
lead: "AI made code generation cheap; it did nothing to reduce the cost of being wrong. Shared packages, explicit contracts, executable rules, and reliable gates now determine how much useful work a team can get from AI-assisted development."
metaDescription: "Why shared packages, contracts, executable architecture rules, and process gates decide the quality of AI-native software development: what to extract, which rules to enforce, how to gate agent work, and why security has to move into the platform."
tags:
    - AI-Native Development
    - Platform Engineering
    - Software Factory
    - Spec-First
    - Agentic Development
    - Architecture Governance
    - Custom Software Engineering
---

## What a model does with an empty repository

Ask a capable model to add a feature to an empty repository and you will probably get something that runs. You will also get a new configuration pattern, error shape, logging convention, date handling, and repository layer. Each choice may be defensible on its own. Taken together, they form a system nobody designed.

Give the same task to the same model in a codebase with a shared configuration package, one way to define routes, one error format, one logging setup, and architecture rules enforced in CI. Now it has far fewer decisions to invent and can compose the pieces already there.

This part of AI-assisted development gets little attention because it is old and unglamorous. The quality of your building blocks has always limited how fast a team can move safely. AI pushed much more code at that limit, so weak foundations show up sooner and more often.

## The four kinds of building block

"Building blocks" often gets read as "libraries." An AI-native workflow depends on four broader categories:

1. **Runtime blocks:** shared packages that do work at runtime. They cover configuration, HTTP handling, auth, logging, monitoring, and generated API clients, so that no project has to write them again.
2. **Contract blocks:** API, event, and data schemas in a standard format, such as OpenAPI, AsyncAPI, or JSON Schema. They define the boundary before the implementation exists.
3. **Guideline blocks:** architecture invariants, layering rules, naming and ownership conventions. They record what is allowed, what is forbidden, and why.
4. **Process blocks:** review, approval, CI checks, budgets, and branch protection. These are the gates a change has to pass before it moves on.

A human engineer absorbs the last two by osmosis over months. An agent has none of that history; it gets one context window and whatever you put in it. The useful measure, then, is how much of your system's design intent can be consumed and checked by something with no institutional memory. Model choice matters far less.

If that intent lives mostly in people's heads and in the code, you will get output that looks right and gradually drifts away from the system.

## Constraints are what make generated output good

In production systems, more freedom and a better prompt rarely produce the most dependable result. Well-chosen constraints on what the model can write help more.

A model produces the most probable code for the context it was given. With a blank context, "most probable" means the average of everything on the internet, which is a mix of tutorials, blog snippets, and abandoned repositories. With a constrained context, "most probable" means the pattern your codebase already uses fifty times.

Every one of these narrows the space in a useful way:

- a shared package that already solves the concern
- a schema that defines what a valid payload looks like
- a layering rule that forbids the shortcut
- a test that fails when the shortcut is taken
- a scaffold that produces the right skeleton before generation starts

This is ordinary platform engineering, applied where it has the most effect: before generation starts.

## A good package saves context

A model's context is finite and expensive, and building blocks save some of that too.

When a model has to rediscover how your system does authentication, it spends tokens it could have used on the actual problem. Every file the agent has to read to infer a convention adds latency and cost, along with another chance to infer it slightly wrong.

A well-designed package saves that work. With a shared config package in the context, the agent does not need to read six environment-loading implementations to guess the house style, because one import line is enough.

The same logic applies to contracts. A route schema states the interface in a form that is shorter than the implementation, unambiguous, and machine-checkable. It also makes a better prompt than a prose description, because the finished code can be checked against it.

For larger organisations, this changes the economics. The report *Platform engineering 2.0: An evolution for the AI era* (Weave Intelligence, commissioned by Broadcom, 2026) puts numbers on the pressure: developers generating two to ten times more code, and token spend arriving as a new and largely invisible cost category that most organisations have no tooling to track. At that scale, the context you save shows up in the bill.

## What to extract, and what to leave alone

A useful package catalogue is rarely designed up front. Ours grew out of an ERP monorepo where the same code kept appearing twice, and most good catalogues start the same way.

The principle behind the split matters more than the exact list. Generic blocks can travel between systems: configuration, HTTP routing, auth clients, logging, monitoring, generated API clients, audit-log hashing, and the shared lint, format, and compiler settings. Product policy should stay in the repository that owns it: domain value objects, business calculations, the platform kernel of one product.

Publish too much and the result becomes a framework nobody can change. Publish nothing and the same audit-hash function gets written four times, with one subtly different version.

So we extract code only when it is generic, does one thing, and already has real consumers in the repository. A package extracted for an imagined second user freezes its API around the first one.

## Make the rules executable

Most enterprise codebases we see have plenty of standards, but many exist only as prose. If "domain code must not import the database layer" appears only on a wiki page, such an import can still ship. A CI check can stop it.

That difference always mattered. With agents in the loop it becomes decisive, because an agent will happily follow the documented conventions it was shown and easily break the unwritten ones, which it does not know about. Nor can it tell that the shortcut it is about to take is the one that caused last year's incident.

So write the invariants down, and then make them run. Good candidates are the rules whose violation is expensive and easy to detect mechanically:

- a module exposes only what its public entry point lists, and deep imports across modules fail CI
- a module owns exactly one database schema, and cross-schema joins and foreign keys are forbidden
- every write goes through a use case that owns the transaction
- every event publish goes through an outbox, never a direct broker call from domain code
- the system clock is injected, never read directly outside infrastructure
- domain quantities such as money have a dedicated type, never a bare number
- schemas are the source of truth, and generated contracts are read-only
- generated code is never edited by hand

Each needs an enforcement mechanism: an architecture check, a lint rule, a type boundary, or a test. Run the whole suite as one command on every pull request, so that a human and an agent face the same gate. Our ERP platform has twenty-two such invariants, and eighteen architecture checks run against them on every pull request. Types, package boundaries, and tests hold others. The few no tool can express, such as when a change needs a decision record, are the reviewer's job, and a new check is added only when none of the existing mechanisms can hold the rule.

Enforcement turns a style guide into a path an autonomous worker can follow. If the change cannot merge without satisfying the rule, it matters less whether the agent remembered the prose.

## Visual: what an agent needs, and where it comes from

```mermaid
flowchart TD
    A[Task description] --> Z[Agent context]
    B[Shared packages] --> Z
    C[API and event contracts] --> Z
    D[Architecture invariants] --> Z
    E[Repository conventions file] --> Z
    Z --> F[Generated change]
    F --> G[Architecture checks]
    F --> H[Type check and contract validation]
    F --> I[Tests]
    G --> J{Gate passes}
    H --> J
    I --> J
    J -->|no| Z
    J -->|yes| K[Pull request for human review]
```

## Gate the work, not only the output

CI checks the result. Running agents without supervision also needs gates around the work itself, before and after the code exists. The setup we run in our own software factory follows a pattern that does not depend on any particular tool.

The first gate sits before any model runs. A task enters the queue only with a goal and acceptance criteria, written by the person who wants the change. Those criteria are the human's own verification targets, and every later step is measured against them.

Then split the task into steps, and give every step a fresh context that inherits only the previous step's condensed output:

1. **Research:** read the target repository and produce a map of the relevant code, with a file and line reference for every claim.
2. **Plan:** turn the research into numbered phases, each with the files it touches and a command that verifies it, and map every acceptance criterion to a phase that verifies it.
3. **Implement:** refuse to start until a human has approved the plan. Generate the change, open a pull request, and wait for the repository's own CI. Allow one bounded repair attempt if it fails.
4. **Review:** in a fresh context that sees only the acceptance criteria, the approved plan, the resulting diff, and the CI evidence, decide only whether this diff delivers what was agreed. Where the plan and the criteria disagree, the criteria win.

The reviewer should never see the reasoning that produced the code, so that reasoning cannot persuade it. It compares intent with result, which is the job a good human reviewer does and the author of a change usually finds hardest. Derive the verdict from the findings, not from the model's summary. An unmet criterion means changes requested, even if the reviewer called the change "good overall." Failed or missing CI evidence forces the same verdict, because a model's opinion cannot waive a red check. Publish the verdict as a status check the repository can require, so a rejected change cannot be merged by accident.

A task can also carry a holdout set: verification scenarios that only the reviewer sees. The planning and implementing steps never receive them, so the generator cannot tune its work to the grading criteria, and the reviewer must report a pass or fail with evidence for each one.

Around the steps, add the guardrails that make unattended runs survivable:

- **Human plan approval:** implementation cannot start without it. If you keep only one gate manual, make it this one.
- **A premise check:** if the default branch has moved since the research ran, confirm that the problem still exists before implementing a plan written against older code.
- **Stop the line:** no implementation while the target's default branch is failing. Research and planning stay allowed, because that is how the breakage gets understood.
- **Spend ceilings:** each run gets the tightest of a per-run limit, the task's budget, and the project's cap, plus a wall-clock limit. A run with no budget left fails before its first model call.
- **A watchdog:** halt new work when the same task keeps being dispatched or spend keeps rising without progress. Per-run limits cannot see a pattern that spans runs.
- **One-way doors stay drafts:** when a change is hard to reverse or needs a manual step, the pull request stays a draft until a human releases it.
- **A single egress point:** every model call goes through one proxy. No step talks to a provider directly.

Keep the task, its budget, its result, and its review verdict together, in the place where people already track their work. The record of what an agent did is only useful if someone reads it.

Build this tooling from the same blocks it enforces. Ours runs on the same shared packages and contracts as the systems its agents work on, which makes it the first user of every standard. An awkward package gets noticed by the people who use it every day, and fixing it helps the factory and the other systems alike.

## Visual: the run pipeline and its gates

```mermaid
flowchart TD
    A[Task with goal, acceptance criteria, and budget] --> B[Research: code map with file and line references]
    B --> C[Plan: phases mapped to acceptance criteria]
    C --> D{Human approves plan}
    D -->|no| C
    D -->|yes| P{Problem still exists on the current branch}
    P -->|no| X[Task closed: premise failed]
    P -->|yes| E{Default branch green}
    E -->|no| F[Blocked: stop the line]
    E -->|yes| G[Implement: pull request, CI, one repair attempt]
    G --> H[Review: criteria, plan, diff, and CI evidence, fresh context]
    H --> I{Findings clean}
    I -->|no| J[Changes requested, back to the queue]
    I -->|yes| K[Human review and merge]
```

## Security has to move into the platform

For AI workloads, an instruction not to leak data is weaker than an architecture in which the model never receives the protected data. An instruction only works if the model follows it, but a model cannot leak data it was never given.

This is the job of a boundary process between your systems and the model provider. It is the only process that holds the provider key and the only one allowed to make an outbound call. It recognises personal data deterministically: tax numbers, national and social security IDs, bank account and card numbers, with checksum validation wherever the format defines one, phone numbers, email and postal addresses, names. It replaces each value with a reversible token for the duration of the run, restores the originals on the response path, and writes every crossing to a tamper-evident audit log. Detection quality is enforced by a CI gate, which requires recall and precision floors to hold on a labelled corpus before the boundary ships.

This is what the platform engineering report calls security shifting down. Shift-left moved security earlier in the timeline and handed developers more tools and more responsibility. Shift-down moves it into the platform, where it is invisible to the developer and cannot be bypassed by a prompt.

The report also names the new attack surfaces: shadow AI sprawl, prompt injection, model poisoning, and inference data leaks, none of which a SAST or DAST tool detects in a live inference stream. A deterministic boundary with an audit trail handles the last of those at the layer best placed to contain it.

## Scale makes the platform more important

This may sound like a tidy setup for a small team. In a large organisation the building-block question matters even more, because every inconsistency gains more consumers.

Drift gets expensive as consumers multiply. Ten teams each solving configuration their own way multiply the surface area for the next migration, the next CVE, and the next compliance requirement by ten.

Agents also arrive as a new class of user. According to the report, AI agents are the first new platform persona in over a decade, and they consume APIs rather than interfaces. They need versioned, well-documented APIs, scoped permissions, non-human identity, audit logging, budget controls, and egress controls. The platform has to provide all of these; they cannot be left to each developer's preference. If your platform cannot express "this actor may do these things, spending at most this much, and here is the record," you cannot safely run agents at all, however good the model is.

Bounded autonomy has concrete parts. Teams operationalising it converge on seven concerns: identity, context, capability, execution, evaluation, security, and observability. The gates above belong to the same areas. Plan approval and stop-the-line limit the agent's capabilities, while spend ceilings and the watchdog limit execution. Evaluation comes from the acceptance criteria, the review step, and the holdout scenarios, security from the boundary process, and observability from run logs, artifacts, and the audit trail. None of them depends on the model, so they remain usable after a model change.

Cost becomes a first-class signal at the same time. Flexera's [2026 survey](https://www.flexera.com/about-us/press-center/flexera-finds-cloud-value-is-rising-while-ai-waste-grows) puts wasted cloud spend at 29%, and AI workloads have pushed that share up for the first time in five years. Token spend from agentic development is also a category most organisations have no tooling for at all. A per-run cost ceiling that stops a run mid-flight is a small thing to build, and it can keep an experiment from becoming a budget incident.

Composability is the hedge against pace. The CNCF ecosystem went from roughly 50 projects in 2018 to more than 200 today, and model capabilities and agent patterns turn over faster than that. Nobody can know right now which tool will last. What you can do is make sure that swapping one does not cascade. That takes the same modular, API-first, versioned-contract discipline that makes packages worth extracting in the first place.

Agents change the arithmetic for golden paths too. Standardised templates that once enabled most deployments start blocking the teams doing something new, and every exception routes back through the platform team. When scaffolding, contract generation, and migration work become cheap to run, the platform team can afford more paths instead of defending one. A golden path becomes a constraint when it is too expensive to extend.

## Old practices are worth more now

The practices that made software safe to change before AI still do that job. Most of them matter more than they did, because the bottleneck moved.

Contract-first design used to be documentation and a coordination device. It is now the prompt and the gate as well, since it tells the agent what to build and gives CI something to check the result against. Spec-first was already a good idea when humans were the only consumers. Now that agents work from contracts too, it is close to mandatory.

Tests changed role too. An agent can run your suite in a loop, which makes it the fitness function of the generation process rather than a safety net after it. A weak suite now does more than miss bugs, because it also tells the agent that broken code is acceptable.

Now that writing code is cheap, the bottleneck is code review. What review is for has changed as well. There is less hunting for typos, and the reviewer mostly has to decide whether the diff does what was agreed, and only that.

Keeping changes small and single-concern matters even more now. When generation is cheap, the temptation is to ship large diffs. It is worth resisting, because review cost grows faster than diff size.

CI remains the enforcement layer. Agents will not reliably follow a rule that is documented but never enforced. Eventually people stop following it too; with agents it just shows immediately.

Observability also pays off sooner, because when more code ships in less time, more unforeseen problems reach production. Structured logging, tracing, and metrics are how you find out what an accelerated pipeline actually shipped.

Decision records hold the reason behind a decision, which cannot be regenerated from source. An ADR explaining a trade-off is worth more per line than almost anything else you write, because that context helps make the next change correct and not merely plausible.

Finally, the trunk has to stay clean. Stop the line is an old manufacturing principle, and it still works for the reason it always did. Building on a broken foundation multiplies the damage, and automation makes that happen faster.

AI made it cheaper to produce a candidate solution, while verifying one costs roughly what it did before. That is why the practices that improve verification are worth more today, and the ones that only sped up production are worth less.

## Where the engineering effort moves

In our experience, engineers spend less time typing implementations and more time specifying interfaces, defining invariants, building scaffolds, and reviewing intent against outcome. Senior engineering time moves toward system design.

Documentation becomes executable context. This includes the conventions file at the repository root, path-scoped instruction files, and task-triggered procedures. Because runs read them every day, mistakes in them surface quickly, and if you fix them, the documentation stays current. Traditional documentation lacked exactly that feedback loop.

A new class of non-functional requirement appears as well: egress control, spend caps, non-human identity, action audit, and plan approval. Five years ago these rarely appeared on a backlog. They are now prerequisites for running agents against a live codebase, and they belong to the platform team.

## Where this goes wrong

The approach has a maintenance cost, and it fails in predictable ways:

- packages get extracted before they have consumers, freezing an API around a single use case
- "shared" becomes a dumping ground of pass-through wrappers and vague utility modules
- rules are written as prose and never given an enforcement mechanism
- plan approval turns into a formality, which removes the most important human gate
- the same system both writes and approves the change
- autonomy is expanded before budgets, audit, and egress control exist
- the block catalogue grows faster than the appetite to maintain it

The fix in each case is the same as it was before agents existed. Keep only a few blocks, and make sure they are used. Make the rules executable, and leave to people the decisions you cannot cheaply undo.

## Build the runway before increasing the speed

Judge AI-assisted development by what the generated code lands on, not by how much code the model can write. Strong packages, explicit contracts, enforced invariants, and reliable gates keep generated changes aligned with the existing system. Standards that live only in people's heads produce plausible drift, usually discovered later in production.

If you are starting, the order matters more than the tooling:

1. Write down the invariants you already rely on, and make the most expensive two or three run in CI.
2. Extract the shared blocks that already have several users in your codebase, and only those.
3. Put contracts before implementation for every boundary agents will touch.
4. Require acceptance criteria on every task, and add plan approval, review against those criteria, and spend ceilings before giving agents more autonomy.

The tools have changed a lot, but contract-first design, tests that fail loudly, review against intent, small diffs, enforced CI, observability, and written decisions are needed as much as ever. They decide whether AI speeds up useful work or only speeds up drift.

If it is not clear which of these an existing system lacks, and what to fix first, the [two-week architecture review](/platform-modernization-review) gives a written answer in the form of a ranked 90-day roadmap.

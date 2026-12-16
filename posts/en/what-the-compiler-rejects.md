---
title: "What the Compiler Won't Let Through, or Who We Write Code For"
date: '2026-12-15'
image: '/images/posts/what-the-compiler-rejects.jpg'
lead: "If agents write the code, does it still matter how comfortable a language is for people to write and read? We look at what the Rust compiler caught in a large rewrite done with agents, and what it let through. We also describe what we leave to types, property-based tests and CI in our own TypeScript code, and what remains for review."
metaDescription: "Does AI-written code stay maintainable? What a compiler catches, what a rewrite in Rust can teach us, what a property-based test finds, how CI closes the escape hatches, and what is left for human review. With our own examples, and without changing language."
tags:
    - Agentic Development
    - Code Quality
    - Type Systems
    - Property-based Testing
    - Code Review
---

## Why Rust and Effect

With agents, teams can now take on rewrites that nobody would have been given the time for before. GitHub, for example, rewrote the Copilot runtime in Rust, a language with a famously strict compiler. Among TypeScript developers, meanwhile, a library called Effect is spreading. With it, a function's type shows which errors to expect and what the function needs to run. Its [monthly npm downloads](https://www.npmjs.com/package/effect) went from 25 million in November 2025 to 290 million in November 2026. Part of that is indirect, of course, because other packages bring it along, and TypeScript's own downloads grew about fourfold over the same period.

People do not usually choose Rust or Effect because code is quick to write in them. If we no longer write most of the code ourselves, it is fair to ask whether it still has to be optimised for people at all.

We think it does, just with a different focus than before. Whether something is comfortable to write does matter less when an agent writes it. But we still have to read it, and we are still the ones responsible for it.

## There is more and more to review

Two Harvard researchers used [data from 655 companies](https://fion.ac/jellyfish.pdf) to see what changes when a company adopts coding agents. The number of pull requests grew by nearly 36%. The time from requesting a review to the merge, however, grew by 56% on average, and the average change received 39% more comments. The paper has not been peer reviewed yet, but the result will probably look familiar to anyone whose review queue has filled up lately.

LeadDev asked 600 engineering leaders in [this year's survey](https://leaddev.com/wp-content/uploads/2026/06/ENGINEERING_LEADERSHIP_REPORT_2026_FINAL.pdf), and the most common concern about AI coding tools, named by 73%, was maintainability.

If a person reviewing a change also has to notice that a field name is misspelled or that a function returns an error nobody expects, there is less attention left for what only a person can judge. It pays to hand as much as possible to checks that always say the same thing about the same code.

None of this makes the model itself deterministic, and it may write a different solution to the same task tomorrow. But the checks narrow down which of those solutions can get into the codebase. The more rules we check, the more we can be sure of in any solution that is accepted, and that makes the end result more predictable.

## What the Rust compiler caught

Agents did most of [GitHub's rewrite](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/), in 128 pull requests, and it came to more than 800,000 lines of Rust. GitHub chose the language mainly because it wanted lower resource use, faster startup and a runtime that can be embedded in other applications. The author, Stephen Toub, also counted the errors for which the compiler sent the agents' code back.

Four groups made up 84% of the compiler's error messages:

- a wrong name or import
- a missing method or field
- a type mismatch
- a missing trait implementation (a trait is roughly what an interface is in TypeScript)

Rust's own rules on ownership, borrowing and lifetimes accounted for only 1.7%. Toub concludes that a C#, Java or Go compiler would have caught the four common groups just as well.

A strict compiler helps an agent a great deal, then, because it says right away what is wrong and where. That does not take a move to Rust. A well-configured TypeScript project gives the same kind of feedback.

There is still little research on how much compiler feedback helps a model. In one [experiment](https://arxiv.org/html/2606.01522) a smaller model had to repair programs that had been broken on purpose. It succeeded in 53% of the attempts when it saw the type checker's most detailed messages, but in only 34% when all it saw was the test results. A stronger model, however, was above 90% either way. But when the names in the code were replaced with meaningless two-letter ones, the same model succeeded in 70% of the attempts with the most detailed messages and in 63% with the test results alone. The authors themselves call the result very preliminary and say it cannot be generalised.

## What fits in a type should not be left to review

We stayed with TypeScript and follow a few principles that work in any typed language.

- **The error is part of the type:** in our ERP platform every operation lists the business errors it can return. Code that returns one that is not on the list does not compile. The HTTP status and the API documentation come from the same list. The types of the frontend's API client are in turn generated from the API documentation, so a misspelled field name or a missing required parameter does not compile there either, unless someone bypasses the types on purpose.
- **Money has its own type:** it holds the amount and the currency together, so a bare number cannot take its place. Code that adds two amounts directly (`a.amount + b.amount`) is rejected in CI by a check of our own, because amounts may only be calculated through our own shared library. The library also checks at runtime that the two currencies match, since that often depends on the data.
- **Domain code reaches neither the database nor the clock:** if it needs the current time, it receives it as a parameter. The result of a calculation therefore does not depend on when we run it, which also makes it easier to test.

Simplified, the first one looks like this:

```ts
const approveRequest = defineOperation({
  errors: { APPROVAL_NOT_FOUND: 404, NOT_ASSIGNEE: 403 },
  handler: async (input, ctx) => {
    const approval = await approvals.find(input.id);
    if (!approval) return err('APPROVAL_NOT_FOUND');
    if (approval.assignee !== ctx.userId) return err('FORBIDDEN');
    //                                               ^ does not compile: not on the list
    return ok(await approvals.save(approve(approval, ctx.now)));
  },
});
```

Effect and similar libraries take the same idea further. The cognitive load of such code is high at first, though, because Effect comes with concepts of its own that take time to get used to. Having an agent write the code does not help with that, since the team still has to understand what it reviews. We think a library like this should therefore come in only as fast as the team can learn it.

## What the compiler lets through

GitHub found dozens of bugs in the rewrite that had passed the compiler. In one, an identifier went out as 42.0 instead of 42, and the Go client could not read it as an integer. The compiler saw nothing wrong with it, since by its type it was a perfectly good number.

On 12 December we found one of these in our own margin calculation, and we have fixed it since. The margin here is a ratio, not an amount of money, and at the time our shared library had no function for that, so we wrote the formula separately. It gives the margin in basis points, hundredths of a percent, and until then it had only example-based tests. They all passed.

So we added property-based tests, which do not check single examples but a statement that has to hold for every input. The test library, fast-check in our case, generates the inputs. Such a test is built roughly like this, where `saleLine` describes which sale lines are possible:

```ts
it('rounds the margin to the nearest basis point', () => {
  fc.assert(
    fc.property(saleLine, (line) => {
      expect(isNearestBps(marginBps(line), line)).toBe(true);
    }),
    { seed: 65, numRuns: 500 },
  );
});
```

`isNearestBps` checks that the rounded value is within half a basis point of the exact ratio. It does that without dividing, only by multiplying and comparing integers, so it cannot repeat the rounding mistake of the formula.

On lines sold at a loss, this did not always hold. The code divided `BigInt` values, which drops the fraction, and then used the remainder to decide whether to round. On a loss the remainder is negative too, and the condition was not prepared for that, so -6666.67, for example, became -6666 rather than -6667. On profitable lines the rounding worked, and the only loss among the earlier examples was one that needed no rounding.

When the library finds a failure, it tries to reproduce it with the simplest input it can. It does not always reach the simplest example, and ours stopped at a sale of 9 yen that carried a handling fee of 674,549,564 yen. A person would probably not put that example in a test. The wrong result was never more than one basis point away from the right one, and a difference that small is easy to miss in review. The corrected formula and its tests now live in our shared library, so we do not have to write it again for the next margin calculation.

The `seed` is the starting value of the random number generator. Because it is fixed, the same test gets the same 500 inputs on every run, so a failure can be reproduced and the CI result does not depend on which inputs were drawn. The price is that as long as the code does not change, the same test will not find new bugs either. A scheduled run that starts with a different `seed` each time can help with that.

If an API has a JSON Schema, the structure of the inputs does not have to be defined separately, because the schema already contains it. On an earlier project we wrote a seeder that generated test data from the schema. The structure always followed the schema, while the content was random within the rules the schema set. The same idea works for property-based tests.

Agents can write such tests as well, but the results need checking. In [a study from October](https://arxiv.org/html/2610.34487v1), an agent's property-based tests led to 180 bug reports in well-known projects. In 156 of them the program ran and simply gave the wrong result. In a separate measurement, though, only 30% of 30 reported failures turned out to be real bugs, so each one has to be checked before anyone files it. A person also has to approve whether the statement in the test really should hold.

That leaves the question of how good the tests themselves are, especially if an agent wrote those too. We use mutation testing for this. The tool puts small faults into the code, such as a reversed condition, and checks whether any test fails. It is slow, so we run it only where a bug would do the most damage, on the money, VAT, authorisation and ledger code.

## CI closes the escape hatches

Types can also be bypassed, and in TypeScript one `any` is enough for that. According to [a study of open-source pull requests](https://arxiv.org/abs/2602.17955), agents added on average nine times as many new `any` types as people did in pull requests that touched types. That is understandable when an agent has to get rid of a type error, since `any` does make the message go away.

In our production code, therefore, `any` is an error and fails CI. Anyone who wants to silence the compiler in domain code has to write down why. Exceptions that are no longer needed also raise an error, so they do not stay there for ever.

The non-null assertion (`user!.name`) is a similar escape hatch. It tells the compiler that a value certainly exists, and the compiler takes our word for it without checking. Where a ban makes sense, we have a rule for this as well.

Switching on a rule like this in an existing codebase can flag many old cases at once. When that happens, we turn it on in every file that has nothing to fix and record the current count in the rest. CI fails if any of those counts grows. Nothing has to be fixed up front, and it is enough that new code does not make it worse.

## Visual: what each check filters out

```mermaid
flowchart TD
    A[Generated change] --> B{Compiler}
    B -->|wrong name, wrong type, unlisted error| X[Back to the agent]
    B -->|compiles| C{Tests}
    C -->|wrong result| X
    C -->|pass| D{CI rules}
    D -->|any, silenced error without a reason, missing evidence in the PR| X
    D -->|pass| E[Human review]
    E -->|wrong task, or unclear code| X
    E -->|approved| F[Merge]
    X --> A
```

## What is left for review

By the time a change reaches the reviewer, the earlier checks have filtered out most of the typos and wrong types. Showing that the solution is correct is the job of the pull request itself. Its description has to say what we expect of the change, and which test or manual check shows that it does that. For a bug fix, the best evidence is a test that fails without the fix.

If this part is missing from the description, CI treats that as an error too. It cannot tell whether the evidence is convincing, of course. But the reviewer does not have to work out alone what supports the solution, which leaves more time for the questions no tool can answer:

- Does the change solve the task we asked for?
- Do the tests it lists really prove what the description claims?
- Should the statements checked by the property-based tests really hold?
- Will someone who did not work on this change understand the code in six months?
- Do we need this much code at all?

So we would not give up on short, readable code even when an agent writes it.

It takes someone who knows the code to review a change properly. In the Harvard data, 83% of reviews were done by someone who had already worked in that codebase. If a team only waves through what the agent wrote, we think that after a while few people will know it that well.

## It can start without changing language

If we took on an existing TypeScript codebase today, we would start with these three steps:

1. Switch on the rules that ban `any` and the non-null assertion, and record the existing cases per file so that their number cannot grow.
2. Pick a single calculation where a mistake costs money, and write a property-based test for it.
3. Put the expected errors into the return type of new operations.

None of these needs a new language, and all three are useful even when a person writes the code.

How such checks get into an agent's working session is the subject of our article [Tokens In, Tokens Out](/posts/checks-inside-the-agent-loop). If it is not clear where to tighten an existing system, our [two-week architecture review](/platform-modernization-review) answers that too. It ends with a ranked 90-day roadmap that shows what to start with.

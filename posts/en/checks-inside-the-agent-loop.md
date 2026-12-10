---
title: 'Tokens In, Tokens Out, or What the Loop Adds'
date: '2026-12-10'
image: '/images/posts/checks-inside-the-agent-loop.jpg'
lead: "In this article, an agent means a language model together with its harness. The harness is a program that runs the model in a loop and carries out what it asks for. The same loop is also where checks can go. We describe what our own software factory checks between steps, at which step the loop paid off, and what the run data showed."
metaDescription: "What an agent loop is, what the harness does, and where checks fit between the steps: before the loop, at the start of a round, before a tool call and after the loop. With our own measurements of when a loop pays off, what it costs, and what to record about failed runs."
tags:
    - Agentic Development
    - Software Factory
    - Agent Harness
    - Guardrails
    - Platform Engineering
---

## A model alone only returns text

Some of the debate about AI is over whether models will one day take control. Yet that debate rarely separates the model from the program that runs it.

A model gives one answer to one request. It receives tokens and returns tokens, and nothing happens outside the model in between: it reads no file, runs no command, and sees of the previous request only what it is sent again. If its answer says, for instance, that the tests should be run, that alone runs no test.

For the answer to become an action, a program has to read it and carry out what it says. That program is the harness. The harness decides which tools the model gets, which of its calls are executed, and which parts of the result the model sees.

## What the loop adds

At the centre of the harness is a loop. The harness sends the model the task and a description of the tools it may use. The model replies either with a finished answer or with the tool it wants called and the parameters. The harness calls the tool, appends the result to the conversation and sends the whole thing again. This repeats until the model says it is done or the harness stops it.

Programmers already know how much a loop matters. In 1966 Corrado Böhm and Giuseppe Jacopini proved that any program that can be drawn as a flowchart can be rewritten to use only three control structures: sequence, selection and iteration. The theorem is about programs, of course, not models, so this is only a parallel. It does show why the harness loop matters so much. The model's reply decides what runs, and the result goes back to the model. The model can find a bug in an unfamiliar codebase because each round shows it more of the code. A single call without tools would simply not have the information.

None of this means the model can do whatever it likes. The harness sets what the model can reach, through the tools, the permissions and the cost budget. Anyone worried about models would, in our view, do well to look at what we allow them inside the loop and what we check along the way.

Simplified, the loop looks like this. The comments mark where the checks go.

```ts
admit(task);                             // before the loop: is it worth starting
for (let repairs = 0; ; repairs++) {
  while (true) {
    budget.check(run);                   // start of a round: cost, time, round count
    const reply = await model.call(messages, tools);
    messages.push(reply);
    if (reply.toolCalls.length === 0) break;

    for (const call of reply.toolCalls) {
      const denial = policy.check(call); // before a tool call: is it allowed
      messages.push(denial ?? (await tools.run(call)));
    }
  }
  const failure = await verify(run);     // after the loop: do the checks pass
  if (!failure) break;
  if (repairs === 2) return stop(run, failure);
  messages.push(failure);                // the failure goes back to the model
}
await review(run);                       // then review; a person decides on the merge
```

So there are four places to check: before the loop, at the start of a round, before a tool call and after the loop. The rest of this article takes them in that order.

## Visual: the agent loop and its four checkpoints

```mermaid
flowchart TD
    A[Task and tools] --> P{Before the loop: is it worth starting}
    P -->|no| X[Implementation never starts]
    P -->|yes| B{Start of a round: is there budget left}
    B -->|no| Y[The harness stops the run]
    B -->|yes| C[Model call]
    C --> D{Does the model ask for a tool}
    D -->|yes| E{Before the tool call: is it allowed}
    E -->|no| F[Refused, the reason goes back to the model]
    E -->|yes| G[Tool runs, the result goes back to the model]
    F --> B
    G --> B
    D -->|no| H{After the loop: do the checks pass}
    H -->|no, twice at most| B
    H -->|still no after two repairs| Y
    H -->|yes| R[Review in a fresh context]
    R --> I[A person decides on the merge]
```

## Before the loop: is it worth starting

We check four things before the implementation loop starts. They are the cheapest checks we have, because when one of them stops a task, implementation costs no model call at all.

- **The task description:** it has to contain the goal and the acceptance criteria. If either is missing, the factory rejects the task and says what to add.
- **The plan:** a person approves it, and implementation starts only after that.
- **The budget:** if the project's cost budget is already spent, the run stops before its first model call.
- **The problem:** hours or days can pass between plan approval and implementation, and the main branch moves in the meantime. If it has moved, the factory checks whether the defect is still there.

We have a recent example of the last one. A few days ago a fix for a dependency vulnerability stopped this way, because another change had already removed the defect.

## At the start of a round: money, time, round count

Nothing guarantees that a loop stops by itself, so the harness sets the conditions for stopping.

Every run has a cost budget. The tightest of three limits applies: the factory's general limit, the task's and the project's. The cost of a call is known only afterwards, so one call can cross the budget. The run then stops at that call, and the overspend is still recorded. Our own tool loop starts no new round once 70% of the budget is used. A run also lasts 30 minutes at most by default, and our tool loop allows at most 20 rounds, 6 actions per round and 6 check runs in total.

Retries have an upper bound too. Earlier this week, in one run, the model was writing the contents of a test file and its answer hit the output length limit. The harness asked for a correction twice and then stopped the run. The whole thing took only a few minutes. Without a bound it would have repeated for as long as the budget lasted.

Cost grows faster in a loop than one would first expect, because the harness sends the whole conversation again in every round. Prompt caching helps with that when it actually works. At first ours did not. We measured it on the multi-round research step. Calls were spread across several providers, so one run of the step cost about $0.25, close to four times what we expected. After we pinned the calls to one provider, 95 to 99% of the prompt tokens came from cache from the second round on. The first round cost about $0.07, and each later round stayed under one cent.

## Before a tool call: what the agent can reach

The check before a call applies to commands. Three more limits go with it and set what the agent sees and can reach.

- **Commands:** the agent may search, read, create files and edit them. It may run only the repo's own check commands, never a command it wrote itself.
- **Withheld scenarios:** the verification scenarios reserved for the reviewer never enter the implementing agent's prompt.
- **Environment:** the processes it starts get environment variables with no secrets among them.
- **Its own rules:** a branch opened by the factory may not change the CI workflows or the files that describe the factory's rules, and may not delete tests.

The last rule is checked on the pull request, outside the loop. It exists so that the agent cannot rewrite the things that check it.

These limits narrow what the agent can do, but they do not isolate it, since by running the tests the agent indirectly runs code it wrote. What separates the runs from each other is that each works in a clone of its own, with processes that receive no secrets. That is still no substitute for a sandbox, so we run the repo's check command in a separate, throwaway container. The container sees only that clone, the tests run in it without network access, and it is started by a separate process that holds neither a database credential nor a model key.

## After the loop: checks, review, a person

The factory does not accept the model's word that the work is done. It runs the repo's check command, and if that fails, the failure goes back to the model, which gets at most two attempts to fix it. It also checks that the commit contains exactly the change the checks let through.

The pull request opens as a draft and waits for CI. If someone has pushed to the branch in the meantime, the factory runs the checks again before the review, because the earlier result no longer describes that commit. Then comes the review, done by a separate model call in a fresh context. Of the earlier steps the reviewer sees only the approved plan, the diff and the acceptance criteria, plus the verification scenarios we kept from the implementing agent.

We do not take the review's outcome from the reviewer's summary. If a criterion is unmet or a finding is blocking, the harness requests changes, whatever the model writes at the end. A second call, also in a fresh context, confirms or rejects each blocking finding, and a rejected finding becomes a note.

In the end a person decides on the merge. Why it has stayed that way is the subject of our article [Where the Human Stands](/posts/human-on-the-loop-agent-autonomy).

## What no automated check sees

We build the factory partly with the factory, so some of its tasks change its own code. One of those tasks was to cut the cost of model calls.

Until then we paid for the models per token, through an API. The agent proposed putting its own command-line client on the factory's server and running it on a subscription, because the better models are cheaper that way than per token.

The arithmetic was right, yet the solution did not go into production, for two reasons. A subscription covers one person's ordinary use, and a queue of tasks running unattended on a server is not that. Through the API we also call the models on terms under which the provider does not retain our requests, and we could not have promised that on the subscription.

The agent had, after all, done what the task asked, since its solution would have cut the cost. None of the checks above looks at terms of use or at a data-handling commitment, so a person had to decide on the proposal.

## A loop does not always pay off

A loop costs more than a single call, so we measured step by step whether it pays off.

For implementation we tried three variants on tasks fixed in advance. A run counted as successful when its result passed checks written for the task in advance. When the model wrote the whole change in one answer, without tools, none of 3 tasks succeeded. Our own tool loop succeeded on only 1 of the 3 tasks. A mature coding agent with its own loop, by contrast, solved 8 of 9 tasks in all three repetitions, and 26 of the 27 runs succeeded.

The sample is small, the measurements did not cover the same number of tasks, and the third variant is a different agent, so we cannot separate the causes of the difference precisely. Even so, it does show that no task succeeded without tools, and that in these runs the mature coding agent did better than our own tool loop.

For the research step the loop did not pay off. There the agent finds out which parts of the codebase a task touches. In three comparisons the multi-round variant never gave a measurably better result and cost two to three times as much, so we left it switched off.

Whether a step should run in a loop is, in our view, not a matter of principle. Both variants can be run on a fixed set of tasks, and the success rate and the cost show which one pays off.

## What the run data showed

Those measurements ran on tasks fixed in advance. The factory's production runs show something else. Of its several dozen earlier implementation runs, close to 70% failed, and close to three quarters of the money spent on implementation went to them. The great majority of those runs date from the time when the factory's default was still the variant without tools. In absolute terms this is not much money, since these ran on our own repos, each with a budget of a few dollars. With a failure rate like that, though, there was no point in carrying on unchanged. Fortunately the factory rests on simple foundations. Tasks are text files in a git repo, and the plan, the review and the manual merge do not depend on where implementation runs. So a task can also be worked on locally, through the same steps.

Not every failed run stopped because of bad code. About 17% of them stopped because the model could not be reached and 7% because of the model's output. The rest, roughly three quarters of them, ran before the factory recorded why a run stopped, so we can no longer say whether the code was at fault. Since early October every failed run gets a failure class that shows whether it stopped at the provider, the model's output, the budget, the time limit or the checks. So a check is complete only when it also records why it stopped a run.

## Start by drawing the loop

A team that runs agents should draw its own loop and mark the four points on it: before the loop, at the start of a round, before a tool call and after the loop. Next to each, write what is checked there and what the check records when it stops a run.

Where a point is empty, nothing at that point checks what the model asks for. For many tasks that is acceptable. For a task that can cost a lot, reaches secrets, or could change its own checks, the check has to be written first. What can be handed to an agent depends, in our view, more on this drawing than on the model.

If it is unclear how far the checks of an existing system can be relied on, our [two-week architecture review](/platform-modernization-review) covers the delivery pipeline as well.

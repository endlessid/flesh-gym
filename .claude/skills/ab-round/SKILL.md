---
name: ab-round
description: Run one round on The Flesh. Rough stills first, checked by fresh eyes, then the designer picks, then only his picks are built, reviewed and written into the handoff page.
argument-hint: [what to find out this round, or the designer's feedback]
disable-model-invocation: true
---

Run one round. You are the orchestrator: you brief the other agents, integrate their work and report to the designer. The stills in part one you make yourself. In part two, leave building to the builders, except for fixes under about ten lines.

This round: $ARGUMENTS

A round has two parts, and **the designer's pick stands between them**. Rounds 05 to 07 built first and showed later, and nine versions of the boy's place were thrown away. A rough still costs minutes, a playable page costs hours.

Start every round in a new conversation. `CLAUDE.md` and `HISTORY.md` hold all that the next one needs.

## Part one: pictures

1. **Orient.** Read `CLAUDE.md`, `HISTORY.md` and the newest release folder with its `notes/`. If the designer has just given feedback or made a choice, first write it into `HISTORY.md` and bring "What the designer is asking for now" in `CLAUDE.md` up to date.
2. **Write the goal so that it can be checked.** For each question, in `<round>/notes/goal.md`:
   - The experience goal in one sentence, in the designer's own words where he gave them.
   - Three to five checks, each with a clear yes or no. Use his numbers. "No single blow shows a change", "she sees him from the doorway", "a child of 0.30 m fits and she does not".
   - The entries under "Rejected directions" in `HISTORY.md` that this question could run into, copied out.
   If the goal is unclear, ask him one question now.
3. **Make rough stills.** Three options for each question that differ in principle, and up to six if he has asked for a wide search. Plain grey shapes at true size, the player character in the picture for scale, the same camera for all, one at the height she really sees it from. No skin, no polish, no controls. If something changes over time, two stills: before and after. Save them as `<round>/stills/<question>-<letter>.jpg` with `node tools/shot.mjs`, and one sheet per question.
4. **Check the stills before he sees them**, both at once:
   - `fresh-eyes` gets the picture files under neutral names and nothing else.
   - `production-reviewer`, in its stills mode, gets the pictures, `goal.md` and `HISTORY.md`.
   Redraw or drop whatever breaks a check, meets a rejected direction, or scores 3 or more as a part of a body. Two loops at most.
5. **Show him, then stop.** One sheet per question. For each option: its letter, one line on what is different, a price in one word, and any doubt that is left. Ask him to answer with letters. **Build nothing until he has picked.** If he is not there, leave the stills and end the round here.

## Part two: build what he picked

6. **Record the pick** and his reasons in `HISTORY.md`: kept (still open), dropped (final), and not marked (undecided). If kept options cannot be in the same version, group them into routes, give each route a letter and say in one line what holds it together.
7. **Paper work, in parallel.** Only what this round needs: `metrics-researcher` if a size is missing or disputed, `kit-designer` if the part list or part sizes are in question.
8. **Foundation.** If the round needs a new harness, one `variant-builder` builds it with the first page and writes `BUILDING.md`. Check it yourself, then commit before fanning out, so every builder starts from the same files.
9. **Fan out.** One `variant-builder` per question, in parallel, each with the picked still and `goal.md` as its target. Each owns its own files and nothing else.
10. **Integrate.** Apply the shared-file changes the builders asked for, and run `node tools/shot.mjs` on every variant.
11. **Independent checks, in parallel.** `playtester` on everything, against the checks in `goal.md`. `fresh-eyes` on unlabelled pictures. `production-reviewer` for the prices. Give them files only, never a builder's explanation.
12. **Fix.** Send defects back to the builder that owns the file. Two loops at most; after that, list what is still wrong.
13. **Publish.** Update the root `index.html` and `README.md`, add the round to `HISTORY.md`, commit.
14. **Report to the designer.** For each question: what was built, which checks it passes or fails, the price in one line, known defects. End with a numbered list of what he needs to decide. Give your own view only if he asks.

## When he decides something

Do all three in the same sitting:

- Write the decision and his reason into the round's entry in `HISTORY.md`, and anything he dropped into "Rejected directions". A direction that he keeps is not a decision yet.
- Update the page in `handoff/`: fill the gap that waited for this, or change what is no longer true. Routes that are still in the running can stand there as the two or three ways to do it. Only what he has called settled goes under "What has to stay".
- Search `.claude/` and `CLAUDE.md` for whatever he has just dropped, and take it out. Role files say how to work. What the design is stands only in `CLAUDE.md` and `HISTORY.md`.

## How to brief a subagent

A subagent starts with no memory of this conversation. Every brief has five parts:

1. **Goal and why.** What the designer wants to learn from this piece of work.
2. **Read first.** The exact files.
3. **Deliverable.** What to produce and where it goes.
4. **Limits.** The files it owns, what it must not touch, and the reason for each limit.
5. **How it will be checked.** The checks from `goal.md`, and what the playtester and the reviewer will look for.

`fresh-eyes` is the exception: it gets pictures and no brief at all.

Never pass one agent's argument to a reviewer. A reviewer who has read the case for a design is no longer independent.

## Which model does what

The designer's rule: keep full strength where quality is decided, and do not spend the strongest model on simple work.

- Strongest model: the orchestrator, the kit designer, the builders, the production reviewer and the fresh eyes.
- A lighter model: the playtester, the metrics researcher, and one-off chores such as a small fix with a known cause or a batch of screenshots. Their role files already set this.

## When agents disagree

The designer's stated wishes come first, the newest before the older ones. Then what `HISTORY.md` records as decided or rejected, then the metrics, then the production review. List every conflict in the report so he can overrule it.

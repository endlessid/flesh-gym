---
name: page-design
description: How a page of this repo is laid out - a tool for comparing options, with clear weight, few words and no clutter. Read before building or changing any page, panel, label or front-page entry.
---

# Designing a page here

The page is a tool. One person opens it, often on a phone, looks at a 3D picture, flips between versions, and decides which ones to keep. He reads little, gets lost when everything is equally loud, and leaves when the screen moves everywhere.

Two mistakes have been made already. Avoid both:

1. **Everything at once.** All controls, all explanations and moving previews on one screen, all the same size.
2. **Nothing but names.** So little that one cannot tell what an option does.

## Before writing anything

Answer in one line each. If an answer is "it is usual", think again.

- What does he do on this screen? One verb: flip, compare, pick, look.
- What is the one thing that leads? Name it, then make it win by size, weight and the space round it.
- What does he need in order to decide? That stays in sight. What does he need once in ten visits? That goes to the edge or into the notes.

## The frame

It is the frame of a workshop for user-interface parts: what there is, the thing itself, what can be changed about it, what is known about it.

| Place | What stands there | Kind of control |
|---|---|---|
| Left column | The questions, the open one unfolded into its numbered options | list |
| Line above the picture | From where (left end), what to show (right end) | tabs, tick boxes |
| The picture | Nothing but what belongs to the picture: sizes, spoken lines, a scrubber at its lower edge | - |
| Line below the picture | Play, and when | one button, one segmented control |
| Panel under that | Name, one line, for, against, cost, keep and drop | text, two buttons |

- One kind of choice has one place and one kind of control, the same on every page. Two controls that lead to the same thing are one too many.
- The way through the pages keeps quiet: dim, small, always in the same place. It must not compete with the picture or the name.
- The panel has a fixed height, so that nothing jumps when one flips.
- A phone is laid out anew, not squeezed: picture and its controls stay on top, the words scroll under them, the buttons pressed most are at the bottom under the thumb. At 390 by 700 the name, the line and both reasons are in sight without scrolling.

## Weight

Four steps of text, and no fifth:

| Step | For | Size on a wide screen | Colour |
|---|---|---|---|
| Lead | the open option's name | 24, bold | ink |
| Read | what it does | 16 | text |
| Press | options, tabs, buttons, reasons | 14.5 | text; the open one ink and bold |
| Label | "For", "Cost", numbers | 13 | quiet |

- Weight and colour separate more than size does. Two sizes one point apart separate nothing.
- Blur your eyes at a screenshot. One thing has to stand out, then a second. If it is an even carpet, it is not done.
- Group by distance first, then by a slightly lighter ground, and by a line only where two areas meet. No boxes inside boxes.
- Everything sits on a grid of 4 px, and things under each other share a left edge.

## Colour

The colours of the first rounds: soot, parchment, blood and lantern light. A cool grey with a blue accent was tried and read as the website of a software company.

| Name | Value | Meaning |
|---|---|---|
| ground, raised, pressed | `#151010`, `#241b18`, `#3a2b23` | three steps of soot |
| ink, text, quiet | `#f3e8d2`, `#d3c5aa`, `#9c8b74` | parchment: leads, is read, steps back |
| open | `#e6a94f` | ochre: this one is open |
| go | `#d2702f` | ember: the one thing to press first |
| keep, drop | `#a3bd6c`, `#dd6a57` | moss and red: kept, dropped |
| blood | `#b8362f` | the title, nothing else |

A colour never stands alone: there is a tick, a cross or a word with it. No gradients, no glow, no blur. Corners are nearly square (3 px), which is what is left of the pixel look of the first rounds.

**The title has lettering of its own**, a blackletter drawn in pixels (`fonts/title.css`), at 24, 48 or 72 px. It is for "The Flesh" only. Everything that has to be read or pressed stays in the plain system font.

## Words

- A name says what one sees, in two to five words. Someone who has never seen the page must know what he will get.
- One line says what it does: a subject, a verb, what follows. Under 90 characters.
- One reason for and one against, about ten words each. The best one, not all of them. No full stop.
- A number is a digit, also at the start of a line: "Compare all 50", "3 visits". A word such as "fifty" has to be read, a digit is seen. The exception is "one" where it counts nothing: "one by one", "on one side".
- A quantity is drawn as well as written: the budget is 5 dollar signs, so many of them lit, and a word from "very cheap" to "very expensive". "Small" was taken for the size of the thing, and work days looked more exact than a guess can be. What counts is which option is dearer than which.
- Never ask for reasons on a page. He says them in the conversation.
- If a title says it, nothing repeats it. Everything longer goes into the round's notes.

## Pictures

- One still picture for a thing, and it must show what makes it different.
- Nothing moves until he presses play.
- On a page with many options show one group at a time.

## Before it goes out

- Screenshots at 1440x900, 1280x800, 1100x720, 390x760 and a phone on its side, in the less common states too.
- Step through every option and measure that no text is cut and nothing runs over.
- Press everything at random for a while and read the console.
- Every option, stage and view is one or two presses away, also with the keyboard: up and down for options, left and right for stages, space for play.
- Hit areas of at least 40 px on a phone. Visible focus. Words for every icon.

## Where this comes from

Put together in our own words from these, and from what the designer said in round 09:

- https://github.com/Dammyjay93/interface-design (MIT): interfaces for tools, not for marketing; one focal point, weight before size, density as a decision.
- https://github.com/pbakaus/impeccable (Apache-2.0), its chapters on tools, layout, type and leaving out: familiar controls in familiar places, no costume, structure that changes with the screen.
- https://github.com/emilkowalski/skills (MIT), its skill for showing several versions behind a picker: the picker is not part of the contest, one version at a time and full size, switching without animation.
- https://linear.app/now/behind-the-latest-design-refresh: navigation steps back so that the work stands out; structure is felt, not seen.
- https://storybook.js.org/docs/get-started/browse-stories: the frame of list, canvas, toolbar and panel.

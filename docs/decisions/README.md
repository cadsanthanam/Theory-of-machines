# Decision packs

These packs put every open question of the project into short cards, so that faculty or the owner can answer each one in about a minute without reading code.

| Pack | For | Cards |
|---|---|---|
| [Chapter 1, mechanisms and machines](CH01-faculty-decisions.md) | Faculty | 36 |
| [Chapter 2, kinematics](CH02-faculty-decisions.md) | Faculty | 18 |
| [Owner pack](OWNER-decisions.md) | Project owner | 36 |

Prepared on 22 December 2026 against commit `2f8ea5d`. File and line references are correct for that commit only.

## Working decisions meanwhile

- [Working decisions](WORKING-DECISIONS.md): one row for each of the 90 cards. They were taken by the coordinating agent under the owner's standing delegation of 22 December 2026, so that draft work can go on. Each one is provisional until the owner or faculty ratify it on the card. The file ends with the work packages.
- [Proposed amendments](PROPOSED-AMENDMENTS.md): exact wording for clauses of the master and chapter specifications. Nothing in it is in force.
- [Open questions of 22 December 2026](OPEN-QUESTIONS-2026-12-22.md): the questions that the draft topics leave open, in one table for the owner and one for each chapter. It includes the gears chapter, which has no pack yet.

A working decision is not an answer to a card. The decision lines stay empty until a person fills them in.

## What the packs are not

- They are **not a specification** and give no authority to change code or content. The three kinds of specification are the [master SSOT](../../SSOT.md), the chapter SSOTs and the topic SSOTs (master P2).
- They approve nothing and close nothing. A proposal on a card is the opinion of an AI agent. An empty decision line means that the question is open.
- If a card and a specification differ, the specification is right.

## How to answer

1. Start with the table at the top of a pack. The first group blocks the most work.
2. Write the letter of the option, or your own answer, on the line "Decision / by / date".
3. Give the name of the person who decided and the real date. For a faculty question that is a faculty member; the owner or an agent cannot answer in their place.
4. Do not write private notes, student names, email addresses or quotations from books into these files. The repository is public.

## How the owner records a decision

A decision counts only when it stands in the file that governs the subject.

1. **Find the place.** The card gives the repository id and the line. A chapter item (OI, FK, AM) goes into the chapter SSOT, a topic item into the topic SSOT, a platform rule into the master SSOT.
2. **Write it there**, next to the item: the decision, who decided, the date, and what is still open. Add a line to the change log of that file. A change to the master needs a master revision.
3. **Keep the evidence tag honest.** Replace "unchecked" by a source only when somebody has looked at the source.
4. **Then change code, content and tests** in a separate, reviewed change that names the decision.
5. **Update [STATUS](../STATUS.md)** and write the commit of the SSOT change on the card, so that the card shows where the decision now lives.

Recording a decision does not release a topic. Every topic stays a draft until its own gate in the master (Q3 and Q4) has passed.

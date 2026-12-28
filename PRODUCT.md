# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The demo has three audiences. The owner confirmed all three on 2026-12-28.

- **Curious developers.** They write code and want to see how a genetic algorithm works. They arrive from GitHub, a blog post, or a shared link.
- **The general public.** They have no programming background. The page must explain each term in plain words.
- **Students and teachers.** They use the demo in a lesson about evolution or optimization.

The demo is not made for people who judge the owner's work. The owner did not select that audience.

## Product Purpose

The demo shows a genetic algorithm at work. Hermit crabs evolve to fit a shell that the visitor selects or draws.

A visit succeeds when the visitor understands the algorithm. After one run, the visitor can explain selection, crossover, and mutation.

The owner ranked three other results below this one: the effect of the mutation rate, play, and a show of craft.

## Positioning

The repository supports these points. The owner did not confirm them in the interview.

- The visitor sets the goal. The visitor draws a shell, and the crabs must fit that shape.
- Two isolated beaches run the same search with different mutation rates. The visitor compares the two results directly.
- The visitor can edit the 21 genes by hand and try to beat the algorithm.
- The demo is a sequel to the owner's 2016 conch shell project.

## Operating Context

- The visitor opens one page in a browser. The page needs no account and no install.
- The live demo is at https://genetic-algorithm.space.fast/.
- The source is public at https://github.com/ecairol/hermit-crab-genetic-algorithm under the MIT license.
- A default run on the Conch shell takes some hundreds of generations. The run stops when each beach goes 200 generations without a clear gain.

## Capabilities and Constraints

Confirmed requirements:

- The demo must work as well on a phone as on a large screen.

Current functions, from the code:

- Three preset shells (Conch, Spiral, Horn) and a shell that the visitor draws in one stroke.
- Two beaches of 120 crabs, Normal and Radioactive. A slider sets the radiation from 1 to 4 times the mutation of the Normal beach.
- A fit score per beach, a chart of the fit, and a slider to look back at each past generation.
- A change of shell during a run. The same crabs must adapt.
- A gene editor with 21 sliders.

Terms that the page uses: fit, gene, generation, mutation, radiation, beach, population.

Current facts that are not binding. The owner did not select these as facts to keep, so future work can change them:

- The hermit crab and shell story, the two beaches, and the link to the 2016 project.
- The stack: TypeScript, Canvas 2D, a Web Worker, Vite, no framework, and a static build with no server code.

Not decided:

- The product name. The page title is "Genetic Algorithm Demo", and the repository name is "Hermit Crab Genetic Algorithm".

## Brand Commitments

- All copy follows ASD-STE100 Simplified Technical English. This is the owner's standing rule for all text.
- Copy does not use the sentence pattern that denies one reading and then gives a corrected one.
- The story is wild hermit crabs on two isolated beaches. The copy uses the algorithm terms: fit, selection, crossover, mutation. The copy has no judge, no breeder, and no show. The owner removed those words on 2026-12-28.

## Evidence on Hand

- The working demo and its source code.
- `README.md`, which explains the genes, the score, and the steps of the evolution.
- A measured result from 2026-12-28: with one beach of 120 crabs and 12 seeds per shell, 3 times the normal mutation gave a lower fill on all three preset shells.
- `docs/screenshot.png`, which shows an older version with four families. It is out of date.

There are no testimonials, user numbers, or press items. Future work must not invent them.

## Product Principles

1. **Teach first.** Each part of the page helps the visitor understand selection, crossover, or mutation.
2. **Use plain words.** The general public is one of the three audiences, so the page explains each term where it appears.
3. **The phone visit is a full visit.** No function is available only on a large screen.
4. **Access is a requirement.** Each change must keep the page at WCAG 2.2 level AA.

## Accessibility & Inclusion

The required standard is WCAG 2.2 level AA. This includes contrast, keyboard use, and screen reader support.

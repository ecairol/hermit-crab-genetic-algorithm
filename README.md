# Hermit Crab Genetic Algorithm

This is a sequel to [conch-shell-genetic-algorithm](https://github.com/ecairol/conch-shell-genetic-algorithm), a small experiment from 2016 in which triangles evolved to match a triangular shell. That experiment was inspired by [Machine Learning: Introduction to Genetic Algorithms](https://burakkanber.com/blog/machine-learning-genetic-algorithms-part-1-javascript/) by Burak Kanber.

In this new demo, you can select different types of shells or even draw one yourself. Two isolated beaches have the same type of shell, and the crabs on the Radioactive beach mutate more. Watch both hermit crab populations evolve to fit it.

**[Try the live demo](https://genetic-algorithm.space.fast/)**

![The demo page: the two beaches with a spiral shell and their best crabs, a chart of the fit, and the first step of the lesson](docs/screenshot.png)

This is an interactive demo of a genetic algorithm. The crabs on two beaches mix their genes and mutate to fit your shell. When both beaches stop improving, the best crab on each beach moves in.

## What you can do

- **Pick or draw a shell.** Start with the conch, the spiral, or the horn, or draw your own in one stroke.
- **Change the shell after a run.** The same crabs must adapt to the new one.
- **Look back in time.** A slider shows the best crab of every past generation.
- **Compare the beaches.** The Normal beach and the Radioactive beach have the same type of shell. A slider sets the radiation.
- **Follow the colors.** Children inherit their color, so you can see one line of crabs take over a beach.
- **Edit the genes yourself.** Move 21 sliders, or click "Mutate a little", and try to beat evolution by hand.

## Run it locally

```bash
git clone https://github.com/ecairol/hermit-crab-genetic-algorithm.git
cd hermit-crab-genetic-algorithm
npm install
npm run dev
```

| Command | Result |
|---|---|
| `npm run dev` | Starts a local server |
| `npm test` | Tests the shell geometry and runs the evolution on four shells |
| `npm run build` | Checks the types and writes a static site to `dist` |

The project was developed with Node.js 24. The built site needs no server code.

## How it works

### The genes

Each crab is a list of 21 numbers from 0 to 1.

| Genes | Count | Effect |
|---|---|---|
| Body width | 7 | The thickness of the body, from head to tail |
| Body bend | 7 | The curve of the body, from head to tail |
| Head and pose | 7 | Place in the mouth, first direction, body length, claw size, claw balance, eye stalks, and color |

Claw balance, eye stalks, and color do not affect the score.

### The score

The score is a fit from 0% to 100%. The fit rises when the body of a crab fills the shell and its claws close the mouth. The fit falls when the body:

- pokes out of the shell
- crosses or squeezes into a wall
- folds over itself

### The evolution

1. The app creates two beaches of 120 random crabs. No crab moves between the beaches.
2. On each beach, crabs with a better score are more likely to become parents.
3. Most children mix the genes of two parents. Small random mutations then change some genes.
4. On the Radioactive beach, mutations occur more often and change the genes more. A slider sets the radiation from 1 to 4 times the mutation of the Normal beach. The default is 3.
5. The two best crabs of each beach pass to the next generation without a change.
6. The run stops when 200 generations pass without a clear improvement on each beach.

### Evolution finds loopholes

Early versions of the score had gaps, and the crabs found them. Short, fat crabs bulged through the walls at almost no cost. Later, crabs pushed their tails out through the tip of the horn. The score now counts all body area outside the shell.

## Code

There is no framework. The page uses TypeScript, Canvas 2D, and a Web Worker.

| File in `src` | Purpose |
|---|---|
| `geometry.ts` | Cleans the drawn stroke and finds the mouth of the shell |
| `shell.ts` | Maps the distance to the nearest wall and the path length from the mouth |
| `crab.ts` | Turns genes into a body |
| `fitness.ts` | Scores a crab in a shell |
| `evolution.ts` | Runs selection, crossover, and mutation on the two beaches |
| `worker.ts` | Runs the evolution away from the main thread |
| `render.ts`, `chart.ts` | Draw the shell, the crabs, and the chart |
| `main.ts`, `lab.ts` | Control the page and the gene editor |

## Known limits

- After a shell change, the crabs can get stuck in a poor fit. "New population" starts again from random crabs.
- In a spiral, the crab usually leaves the innermost coil empty.

# Hermit Crab Genetic Algorithm

This is a sequel to [conch-shell-genetic-algorithm](https://github.com/ecairol/conch-shell-genetic-algorithm), a small experiment from 2016 in which triangles evolved to match a triangular shell. That experiment was inspired by [Machine Learning: Introduction to Genetic Algorithms](https://burakkanber.com/blog/machine-learning-genetic-algorithms-part-1-javascript/) by Burak Kanber.

In this new demo, you can select different types of shells or even draw one yourself. There are also four families of crabs that compete for the same shell. Watch the hermit crab population evolve to fit it.

**[Try the live demo](https://genetic-algorithm.space.fast/)**

![The demo page: a spiral shell beside the best crab, a chart of the fit, and a sample of the four crab families](docs/screenshot.png)

This is an interactive demo of a genetic algorithm. Four families of crabs breed, mutate, and compete for your shell. When they stop improving, the best crab moves in.

## What you can do

- **Pick or draw a shell.** Start with the conch, the spiral, or the horn, or draw your own in one stroke.
- **Change the shell after a run.** The same crabs must adapt to the new one.
- **Look back in time.** A slider shows the best crab of every past generation.
- **Follow the families.** Children inherit their color, so you can see one family take over.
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

A crab scores points when its body fills the shell and its claws close the mouth. It loses points when its body:

- pokes out of the shell
- crosses or squeezes into a wall
- folds over itself

### The evolution

1. The app creates four families of 60 random crabs.
2. In each family, crabs with a better score are more likely to become parents.
3. Most children mix the genes of two parents. Small random mutations then change some genes.
4. The two best crabs of each family pass to the next generation without a change.
5. Every 30 generations, a copy of each family's best crab joins the next family.
6. The run stops when 200 generations pass without a clear improvement.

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
| `evolution.ts` | Breeds the families |
| `worker.ts` | Runs the evolution away from the main thread |
| `render.ts`, `chart.ts` | Draw the shell, the crabs, and the chart |
| `main.ts`, `lab.ts` | Control the page and the gene editor |

## Known limits

- After a shell change, the crabs can get stuck in a poor fit. "New population" starts again from random crabs.
- In a spiral, the crab usually leaves the innermost coil empty.

---
name: Genetic Algorithm Demo
description: A beach palette and flat foam sheets for a hermit crab genetic algorithm.
colors:
  ocean: "#a9d6ec"
  deep: "#14506e"
  foam: "#f6efde"
  sand: "#e9d3a3"
  dune: "#d8b46a"
  ochre: "#7d5210"
  green: "#2a6f47"
  ink: "#102a3c"
  edge: "#788385"
  rule: "rgb(16 42 60 / 0.3)"
  error: "#8a1e0d"
  shell-hollow: "#fbf6ea"
  shell-wall: "#ffd9a0"
  shell-stitch: "#e8924f"
typography:
  display:
    fontFamily: "'Besley Variable', Georgia, serif"
    fontSize: "clamp(2.25rem, 3.6vw, 3.25rem)"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "'Besley Variable', Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "'Besley Variable', Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.1
  subtitle:
    fontFamily: "'Besley Variable', Georgia, serif"
    fontSize: "1.1rem"
    fontWeight: 700
    lineHeight: 1.1
  numeral:
    fontFamily: "'Besley Variable', Georgia, serif"
    fontSize: "4.25rem"
    fontWeight: 900
    lineHeight: 0.9
  numeral-sm:
    fontFamily: "'Besley Variable', Georgia, serif"
    fontSize: "3rem"
    fontWeight: 900
    lineHeight: 1
  lede:
    fontFamily: "'Libre Franklin Variable', system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 600
    lineHeight: 1.45
  body:
    fontFamily: "'Libre Franklin Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Libre Franklin Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.55
  note:
    fontFamily: "'Libre Franklin Variable', system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: "0"
  sm: "4px"
spacing:
  pad: "clamp(1rem, 3vw, 2.5rem)"
  xs: "0.5rem"
  pen-gap: "0.75rem"
  md: "1.25rem"
  lg: "2rem"
components:
  sheet:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1.25rem"
  sheet-lesson:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "2rem 2rem 2.25rem"
    width: "31rem"
  button:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 1rem"
    height: "2.5rem"
  button-hover:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
  button-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.foam}"
  button-pressed-hover:
    backgroundColor: "{colors.deep}"
    textColor: "{colors.foam}"
  button-primary:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 1rem"
    height: "2.75rem"
    width: "9.5rem"
  button-primary-hover:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
  button-link:
    textColor: "{colors.foam}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 0.25rem"
    height: "2.5rem"
  segment:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.35rem 0.75rem"
  segment-checked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.foam}"
  band:
    backgroundColor: "{colors.deep}"
    textColor: "{colors.foam}"
    rounded: "{rounded.none}"
    padding: "0.65rem 1.25rem"
  band-radioactive:
    backgroundColor: "{colors.dune}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.65rem 1.25rem"
  beach-floor:
    backgroundColor: "{colors.sand}"
    rounded: "{rounded.none}"
  fit-panel:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    typography: "{typography.numeral}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.25rem"
---

# Design System: Genetic Algorithm Demo

## Overview

**Creative North Star: "The Two Beaches"**

The page puts two beaches on an ocean ground. A light ocean blue ground holds foam beige sheets. Each sheet is a flat piece of paper with square corners. The two beach cards have sand floors and name bands. Each beach card has a slab numeral for the fit. A printed show catalogue is the visual source of this look.

The system has high contrast and few colors. Navy ink carries all text. A fat slab face carries names and numerals, and a sans face carries text. Each step of the lesson sits next to its live evidence.

The user pinned the palette in these words: "light blue ocean, beige from the ocean foam, and sand color, green for minor things." The user rejected a palette that green leads. A finish review removed a yellow beach floor because yellow is outside the pinned palette. The owner later removed the show words from the copy, and the look stayed the same.

**Key Characteristics:**

- A light ocean blue ground with flat foam beige sheets.
- Sand beach floors below name bands, with a slab numeral for the fit of each beach.
- Fat slab names and numerals in navy ink.
- Green only on small marks.
- A second signal for each state: a dash, a shape, or a text label.
- Square sheets and 4px buttons.

## Colors

The palette is a beach: one light blue, one deep blue, three sand tones, one brown, navy ink, and a small green.

### Primary

- **Ocean** (`ocean`, #a9d6ec): The ground of the page and of the dialog. The browser theme color uses the same value.
- **Deep Ocean** (`deep`, #14506e): The generation bar, the Normal beach name band, and the Normal chart line. The native controls use this value as their accent color.

### Secondary

- **Foam** (`foam`, #f6efde): All sheets, the fit panels, the default button, and the text on deep bands.
- **Sand** (`sand`, #e9d3a3): The beach floors, the primary button, the button hover, the footer, and the stage panel in the dialog.
- **Dune** (`dune`, #d8b46a): The Radioactive beach name band. Navy ink sits on this band.
- **Ochre** (`ochre`, #7d5210): The Radioactive chart line and its mark in the chart key. Ochre has no other use.

### Tertiary

- **Mark Green** (`green`, #2a6f47): Mutation marks, the radiation slider, link underlines, and the mutated-genes bars. In the gene editor, a green ring marks the selected body segment.

### Neutral

- **Navy Ink** (`ink`, #102a3c): All text, button borders, step rules, canvas outlines, the focus ring, and the pressed state.
- **Edge** (`edge`, #788385): The 1px borders of empty gene cells, bars, segments, and the ruled rows.
- **Rule** (`rule`, navy ink at 30%): The 1px line above each figure. The chart grid lines use navy ink at 25%.
- **Error** (`error`, #8a1e0d): The text of an error message only.

### Illustration

These three colors draw the shell on a canvas. Use them only for the shell.

- **Shell Hollow** (`shell-hollow`, #fbf6ea): The inside of the shell. The selected chart markers use it as a 2px outline.
- **Shell Wall** (`shell-wall`, #ffd9a0): The 9px band of the shell wall, inside a 15px navy ink outline.
- **Shell Stitch** (`shell-stitch`, #e8924f): The short dashes along the shell wall.

Each crab gets its color from its hue gene. The body uses `hsl(hue 80% 74%)` with bands at 68%, and the skin uses `hsl(hue 78% 58%)`. A crab color is data and stays outside the palette tokens. The eyes are white.

### Named Rules

**The Pinned Palette Rule.** The user pinned ocean blue, foam beige, and sand. A new surface color must come from these three families.

**The Minor Green Rule.** Green goes only on small marks: mutation marks, a slider, a link underline, a thin bar. Green never fills a sheet, a band, a button, or a headline.

**The Second Signal Rule.** Hue never carries a state alone. The Radioactive chart line has dashes. The selected chart markers have different shapes. Mutation marks are circles, and gene source cells are squares.

**The Mirror Rule.** The canvas code cannot read the CSS tokens when the module loads. `src/render.ts` holds copies of the palette as constants. Change a color in `src/style.css` and in `src/render.ts` in the same commit. Both beach floor constants in `src/render.ts` equal the sand token.

## Typography

**Display Font:** Besley Variable (with Georgia, serif)
**Body Font:** Libre Franklin Variable (with system-ui, sans-serif)

**Character:** Besley is a fat slab face for names and numerals. Libre Franklin is a plain sans face for instructions and labels.

### Hierarchy

- **Display** (900, `clamp(2.25rem, 3.6vw, 3.25rem)`, 1.1, -0.015em): The page title only.
- **Headline** (900, 2.25rem, 1.1, -0.01em): The head of the lesson sheet and of the dialog. The head of the lesson sheet is 1.9rem below 600px.
- **Title** (700, 1.5rem, 1.1): Step names. The beach names use the same face and weight at 1.35rem. The Layout section gives the smaller sizes.
- **Subtitle** (700, 1.1rem, 1.1): Figure names.
- **Numeral** (900, 4.25rem, 0.9): The fit of the best crab on each beach card. The value is 3rem from 600px to 1199px. The value is 2rem below 600px.
- **Numeral Small** (900, 3rem, 1): The generation count and the step numbers. The gene editor readouts use `clamp(2rem, 4vw, 3rem)`. The generation count is 2.5rem from 600px to 1199px and 1.7rem below 600px. The step numbers are 2.5rem below 1200px.
- **Lede** (600, 1.1rem, 1.45): The first paragraph below the title.
- **Body** (400, 1rem, 1.55): All text. The maximum line length is 62ch on the ground and 75ch in the dialog.
- **Label** (600, 1rem): Buttons, control names, chart keys, and the words next to a numeral.
- **Note** (400 or 600, 0.9rem, 1.45): Hints, figure notes, row names, and the footer.

All headings use `text-wrap: balance`. All paragraphs use `text-wrap: pretty`.

### Named Rules

**The Slab Numeral Rule.** Besley has a broken tabular zero. Never set `font-variant-numeric: tabular-nums` on a slab numeral. Give the numeral a `min-width` in `ch` to keep its place.

**The Two Faces Rule.** Besley carries names and numerals. Libre Franklin carries all other text, including the numbers in rows and on sliders. Libre Franklin can use tabular numerals.

**The Two Weights Rule.** Libre Franklin uses weight 400 for text and weight 600 for labels. Besley uses weight 700 for names and weight 900 for heads and numerals.

## Layout

The page is a grid of two columns inside a maximum width of 88rem. The left column has a maximum width of 31rem. It holds the title, the lede, and the lesson sheet. The right column is the live column. It holds the generation bar, the two beach cards, and the chart sheet. The chart sheet holds the chart and a controls row. The controls row holds the Speed segments and the radiation slider.

The live column is sticky at 1rem from the top. Its height is `min(48rem, 100dvh - 2rem)`. The beach cards fill the free height. On a window of 1200px or wider and shorter than 43rem, the live column scrolls with the page.

Below 1200px, the page has one column. Phones and tablets use this layout. The order is: title, beach cards, chart sheet, lesson sheet. On a screen taller than 44rem, the generation bar and the beach cards stay at the top of the screen during a scroll. The two beach cards stay side by side at all widths. The height of the beach floor is `clamp(10rem, min(24vw, 20dvh), 16rem)`.

The one-column layout has two size ranges. The table gives the values of each range.

| Part | Below 600px | 600px to 1199px | 1200px and wider |
| --- | --- | --- | --- |
| Fit numeral | 2rem | 3rem | 4.25rem |
| Label of the fit panel | 0.8rem | 1rem | 1rem |
| Padding of the fit panel | 0.4rem 0.6rem | 0.5rem 0.9rem | 0.75rem 1.25rem |
| Generation count | 1.7rem | 2.5rem | 3rem |
| Label of the generation bar | 0.85rem | 1rem | 1rem |
| Beach name | 0.84rem | 1.15rem | 1.35rem |
| Padding of the name band | 0.45rem 0.4rem | 0.5rem 0.9rem | 0.65rem 1.25rem |
| Head of the lesson sheet | 1.9rem | 2.25rem | 2.25rem |
| Step number | 2.5rem | 2.5rem | 3rem |
| Padding of the chart sheet | 0.9rem 0.8rem | 1rem 1.25rem | 1rem 1.25rem |
| Padding of the lesson sheet | 1.5rem 1.1rem 1.75rem | 2rem 2rem 2.25rem | 2rem 2rem 2.25rem |
| Minimum width of the primary button | 6.5rem | 6.5rem | 9.5rem |

The spacing rhythm has few steps. The page padding is `clamp(1rem, 3vw, 2.5rem)`. The gap between the beach cards and between the parts of the live column is 0.75rem. A sheet has 1.25rem of padding, and the lesson sheet has 2rem. Each lesson step has 2rem above its rule and 1.25rem below the rule. The step number sits in a 3rem column to the left of the step text. The column is 2.5rem below 1200px.

The gene editor is a dialog with a maximum width of 1240px. It has two columns: a sticky stage panel on sand, and a column of foam sheets. Below 1200px, the dialog has one column, and the stage panel stays at the top.

With a coarse pointer, each button and each slider has a minimum height of 2.75rem.

## Elevation & Depth

The system is flat. Color gives the depth: foam sheets on the ocean ground, sand floors below deep bands. A sheet has no shadow and no border.

### Shadow Vocabulary

- **Dialog lift** (`box-shadow: 0 1.5rem 4rem -1rem rgb(16 42 60 / 0.6)`): The gene editor dialog only. The backdrop is navy ink at 60%.
- **Sticky edge** (`box-shadow: 0 0.6rem 0.9rem -0.7rem rgb(16 42 60 / 0.55)`): Below the sticky beach cards only. The beach cards are sticky below 1200px on a screen taller than 44rem.
- **Hairline** (`box-shadow: inset 0 0 0 1px` in `edge`): The 1px border of a segment. It is a line and gives no depth.

### Named Rules

**The Flat Sheet Rule.** A sheet at rest has no shadow. A shadow shows only where one layer moves above a different layer: the dialog and the sticky beach cards.

## Shapes

Sheets, bands, beach floors, bars, and gene cells have square corners. Buttons and segments have a small radius (4px). The only full circles are the mutation marks and the round chart marker.

Lines have three weights. A 2px navy ink line separates lesson steps and surrounds a button. A 1px line in `edge` or `rule` separates rows and figures. A 3px line draws a chart series and the focus ring.

The scallop is the one ornament. A row of half circles makes the foam edge at the top of the footer. This edge is the only scallop on the page. The tab icon is a deep ocean disc with a scalloped ring of round dots.

Canvas drawings use a thick navy ink outline with round joins around flat fills. Earlier best crabs stay as faint copies of the same drawing.

## Components

### Buttons

- **Shape:** A small radius (4px), a 2px navy ink border, and a minimum height of 2.5rem. The text is Libre Franklin at weight 600.
- **Default:** Foam ground and navy ink text, with 1rem of side padding.
- **Primary:** Sand ground and sand border, 1.05rem text, a minimum of 9.5rem by 2.75rem. It sits on the deep generation bar. The page has one primary button. Below 1200px, its minimum width is 6.5rem.
- **Link:** A button that looks like a text link. It has no border and no fill. The text is foam with a 2px underline at an offset of 0.2em. The side padding is 0.25rem. The New population action uses it on the deep generation bar, to the left of the primary button. Below 600px, its text is 0.85rem and takes two lines.
- **Hover / Focus:** The default button changes to sand. The primary button changes to foam. The underline of the link button changes to sand. The background changes in 0.15s. The focus ring is 3px of navy ink with a 2px offset. On a deep band, the focus ring is foam.
- **Pressed:** A selected shell button has a navy ink ground and foam text. Its hover ground is deep ocean.
- **Disabled:** 50% opacity.

### Segments

- **Style:** A row of radio labels, each with a 4px radius and a 1px inset line in `edge`. A bold legend sits to the left.
- **State:** The checked segment has a navy ink ground and foam text at weight 600. The hover ground is sand.

### Sheets

- **Corner Style:** Square (0).
- **Background:** Foam on the ocean ground.
- **Shadow Strategy:** None. See the Flat Sheet Rule.
- **Border:** None. A 2px navy ink rule separates the steps inside the lesson sheet. A 1px rule sits above each figure.
- **Internal Padding:** 1.25rem. The lesson sheet has 2rem.

### Sliders

- **Style:** Native range inputs. The accent color is deep ocean.
- **Radiation:** The radiation slider has a green accent, because it sets the mutation. It sits on a full row of the controls row in the chart sheet, below Speed. Its range is 1 to 4 in steps of 0.1. The output text shows the value, for example "3× the mutation of the Normal beach".
- **Gene editor:** Seven vertical sliders in a row set one gene group. The hover ground of a slider is sand.

### Generation bar

A deep ocean bar with foam text. It holds the label "Generation" and a slab numeral (900, 3rem) on the left. It holds the New population link button and the primary button on the right, with a gap of 1rem. In look-back, the label reads "Past generation". Below 600px, the label sits above the numeral.

### Beach card

A beach card has three parts from top to bottom.

- **Name band:** A slab name (700, 1.35rem) with a small line icon. The Normal band is deep ocean with foam text. The Radioactive band is dune with navy ink text.
- **Floor:** A sand canvas. It shows the shell on the left and the best crab on the right.
- **Fit panel:** A foam panel with the slab numeral (900, 4.25rem) and the label "fit of the best crab". The numeral has a percent sign, for example "91%". The padding is 0.75rem by 1.25rem. The panel wraps its content. The numeral keeps its size. On a narrow card, the label moves below the numeral.

### Lesson step

A 2px navy ink rule starts each step. A slab numeral (900, 3rem) sits in a 3rem column to the left. The step name and the text sit in the second column. Figures and wide buttons use the full width of the sheet.

### Chart and key

The chart has two 3px lines on foam. The Normal line is solid deep ocean. The Radioactive line is ochre with dashes (8px on, 5px off). The key starts with the label "Fit of the best crab". The key shows the same two line styles next to the beach names. The selected generation has a round marker for Normal and a square marker for Radioactive.

### Gene lanes

A parents figure has three rows of 21 small cells: parent 1, parent 2, and mutated. An empty cell has a 1px `edge` border. A gene from a parent is a navy ink square. A mutated gene is a green circle. A 2px navy ink rule and a label below the cells name each group of seven genes.

### Meter bar

A bar of 0.7rem with a 1px `edge` border and a green fill. The width changes in 0.3s with `cubic-bezier(0.16, 1, 0.3, 1)`. The transitions stop when the visitor prefers reduced motion.

## Do's and Don'ts

### Do:

- **Do** put text in navy ink on ocean, foam, sand, or dune. Put foam text on deep ocean or navy ink.
- **Do** keep green on small marks only: mutation marks, the radiation slider, link underlines, and thin bars.
- **Do** give each state a second signal: a dash pattern, a different shape, or a text label.
- **Do** make each new sheet flat and square, with a foam ground and 1.25rem of padding.
- **Do** use a 4px radius and a 2px navy ink border for each new button.
- **Do** set names and large numerals in Besley at weight 700 or 900.
- **Do** change `src/style.css` and `src/render.ts` together when a color changes.
- **Do** keep each contrast at WCAG 2.2 level AA: 4.5 to 1 for text and 3 to 1 for marks.

### Don't:

- **Don't** set `font-variant-numeric: tabular-nums` on a Besley numeral. The tabular zero of Besley is broken.
- **Don't** use green for a sheet, a band, a button ground, or a headline.
- **Don't** add yellow or a different new hue to a beach floor or a sheet. Both beach floors are sand.
- **Don't** let hue alone show a difference between the two beaches.
- **Don't** add a shadow or a border to a sheet at rest.
- **Don't** add a radius to a sheet, a band, or a beach floor.
- **Don't** use the three shell colors or a crab color on text, controls, or sheets.
- **Don't** put ochre or green text on the ocean ground. The contrast is below 4.5 to 1.

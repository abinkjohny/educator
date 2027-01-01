# Exam & Interview Preparation Suite

The **Exam & Interview Preparation Suite** (M10) unites four dedicated study workspaces connected directly to the live algorithm engines built in M3–M9:

## Pen & Paper Worked Examples (`/pen-and-paper`)

- 8 notebook-style walkthroughs across **DSA**, **DAA**, and **AI: SMPS** whose trace rows are generated **directly from real `.run()` execution** (zero duplicated algorithm logic).
- Includes *What is it?*, *Everyday analogy*, *Problem*, *How to Draw It on Paper*, *Common Mistakes*, an embedded practice question, and a boxed **Final Answer**.
- Interactive controls: **Reveal next step**, **Reveal all**, and **Hide & practice** so you can solve on paper before checking each step.

The **Step** column follows the original execution. For **0/1 Knapsack**, one row shows all capacities for one item. For example, steps 2–8 fill the first item’s row for capacities 0 through 6. Read the values from left to right.

For **BFS**, draw the Tiny Exam Grid. Read the queue from front to back and mark each cell visited when it enters the queue.

For **A\***, draw Weighted Terrain Trap. Entering a mud cell costs 3 and entering any other cell costs 1. Compare the cost so far (g), estimated cost to the goal (h), and total (f = g + h) for the cells in the open list.

For **Alpha-Beta**, start with α = -∞ and β = +∞ at the root. Track how the bounds change as each child returns a value. Cross out the remaining children when α ≥ β.

## Practice Quizzes, Revision Matrix & Python Templates (`/practice`)

- **Practice Quizzes:** Unified bank aggregating every lab's practice questions plus curated tracing, complexity, exam, and interview drills. Filter by track and category, track live score/accuracy, and inspect feedback explaining right and wrong choices.
- **Revision Matrix:** Live comparison table covering all **33 implemented algorithms** (best/avg/worst time, space, completeness, optimality, data structure, and top exam pitfall), generated directly from the algorithm registries. A note above the table explains *complete*, *optimal*, and `N/A`.
- **Python Templates:** Read-only reference implementations sourced straight from each lab module. Educator never executes arbitrary user-submitted Python code.

## Active-Recall Flashcards (`/flashcards`)

- 20 focused cards spanning DSA, DAA, AI: SMPS, and Linux Shell with paired Everyday/Exam answers.
- Track filter, **Missed / Review Again** revision queue, **Mark known**, **Review again**, mastery progress bar, and keyboard shortcuts (`Space` to reveal, `ArrowLeft` / `ArrowRight` to navigate). The shortcuts work as soon as the page opens. A focused button, filter, or mode switch keeps its own keys.

## Paired CS Glossary (`/glossary`)

- Searchable reference of 25 core Computer Science terms pairing plain-English intuition with crisp textbook definitions and direct links back to the corresponding interactive labs.

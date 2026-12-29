# DSA Learning Lab

The **DSA Learning Lab** (`/dsa`) covers core sorting and searching algorithms with synchronized visualizers, pseudocode, trace tables, Everyday vs Exam/Interview narration, worked examples, complexity notes, read-only Python reference templates, and interactive practice quizzes.

## Available Algorithms

| Algorithm | Route | Time (Best / Avg / Worst) | Aux Space | Key Notes |
|---|---|---|---|---|
| Bubble Sort | `/dsa/bubble-sort` | `O(n)` / `O(n²)` / `O(n²)` | `O(1)` | Stable; includes early-exit `swapped` flag |
| Insertion Sort | `/dsa/insertion-sort` | `O(n)` / `O(n²)` / `O(n²)` | `O(1)` | Stable & adaptive; grows sorted left prefix |
| Merge Sort | `/dsa/merge-sort` | `O(n log n)` all cases | `O(n)` | Stable divide-and-conquer (`<=` favors left) |
| Quick Sort | `/dsa/quick-sort` | `O(n log n)` / `O(n log n)` / `O(n²)` | `O(log n)` avg (`O(n)` worst stack) | Unstable Lomuto partition (last-element pivot) |
| Binary Search | `/dsa/binary-search` | `O(1)` / `O(log n)` / `O(log n)` | `O(1)` | Requires ascending sorted array; overflow-safe `mid` |

## Interactive Features

1. **Edge-case presets:** Try *Classic*, *Nearly Sorted*, *Reverse Sorted*, *Duplicates*, *Negatives*, *Single*, and *Empty* inputs with one click. Presets automatically sort ascending in Binary Search.
2. **Custom inputs:** Enter up to 16 whole numbers between `-999` and `999` separated by commas or spaces. Binary Search explicitly rejects unsorted arrays and offers a **Sort input ascending** action so you can see why ordering is mandatory.
3. **Playback & keyboard controls:** **Play** runs to the final step at the speed set in the speed selector (`0.25x`–`4x`, limited to `2x` when reduced motion is on). **Pause**, **Previous**, **Next**, **Reset**, and dragging the trace scrubber stop playback. Click the playback area or move to any of its buttons, then use `←`, `→`, `Home`, and `End`. `Space` plays or pauses, unless a button has focus: then it presses that button.
4. **Synchronized pseudocode & trace table:** Every step highlights its matching pseudocode line and row in the execution trace table.
5. **Visual cues beyond colour:** Bars and cells pair M1 semantic theme colours with text markers (`CUR`, `SWAP`, `OK`, `PIV`, `KEY`, `RNG`, `LO`, `MID`, `HI`) and CSS border/fill patterns. Positive, zero, and negative values render cleanly around a `0` baseline.
6. **Study tabs:**
   - **Everyday vs Exam** — plain-English analogy paired with formal definition and properties.
   - **Worked Example** — concise pen-and-paper walkthrough and boxed final answer.
   - **Complexity & Mistakes** — assumptions, guarantees, applications, and common examination pitfalls.
   - **Python Template** — copyable read-only reference code (Educator never executes user-submitted Python code).
   - **Practice Quiz** — multiple-choice questions explaining both correct and incorrect options.

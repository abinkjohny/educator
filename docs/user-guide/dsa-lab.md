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

## Values Outside the Array

Merge Sort and Insertion Sort compare values that they hold outside the array. The lab shows these in boxes below the bars, each below the slot it came from or is going to.

- **Merge Sort** copies both halves to **Left** and **Right** before it merges them. It compares the first unused value in each box, then writes the smaller one into the array.
- **Insertion Sort** holds the **Key** while larger values move one slot to the right. The box moves with the free slot.

Until a slot is overwritten, it still contains an old value, so the same number can appear twice in the array. The lab draws those bars dashed and marks them `OLD`. For example, this is the last merge of `5, 3, 8, 1` at **Compare 3 and 8**:

| Place | Slot 0 | Slot 1 | Slot 2 | Slot 3 |
|---|---|---|---|---|
| Array | 1 | 5 (`OLD`) | 1 (`OLD`) | 8 (`OLD`) |
| Left | **3** (`CUR`) | 5 | | |
| Right | | | 1 (`USED`) | **8** (`CUR`) |

## Interactive Features

1. **Edge-case presets:** Try *Classic*, *Nearly Sorted*, *Reverse Sorted*, *Duplicates*, *Negatives*, *Single*, and *Empty* inputs with one click. Presets automatically sort ascending in Binary Search.
2. **Custom inputs:** Enter up to 16 whole numbers between `-999` and `999` separated by commas or spaces. Binary Search explicitly rejects unsorted arrays and offers a **Sort input ascending** action so you can see why ordering is mandatory.
3. **Playback & keyboard controls:** **Play** runs to the final step at the speed set in the speed selector (`0.25x`–`4x`, limited to `2x` when reduced motion is on). **Pause**, **Previous**, **Next**, **Reset**, and dragging the trace scrubber stop playback. Click the playback area or move to any of its buttons, then use `←`, `→`, `Home`, and `End`. `Space` plays or pauses, unless a button has focus: then it presses that button.
4. **Synchronized pseudocode & trace table:** Every step highlights its matching pseudocode line and row in the execution trace table.
5. **Visual cues beyond colour:** Every highlighted bar and cell has a text marker and its own border or pattern. The legend above the bars explains the markers of the current sort. Positive, zero, and negative values are drawn around a `0` baseline.

    | Marker | Meaning |
    |---|---|
    | `CUR` | The value of the current step. In a comparison, these are the values being compared |
    | `SWAP` | Just swapped (Bubble Sort, Quick Sort) |
    | `NEW` | Just written (Insertion Sort, Merge Sort) |
    | `OLD` | An old value that will be overwritten (Insertion Sort, Merge Sort) |
    | `USED` | A copy that is back in the array (Insertion Sort, Merge Sort) |
    | `PIV` | The pivot (Quick Sort) |
    | `RNG` | The part of the array being worked on |
    | `OK` | Sorted |
    | `LO`, `MID`, `HI` | The search window (Binary Search) |
6. **Study tabs:**
   - **Everyday vs Exam** — plain-English analogy paired with formal definition and properties.
   - **Worked Example** — concise pen-and-paper walkthrough and boxed final answer.
   - **Complexity & Mistakes** — assumptions, guarantees, applications, and common examination pitfalls.
   - **Python Template** — copyable read-only reference code (Educator never executes user-submitted Python code).
   - **Practice Quiz** — multiple-choice questions explaining both correct and incorrect options.

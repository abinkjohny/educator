"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";

const SAMPLE_CODE = `def binary_search(arr: list[int], target: int) -> int:
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`;

export function PrimitivesShowcase() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
        <Button variant="outline" onClick={() => setDialogOpen(true)}>
          Open Dialog
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="primary">Primary</Badge>
        <Badge variant="accent">Accent</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="error">Error</Badge>
        <Badge variant="info">Info</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs font-medium text-foreground-secondary">
          <span>Search Input</span>
          <Input placeholder="e.g. A* Search" />
        </label>
        <label className="space-y-1.5 text-xs font-medium text-foreground-secondary">
          <span>Track Select</span>
          <Select defaultValue="dsa">
            <option value="dsa">DSA</option>
            <option value="daa">DAA</option>
            <option value="smps">AI: SMPS</option>
          </Select>
        </label>
      </div>

      <Progress value={68} label="Design system foundation" />

      <Tabs
        ariaLabel="Explanation preview"
        items={[
          {
            id: "everyday",
            label: "Everyday",
            content:
              "Binary search cuts a sorted dictionary in half at every step instead of checking every page.",
          },
          {
            id: "exam",
            label: "Exam / Interview",
            content:
              "Binary search maintains invariant target in arr[lo..hi] with O(log n) worst-case time and O(1) iterative space.",
          },
        ]}
      />

      <CodeBlock code={SAMPLE_CODE} language="python" title="binary_search.py" />

      <Table aria-label="Algorithm complexity sample">
        <TableHead>
          <TableRow>
            <TableHeaderCell>Algorithm</TableHeaderCell>
            <TableHeaderCell>Time</TableHeaderCell>
            <TableHeaderCell>Space</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Binary Search</TableCell>
            <TableCell className="tabular-nums font-mono">O(log n)</TableCell>
            <TableCell className="tabular-nums font-mono">O(1)</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Merge Sort</TableCell>
            <TableCell className="tabular-nums font-mono">O(n log n)</TableCell>
            <TableCell className="tabular-nums font-mono">O(n)</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Accessible Native Dialog"
      >
        <p className="mb-4">
          This dialog uses the browser&apos;s native <code>&lt;dialog&gt;</code>{" "}
          element and semantic theme tokens for both light and dark modes.
        </p>
        <Button onClick={() => setDialogOpen(false)}>Close</Button>
      </Dialog>
    </div>
  );
}

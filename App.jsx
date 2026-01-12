import React, { useMemo, useState } from "react";
import "./App.css";

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export default function App() {
  const [arr, setArr] = useState(() => generateArray());
  const [isSorting, setIsSorting] = useState(false);

  // indices currently being compared
  const [compareIdx, setCompareIdx] = useState([-1, -1]);
  // indices currently being swapped (optional separate highlight)
  const [swapIdx, setSwapIdx] = useState([-1, -1]);

  // which indices are already "final sorted"
  const [sortedFrom, setSortedFrom] = useState(-1); // last sorted start index (like bubble sort tail)
  const [swapCount, setSwapCount] = useState(0);

  // bonus: speed control (ms delay)
  const [speedMs, setSpeedMs] = useState(250);

  const maxVal = useMemo(() => Math.max(...arr, 1), [arr]);

  function generateArray() {
    const len = randomInt(10, 20);
    const a = Array.from({ length: len }, () => randomInt(10, 100));
    return a;
  }

  const handleNewArray = () => {
    if (isSorting) return;
    setArr(generateArray());
    setCompareIdx([-1, -1]);
    setSwapIdx([-1, -1]);
    setSortedFrom(-1);
    setSwapCount(0);
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // Bubble sort strictly using:
  // repeat until array is sorted
  // for i from 0 to n - 2
  // if a[i] > a[i+1] swap
  const startSorting = async () => {
    if (isSorting) return;

    setIsSorting(true);
    setSwapCount(0);
    setSortedFrom(-1);
    setCompareIdx([-1, -1]);
    setSwapIdx([-1, -1]);

    const a = [...arr];
    const n = a.length;

    let sorted = false;
    let passEnd = n - 1; // after each pass, the largest bubbles to the end

    while (!sorted) {
      sorted = true;

      for (let i = 0; i <= passEnd - 1; i++) {
        setCompareIdx([i, i + 1]);
        setSwapIdx([-1, -1]);
        await sleep(speedMs);

        if (a[i] > a[i + 1]) {
          sorted = false;

          // highlight swapping pair
          setSwapIdx([i, i + 1]);
          await sleep(speedMs);

          // swap
          const temp = a[i];
          a[i] = a[i + 1];
          a[i + 1] = temp;

          setSwapCount((c) => c + 1);
          setArr([...a]);

          await sleep(speedMs);
        }
      }

      // after each pass, last element in passEnd is correct
      setSortedFrom(passEnd);
      passEnd -= 1;

      // small pause between passes
      setCompareIdx([-1, -1]);
      setSwapIdx([-1, -1]);
      await sleep(speedMs);
      if (passEnd <= 0) break;
    }

    // mark all sorted (green)
    setSortedFrom(0);
    setCompareIdx([-1, -1]);
    setSwapIdx([-1, -1]);
    setIsSorting(false);
  };

  const getBarColor = (idx) => {
    // green (sorted): in bubble sort, from sortedFrom to end is sorted
    if (sortedFrom !== -1 && idx >= sortedFrom) return "green";

    // red (comparing)
    if (compareIdx.includes(idx)) return "red";

    // blue (unsorted)
    return "blue";
  };

  return (
    <div className="app">
      <h1>Bubble Sort Visualizer</h1>

      <div className="controls">
        <button onClick={handleNewArray} disabled={isSorting}>
          Generate New Array
        </button>

        <button onClick={startSorting} disabled={isSorting}>
          Start Sorting
        </button>

        {/* Bonus: Speed */}
        <div className="speed">
          <label>Speed: </label>
          <input
            type="range"
            min="50"
            max="800"
            step="50"
            value={speedMs}
            disabled={isSorting}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
          />
          <span>{speedMs} ms</span>
        </div>

        {/* Bonus: Swap Counter */}
        <div className="counter">
          Swaps: <b>{swapCount}</b>
        </div>
      </div>

      <div className="bars">
        {arr.map((val, idx) => {
          const color = getBarColor(idx);
          const heightPct = (val / maxVal) * 100;
          return (
            <div key={idx} className="barWrap">
              <div
                className={`bar ${color} ${swapIdx.includes(idx) ? "swap" : ""}`}
                style={{ height: `${heightPct}%` }}
                title={val}
              />
              <div className="barLabel">{val}</div>
            </div>
          );
        })}
      </div>

      <div className="legend">
        <span className="dot blue" /> Unsorted
        <span className="dot red" /> Comparing
        <span className="dot green" /> Sorted
      </div>
    </div>
  );
}

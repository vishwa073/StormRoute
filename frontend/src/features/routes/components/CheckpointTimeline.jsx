
import { useEffect, useRef, useState } from "react";
import {
  Route,
  Maximize2,
  X,
  Clock3,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";

import CheckpointList from "./CheckpointList";
import useTimelineScroll from "../../../hooks/useTimelineScroll";

function CheckpointTimeline({
  checkpoints = [],
  reachedCheckpoint,
  activeCheckpoint,
  selectedCheckpointId,
  onSelectCheckpoint,
}) {
  const [expanded, setExpanded] = useState(false);
  const reduceMotion = useReducedMotion();

  const compactListRef = useRef(null);
  const expandedListRef = useRef(null);
  const compactRowRefs = useRef([]);
  const expandedRowRefs = useRef([]);

  const compactScroll = useTimelineScroll({
    listRef: compactListRef,
    rowRefs: compactRowRefs,
    reduceMotion,
    checkpointsLength: checkpoints.length,
  });

  const expandedScroll = useTimelineScroll({
    listRef: expandedListRef,
    rowRefs: expandedRowRefs,
    reduceMotion,
    checkpointsLength: checkpoints.length,
  });

  useEffect(() => {
    if (!expanded) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") setExpanded(false);
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  if (!checkpoints.length) return null;

  const reachedCount = checkpoints.filter(
    (checkpoint) =>
      checkpoint.distance_from_origin_miles <=
      (reachedCheckpoint?.distance_from_origin_miles ?? -1)
  ).length;

  const handleSelect = (checkpoint) => {
    onSelectCheckpoint?.(checkpoint);
    setExpanded(false);
  };

  const listProps = {
    checkpoints,
    reachedCheckpoint,
    activeCheckpoint,
    selectedCheckpointId,
    onSelectCheckpoint: handleSelect,
  };

  return (
    <>
      <section className="mt-6 rounded-2xl border border-app-border bg-app-surface p-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Route size={18} className="text-app-accent" />
              <h2 className="text-lg font-semibold text-app-text">
                Journey checkpoints
              </h2>
            </div>
            <p className="mt-1 text-sm text-app-text-muted">
              Follow progress and inspect checkpoint conditions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-label="Expand checkpoints"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-app-border text-app-text-muted transition hover:bg-app-panel hover:text-app-accent"
          >
            <Maximize2 size={17} />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="text-app-text-muted">Journey progress</span>
          <span className="font-semibold text-app-text">
            {reachedCount} / {checkpoints.length} reached
          </span>
        </div>

        <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-app-panel">
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-500"
            style={{
              width: `${(reachedCount / checkpoints.length) * 100}%`,
            }}
          />
        </div>

        <CheckpointList
          {...listProps}
          listRef={compactListRef}
          rowRefs={compactRowRefs}
          scrollState={compactScroll.scrollState}
          onScroll={compactScroll.updateScrollState}
        />

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="text-xs font-semibold text-app-accent hover:underline"
          >
            View all checkpoints
          </button>
        </div>
      </section>

      {expanded && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setExpanded(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkpoint-dialog-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-app-border bg-app-surface shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-app-border p-5">
              <div>
                <h2
                  id="checkpoint-dialog-title"
                  className="text-lg font-semibold text-app-text"
                >
                  All journey checkpoints
                </h2>
                <p className="mt-1 text-sm text-app-text-muted">
                  Select a checkpoint to inspect its weather and risk.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close dialog"
                className="flex size-9 items-center justify-center rounded-lg text-app-text-muted transition hover:bg-app-panel"
              >
                <X size={19} />
              </button>
            </header>

            <div className="flex items-center justify-between border-b border-app-border px-5 py-3 text-xs">
              <span className="flex items-center gap-1 text-app-text-muted">
                <Clock3 size={14} />
                Journey progress
              </span>
              <span className="font-semibold text-app-text">
                {reachedCount} / {checkpoints.length} reached
              </span>
            </div>

            <div className="p-5">
              <CheckpointList
                {...listProps}
                listRef={expandedListRef}
                rowRefs={expandedRowRefs}
                scrollState={expandedScroll.scrollState}
                onScroll={expandedScroll.updateScrollState}
                expanded
              />
            </div>

            <footer className="flex justify-end border-t border-app-border p-4">
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded-lg border border-app-border px-4 py-2 text-sm font-medium text-app-text transition hover:bg-app-panel"
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}

export default CheckpointTimeline;

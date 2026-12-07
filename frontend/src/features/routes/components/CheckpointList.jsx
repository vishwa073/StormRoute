
import CheckpointTimelineItem from "./CheckpointTimelineItem";

function CheckpointList({
  checkpoints,
  reachedCheckpoint,
  activeCheckpoint,
  selectedCheckpointId,
  onSelectCheckpoint,
  listRef,
  rowRefs,
  scrollState,
  onScroll,
  expanded = false,
}) {
  const reachedDistance =
    reachedCheckpoint?.distance_from_origin_miles ?? -1;

  return (
    <div className="relative">
      <div
        ref={listRef}
        onScroll={onScroll}
        className={`space-y-3 overflow-y-auto overscroll-contain pr-2 ${
          expanded ? "max-h-[60vh]" : "max-h-[340px]"
        }`}
      >
        {checkpoints.map((checkpoint, index) => (
          <div
            key={checkpoint.checkpoint_id}
            ref={(element) => {
              rowRefs.current[index] = element;
            }}
          >
            <CheckpointTimelineItem
              checkpoint={checkpoint}
              isReached={
                checkpoint.distance_from_origin_miles <= reachedDistance
              }
              isActive={
                activeCheckpoint?.checkpoint_id === checkpoint.checkpoint_id
              }
              isSelected={
                selectedCheckpointId === checkpoint.checkpoint_id
              }
              onSelect={onSelectCheckpoint}
            />
          </div>
        ))}
      </div>

      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-app-surface to-transparent transition-opacity duration-200 ${
          scrollState.top ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-app-surface to-transparent transition-opacity duration-200 ${
          scrollState.bottom ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

export default CheckpointList;

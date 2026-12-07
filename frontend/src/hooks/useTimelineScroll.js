
import {
  useCallback,
  useEffect,
  useState,
} from "react";

function useTimelineScroll({
  listRef,
  rowRefs,
  reduceMotion = false,
  checkpointsLength = 0,
}) {
  const [scrollState, setScrollState] = useState({
    top: false,
    bottom: false,
  });

  const updateScrollState = useCallback(() => {
    const element = listRef.current;

    if (!element) return;

    const nextState = {
      top: element.scrollTop > 8,
      bottom:
        element.scrollTop + element.clientHeight <
        element.scrollHeight - 8,
    };

    setScrollState((previous) =>
      previous.top === nextState.top &&
      previous.bottom === nextState.bottom
        ? previous
        : nextState
    );
  }, [listRef]);

  useEffect(() => {
    const element = listRef.current;

    if (!element) return;

    updateScrollState();

    element.addEventListener(
      "scroll",
      updateScrollState,
      { passive: true }
    );

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(element);

    return () => {
      element.removeEventListener(
        "scroll",
        updateScrollState
      );

      observer.disconnect();
    };
  }, [
    updateScrollState,
    checkpointsLength,
  ]);

  const scrollToCheckpoint = useCallback(
    (index) => {
      const row = rowRefs.current[index];
      const container = listRef.current;

      if (!row || !container) return;

      const targetTop =
        row.offsetTop -
        container.offsetTop -
        container.clientHeight / 2 +
        row.offsetHeight / 2;

      container.scrollTo({
        top: targetTop,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [listRef, rowRefs, reduceMotion]
  );

  return {
    scrollState,
    updateScrollState,
    scrollToCheckpoint,
  };
}

export default useTimelineScroll;

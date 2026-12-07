
import { useCallback, useEffect, useRef, useState } from "react";

const ARRIVAL_RADIUS_MILES = 0.1;

function calculateDistance(a, b) {
  const earthRadius = 3958.7613;
  const toRadians = (value) => (value * Math.PI) / 180;

  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);
  const latDiff = toRadians(b.latitude - a.latitude);
  const lonDiff = toRadians(b.longitude - a.longitude);

  const h =
    Math.sin(latDiff / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(lonDiff / 2) ** 2;

  return 2 * earthRadius * Math.asin(Math.sqrt(h));
}

function useCheckpointArrival(currentPosition, checkpoints, routeId) {
  const notifiedCheckpoints = useRef(new Set());
  const [arrival, setArrival] = useState(null);
  const [reachedCheckpoint, setReachedCheckpoint] = useState(null);

  // Reset arrival history when a different route is opened.
  useEffect(() => {
    notifiedCheckpoints.current.clear();
    setArrival(null);
    setReachedCheckpoint(null);
  }, [routeId]);

  useEffect(() => {
    if (!currentPosition || !checkpoints?.length) return;

    for (const checkpoint of checkpoints) {
      const checkpointId = checkpoint.checkpoint_id;

      if (!checkpointId || notifiedCheckpoints.current.has(checkpointId)) {
        continue;
      }

      const distance = calculateDistance(currentPosition, {
        latitude: checkpoint.latitude,
        longitude: checkpoint.longitude,
      });

      if (distance <= ARRIVAL_RADIUS_MILES) {
        notifiedCheckpoints.current.add(checkpointId);
        setArrival(checkpoint);
        setReachedCheckpoint(checkpoint);
        break;
      }
    }
  }, [currentPosition, checkpoints]);

  const dismissArrival = useCallback(() => {
    setArrival(null);
  }, []);

  return {
    arrival,
    reachedCheckpoint,
    dismissArrival,
  };
}

export default useCheckpointArrival;


import { useCallback, useEffect, useMemo, useState } from "react";

const DEMO_DURATION_SECONDS = 120;

function getCoordinates(point) {
  if (Array.isArray(point)) {
    return {
      latitude: point[0],
      longitude: point[1],
    };
  }

  return {
    latitude: point.latitude,
    longitude: point.longitude,
  };
}

function calculateDistance(a, b) {
  const R = 3958.7613;
  const toRad = (value) => (value * Math.PI) / 180;

  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

function getPositionAtProgress(geometry, progress) {
  const points = geometry.map(getCoordinates);

  if (points.length === 0) return null;
  if (points.length === 1) return points[0];

  const segments = [];
  let totalDistance = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const distance = calculateDistance(points[i], points[i + 1]);

    segments.push({
      start: points[i],
      end: points[i + 1],
      distance,
    });

    totalDistance += distance;
  }

  if (totalDistance === 0) return points[0];

  let targetDistance = totalDistance * progress;

  for (const segment of segments) {
    if (targetDistance <= segment.distance) {
      const ratio =
        segment.distance === 0
          ? 0
          : targetDistance / segment.distance;

      return {
        latitude:
          segment.start.latitude +
          (segment.end.latitude - segment.start.latitude) * ratio,
        longitude:
          segment.start.longitude +
          (segment.end.longitude - segment.start.longitude) * ratio,
      };
    }

    targetDistance -= segment.distance;
  }

  return points[points.length - 1];
}

function useDemoTracking(route) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");

  const geometry = useMemo(
    () => route?.geometry || [],
    [route]
  );

  useEffect(() => {
    if (status !== "running") return;

    const interval = setInterval(() => {
      setProgress((current) => {
        const next = Math.min(
          current + 0.25 / DEMO_DURATION_SECONDS,
          1
        );

        if (next >= 1) {
          setStatus("completed");
        }

        return next;
      });
    }, 250);

    return () => clearInterval(interval);
  }, [status]);

  const currentPosition = useMemo(
    () => getPositionAtProgress(geometry, progress),
    [geometry, progress]
  );

  const totalDistance = route?.distance_miles || 0;

  const distanceTravelledMiles = totalDistance * progress;

  const remainingMiles = Math.max(
    0,
    totalDistance - distanceTravelledMiles
  );

  const checkpoints = route?.checkpoints || [];

  const activeCheckpoint = checkpoints.find(
    (checkpoint) =>
      (checkpoint.distance_from_origin_miles || 0) >=
      distanceTravelledMiles
  ) || null;

  const start = useCallback(() => {
    if (status === "completed") return;
    if (geometry.length === 0) return;

    setStatus("running");
  }, [status, geometry]);

  const pause = useCallback(() => {
    setStatus("paused");
  }, []);

  const reset = useCallback(() => {
    setProgress(0);
    setStatus("idle");
  }, []);

  return {
    currentPosition,
    progressPercent: Math.round(progress * 100),
    distanceTravelledMiles,
    remainingMiles,
    activeCheckpoint,
    status,
    start,
    pause,
    reset,
  };
}

export default useDemoTracking;

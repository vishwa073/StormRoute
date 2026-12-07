
import { useCallback, useEffect, useRef, useState } from "react";
import { reverseGeocodeLocation } from "../../../services/liveLocationService";

const MIN_DISTANCE_METERS = 250;
const MIN_LOOKUP_INTERVAL_MS = 60_000;

function getLocationError(error) {
  switch (error.code) {
    case 1:
      return "Location permission was denied. Please allow location access in your browser.";
    case 2:
      return "Your current location is unavailable. Check your device location settings.";
    case 3:
      return "Location request timed out. Please try again.";
    default:
      return "Unable to retrieve your current location.";
  }
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadius = 6371000;

  const latitudeDifference = toRadians(lat2 - lat1);
  const longitudeDifference = toRadians(lon2 - lon1);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

function useLiveTracking() {
  const watchIdRef = useRef(null);
  const lastLookupRef = useRef(null);
  const lookupInProgressRef = useRef(false);
  const requestIdRef = useRef(0);

  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [locationName, setLocationName] = useState("");
  const [formattedAddress, setFormattedAddress] = useState("");
  const [isResolvingLocation, setIsResolvingLocation] = useState(false);
  const [locationLookupError, setLocationLookupError] = useState(null);

  const resolvePlaceName = useCallback(async (latitude, longitude) => {
    const now = Date.now();
    const previous = lastLookupRef.current;

    if (lookupInProgressRef.current) return;

    if (previous) {
      const distance = calculateDistance(
        previous.latitude,
        previous.longitude,
        latitude,
        longitude,
      );

      const elapsed = now - previous.timestamp;

      if (
        distance < MIN_DISTANCE_METERS &&
        elapsed < MIN_LOOKUP_INTERVAL_MS
      ) {
        return;
      }
    }

    lastLookupRef.current = {
      latitude,
      longitude,
      timestamp: now,
    };

    lookupInProgressRef.current = true;
    const currentRequestId = ++requestIdRef.current;

    setIsResolvingLocation(true);
    setLocationLookupError(null);

    try {
      const response = await reverseGeocodeLocation(latitude, longitude);

      if (currentRequestId !== requestIdRef.current) return;

      const place = response?.data;

      setLocationName(place?.location_name || "Location unavailable");
      setFormattedAddress(place?.formatted_address || "");
    } catch {
      if (currentRequestId !== requestIdRef.current) return;

      setLocationLookupError("Unable to identify your current location.");
    } finally {
      if (currentRequestId === requestIdRef.current) {
        lookupInProgressRef.current = false;
        setIsResolvingLocation(false);
      }
    }
  }, []);

  const stop = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setStatus("stopped");
  }, []);

  const start = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setError("Your browser does not support location tracking.");
      setStatus("error");
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    requestIdRef.current += 1;
    lookupInProgressRef.current = false;
    lastLookupRef.current = null;

    setError(null);
    setLocationLookupError(null);
    setStatus("requesting");

    watchIdRef.current = navigator.geolocation.watchPosition(
      (location) => {
        const latitude = location.coords.latitude;
        const longitude = location.coords.longitude;

        setPosition({ latitude, longitude });
        setAccuracy(location.coords.accuracy);
        setLastUpdated(new Date(location.timestamp));
        setStatus("active");
        setError(null);

        resolvePlaceName(latitude, longitude);
      },
      (locationError) => {
        setError(getLocationError(locationError));
        setStatus("error");

        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      },
    );
  }, [resolvePlaceName]);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;

      if (
        watchIdRef.current !== null &&
        "geolocation" in navigator
      ) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    position,
    status,
    error,
    accuracy,
    lastUpdated,
    locationName,
    formattedAddress,
    isResolvingLocation,
    locationLookupError,
    start,
    stop,
  };
}

export default useLiveTracking;

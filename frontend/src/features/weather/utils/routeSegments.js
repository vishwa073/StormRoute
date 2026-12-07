export function getCheckpointIndexes(routePositions, checkpoints) {
  let previousIndex = 0;

  return checkpoints.map((checkpoint) => {
    let nearestIndex = previousIndex;
    let minimumDistance = Infinity;

    for (let i = previousIndex; i < routePositions.length; i++) {
      const [latitude, longitude] = routePositions[i];

      const distance =
        (latitude - checkpoint.latitude) ** 2 +
        (longitude - checkpoint.longitude) ** 2;

      if (distance < minimumDistance) {
        minimumDistance = distance;
        nearestIndex = i;
      }
    }

    previousIndex = nearestIndex;

    return nearestIndex;
  });
}
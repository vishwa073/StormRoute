let journeyState = {
  form: null,
  analysis: null,
  selectedRouteId: null,
  isJourneyStarted: false,
};

export function getJourneyState() {
  return journeyState;
}

export function updateJourneyState(updates) {
  journeyState = {
    ...journeyState,
    ...updates,
  };
}

export function resetJourneySelection() {
  updateJourneyState({
    analysis: null,
    selectedRouteId: null,
    isJourneyStarted: false,
  });
}
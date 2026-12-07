import { useState } from "react";
import { analyzeJourney } from "../services/journeyService";
import {
  getJourneyState,
  updateJourneyState,
  resetJourneySelection,
} from "../store/journeyStore";
const initialForm = {
  origin: "",
  destination: "",
  departureDate: "",
  departureTime: "",
  loadWeight: "",
  checkpointInterval: "25",
};

function useJourneyForm() {
  const [form, setForm] = useState(() => getJourneyState().form ?? initialForm);

  const [analysis, setAnalysis] = useState(() => getJourneyState().analysis);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    const updatedForm = {
      ...form,
      [field]: value,
    };

    setForm(updatedForm);
    updateJourneyState({ form: updatedForm });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    resetJourneySelection();

    setError("");
    setAnalysis(null);
    setIsSubmitting(true);

    try {
      const response = await analyzeJourney(form);

      if (!response?.success || !response?.data) {
        throw new Error("The server returned an unexpected response.");
      }

      setAnalysis(response.data);
      updateJourneyState({
        form,
        analysis: response.data,
      });
    } catch (err) {
      if (err.details) {
        const messages = Object.entries(err.details)
          .map(([field, errors]) => {
            const message = Array.isArray(errors)
              ? errors.join(" ")
              : String(errors);

            return `${field}: ${message}`;
          })
          .join("\n");

        setError(messages || err.message);
      } else {
        setError(err.message || "Journey analysis failed.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    updateField,
    handleSubmit,
    isSubmitting,
    error,
    analysis,
  };
}

export default useJourneyForm;

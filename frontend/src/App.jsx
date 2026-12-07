import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./features/landing/pages/LandingPage";
import JourneyPage from "./features/journey/pages/JourneyPage";
import RouteDetailsPage from "./features/routes/pages/RouteDetailsPage";
import RouteAnalysisPage from "./features/routes/pages/RouteAnalysisPage";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/journey" element={<JourneyPage />} />
        <Route path="/route-details" element={<RouteDetailsPage />} />
        <Route path="/route-analysis" element={<RouteAnalysisPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

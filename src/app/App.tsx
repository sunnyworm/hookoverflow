import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { EditorPage } from "./routes/EditorPage";
import { TutorialPage } from "./routes/TutorialPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

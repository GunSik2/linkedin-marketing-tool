import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./AuthContext.jsx";
import App from "./App.jsx";
import PostListPage from "./pages/PostListPage.jsx";
import PostFormPage from "./pages/PostFormPage.jsx";
import PostDetailPage from "./pages/PostDetailPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<App />}>
            <Route index element={<PostListPage />} />
            <Route path="new" element={<PostFormPage />} />
            <Route path="posts/:id" element={<PostDetailPage />} />
            <Route path="posts/:id/edit" element={<PostFormPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);

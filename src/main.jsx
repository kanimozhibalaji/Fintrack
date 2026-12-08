import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import PersistProvider from "./app/PersistProvider";
import "./index.css";
import AuthInitializer from "./Components/AuthInitializer";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PersistProvider>
      <BrowserRouter>
      <AuthInitializer>
        <App />
      </AuthInitializer>
      </BrowserRouter>
    </PersistProvider>
  </React.StrictMode>
);
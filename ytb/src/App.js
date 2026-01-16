import React from "react";
import AllRoute from "./component/AllRoute/AllRoutes";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "./utils/ThemeContext";

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AllRoute />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;


import React from 'react';
import ReactDOM from 'react-dom/client';
import {createBrowserRouter, Navigate} from "react-router";
import {RouterProvider} from "react-router/dom";
import './styles/teriyarki-theme.css';
import './styles/flex-rules.css'
import Portfolio from './routes/portfolio';
import GameLibrary from "./routes/game-library";
import Ffg from "./routes/ffg";

const router = createBrowserRouter([
    {
        path: "game-library",
        element: <GameLibrary />
    },
    {
        // Old name of the game library; keep links working.
        path: "game-picker",
        element: <Navigate to="/game-library" replace />
    },
    {
        path: "ffg",
        element: <Ffg />
    },
    {
        path: "resume",
        element: <Portfolio />
    },
    {
        path: "/",
        element: <Portfolio />
    }
])

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
      <RouterProvider router={router} />
  </React.StrictMode>
);
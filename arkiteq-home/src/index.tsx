import React from 'react';
import ReactDOM from 'react-dom/client';
import {createBrowserRouter} from "react-router";
import {RouterProvider} from "react-router/dom";
import './styles/teriyarki-theme.css';
import './styles/flex-rules.css'
import Portfolio from './routes/portfolio';
import ExplodingKittens from "./routes/exploding-kittens";
import GameSelection from "./routes/game-selection";
import Ffg from "./routes/ffg";

const router = createBrowserRouter([
    {
        path: "game-picker/ek",
        element: <ExplodingKittens />
    },
    {
        path: "game-picker",
        element: <GameSelection />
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
import React from 'react';
import ReactDOM from 'react-dom/client';
import {createBrowserRouter} from "react-router";
import {RouterProvider} from "react-router/dom";
import './styles/teriyarki-theme.css';
import './styles/flex-rules.css'
import Portfolio from './routes/portfolio';
import GameLibrary from "./routes/game-library";
import GamePicker from "./routes/game-picker";
import Ffg from "./routes/ffg";
import Login from "./routes/login";

const router = createBrowserRouter([
    {
        path: "game-library",
        element: <GameLibrary />
    },
    {
        path: "game-picker",
        element: <GamePicker />
    },
    {
        path: "ffg",
        element: <Ffg />
    },
    {
        path: "login",
        element: <Login />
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
/**
 * React application entry point.
 *
 * This file renders the <App /> component into the DOM element
 * with id="root" defined in index.html.
 *
 * React.StrictMode is used to detect potential issues
 * during development (double-rendering, deprecated APIs, etc.).
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Render App component into div#root in index.html
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

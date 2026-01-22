// Main Application Entry Point
import { App } from './App.js';

const { createRoot } = window.ReactDOM;
const root = createRoot(document.getElementById('root'));
root.render(window.React.createElement(App));

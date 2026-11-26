import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import { mount } from 'svelte';
import { setKeyboardDragTrigger } from 'svelte-dnd-action';
import App from './App.svelte';
import './lib/theme/app.css';

// Space drags with the keyboard, so Enter stays free to open things.
setKeyboardDragTrigger('space');

mount(App, { target: document.getElementById('app')! });

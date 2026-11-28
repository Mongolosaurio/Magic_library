// Only the alphabets used for Spanish, English and other Latin languages.
import '@fontsource/pixelify-sans/latin-400.css';
import '@fontsource/pixelify-sans/latin-ext-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-ext-600.css';
// Fonts you can choose for books and names. They are part of the app, so they work offline.
import '@fontsource/caveat/latin-400.css';
import '@fontsource/cinzel/latin-400.css';
import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/kaushan-script/latin-400.css';
import '@fontsource/medievalsharp/latin-400.css';
import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource/uncial-antiqua/latin-400.css';
import '@fontsource/unifrakturmaguntia/latin-400.css';
import '@fontsource/vt323/latin-400.css';
import { mount } from 'svelte';
import { setKeyboardDragTrigger } from 'svelte-dnd-action';
import App from './App.svelte';
import './lib/theme/app.css';

// Space drags with the keyboard, so Enter stays free to open things.
setKeyboardDragTrigger('space');

mount(App, { target: document.getElementById('app')! });

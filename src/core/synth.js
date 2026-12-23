// Worker: turns a sound's name into samples
import { synth, voice } from './audio.js';
onmessage = e => { const k = e.data.say || e.data, d = e.data.say ? voice(k) : synth(k); postMessage({ k, d }, [d.buffer]); };

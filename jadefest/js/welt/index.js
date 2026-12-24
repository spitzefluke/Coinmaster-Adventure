// Baut die ganze Welt als eine Liste aus Bauteilen (immer gleich, fester Startwert)
import { Bauplan } from '../bau.js';
import { dorf } from './landschaft.js';
import { tempel } from './tempel.js';
import { questbau } from './questbau.js';
export function baueWelt() { const b = new Bauplan('Jadefest', 20260); dorf(b); tempel(b); questbau(b); return b; }

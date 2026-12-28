// Baut die ganze Welt als eine Liste aus Bauteilen (immer gleich, fester Startwert)
import { Bauplan } from '../bau.js';
import { dorf } from './landschaft.js';
import { tempel } from './tempel.js';
import { questbau } from './questbau.js';
import { bambuswald } from './bambuswald.js';
import { burg } from './burg.js';
import { berg } from './berg.js';
export function baueWelt() { const b = new Bauplan('Jadefest', 20260); dorf(b); tempel(b); questbau(b); bambuswald(b); burg(b); berg(b); b.punkt('reise:dorf', 0, .3, 52, 180); return b; }

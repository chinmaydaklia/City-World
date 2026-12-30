import { Game } from './game';
import { View } from './render/view';
const game = new Game(7);
const view = new View(document.getElementById('view') as HTMLCanvasElement, game);
Object.assign(window, { game, view });

import { memoryDuelModule } from './game.js';
import { MEMORY_STYLES, memoryDuelUiPlugin } from './ui.js';

export { memoryDuelModule, memoryDuelUiPlugin };

export default {
  module: memoryDuelModule,
  ui: memoryDuelUiPlugin,
  styles: MEMORY_STYLES,
  interactions: []
};

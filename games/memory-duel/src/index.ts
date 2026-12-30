import { memoryDuelModule } from './game.js';
import { memoryDuelUiPlugin, MEMORY_STYLES } from './ui.js';
import { memoryEchoShiftInteraction, memoryInsightInteraction } from './interactions.js';

export {
  memoryDuelModule,
  memoryDuelUiPlugin,
  memoryInsightInteraction,
  memoryEchoShiftInteraction
};

export default {
  module: memoryDuelModule,
  ui: memoryDuelUiPlugin,
  styles: MEMORY_STYLES,
  interactions: [memoryInsightInteraction, memoryEchoShiftInteraction]
};

import { cornersModule } from './game.js';
import { cornersUiPlugin, CORNERS_STYLES } from './ui.js';
import { cornersSurgeInteraction } from './interactions.js';

export { cornersModule, cornersUiPlugin, cornersSurgeInteraction };

export default {
  module: cornersModule,
  ui: cornersUiPlugin,
  styles: CORNERS_STYLES,
  interactions: [cornersSurgeInteraction]
};

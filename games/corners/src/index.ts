import { cornersModule } from './game.js';
import { CORNERS_STYLES, cornersUiPlugin } from './ui.js';

export { cornersModule, cornersUiPlugin };

export default {
  module: cornersModule,
  ui: cornersUiPlugin,
  styles: CORNERS_STYLES,
  interactions: []
};

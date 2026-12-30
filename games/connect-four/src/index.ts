import { connectFourModule } from './game.js';
import { CONNECT_FOUR_STYLES, connectFourUiPlugin } from './ui.js';

export { connectFourModule, connectFourUiPlugin };

export default {
  module: connectFourModule,
  ui: connectFourUiPlugin,
  styles: CONNECT_FOUR_STYLES,
  interactions: []
};

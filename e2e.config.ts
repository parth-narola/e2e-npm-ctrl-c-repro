import * as engine from 'e2e/engine';

const contract = 'ENGINE_SPI_VERSION' in engine ? { spiVersion: 1 } : {};

export default {
  reporters: ['list'],
  targets: [{ engine: engine.defineEngine({ name: 'empty', version: '1.0.0', platform: 'none', ...contract }) }],
};

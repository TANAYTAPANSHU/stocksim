import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// StockSim as the Release build installs it. Build and install it first
// (see README.md): the tests open whatever is installed under this bundle id.
const app = {
  bundleId: 'org.reactjs.native.example.StockSim',
  appPath: '../StockSim/ios/build/Build/Products/Release-iphonesimulator/StockSim.app',
};

export default {
  targets: [{ name: 'ios', engine: mobile({ platform: 'ios' }), app }],
  workers: 1,
} satisfies E2EConfig;

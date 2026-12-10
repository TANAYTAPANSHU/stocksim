import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

// StockSim/e2e/smoke.ad (agent-device) ported line for line: the same flow and
// the same accessibility labels, as exact taps with no model.
test.describe('smoke', () => {
  test('a share bought in Markets shows in the portfolio', async ({ app, screen, device }) => {
    // Log in. The login screen submits on the keyboard's return key.
    await app.open();
    const username = screen.getByLabel('Username');
    await username.fill('trader');
    await username.press('Enter');
    const techno = screen.getByLabel('TCHN, Techno Labs');
    await techno.waitFor();

    // Buy one share. The number pad has no return key, so the app's Done button closes it.
    await techno.tap();
    await screen.getByLabel('Quantity').fill('1');
    await screen.getByRole('button', 'Done').tap();
    await screen.getByRole('button', 'BUY TCHN').tap();
    await screen.getByText(/^BUY 1 TCHN at ₹[\d,.]+ placed\.$/).waitFor();
    await device.back();
    await screen.getByLabel(/^Portfolio, tab/).tap();

    await expect(screen.getByText('TCHN', { visible: true })).toBeVisible();
    await expect(screen.getByText(/^1 shares · avg ₹/, { visible: true })).toBeVisible();
  });
});

import { test } from 'e2e';

test('slow', { timeout: 60_000 }, async () => {
  await new Promise((resolve) => setTimeout(resolve, 20_000));
});

import { describe, expect, it } from 'vitest';
import { downMarkup } from '../src/ui/PortalBoard';

describe('the portal board that did not load', () => {
  it('says so and offers RETRY, with R on a keyboard', () => {
    const html = downMarkup(false);
    expect(html).toContain('The board is not loading');
    expect(html).toContain('Check your connection and try again.');
    expect(html).toMatch(/id="pb-retry" class="pb-retry">/);
    expect(html).toContain('<span>RETRY</span>');
    expect(html).toContain('<kbd class="pb-retry-kbd">R</kbd>');
    expect(html).not.toContain('disabled');
  });
  it('turns the key to TRYING while it asks again, and it cannot be pressed twice', () => {
    const html = downMarkup(true);
    expect(html).toContain('<span>TRYING</span>');
    expect(html).toContain('is-trying" disabled');
    expect(html).not.toContain('RETRY');
  });
});

import { afterEach, expect, it, vi } from 'vitest';
import { trackVisit } from './visits';

afterEach(() => vi.unstubAllGlobals());

it.each([{ globalPrivacyControl: true }, { doNotTrack: '1' }])(
  'skips page views with browser privacy signal %o',
  (signal) => {
    vi.stubGlobal('navigator', signal);
    const post = vi.fn();
    vi.stubGlobal('fetch', post);
    trackVisit('/');
    expect(post).not.toHaveBeenCalled();
  },
);

it('counts navigation over HTTP with unavailable storage and only sends the referring domain', () => {
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('document', { referrer: 'https://example.com/private?q=abc' });
  vi.stubGlobal('location', { hostname: 'localhost' });
  vi.stubGlobal('sessionStorage', undefined);
  vi.stubGlobal('crypto', {
    getRandomValues: crypto.getRandomValues.bind(crypto),
  });
  const post = vi.fn().mockResolvedValue({});
  vi.stubGlobal('fetch', post);
  trackVisit('/');
  trackVisit('/products');
  const [first, next] = post.mock.calls.map(([, options]) =>
    JSON.parse(options.body),
  );
  expect(first.visitor).toMatch(
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
  );
  expect(next.visitor).toBe(first.visitor);
  expect(next.events).toEqual([{ path: '/products', referrer: 'example.com' }]);
});

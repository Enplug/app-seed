import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { assetResolver } from './asset.resolver';
import { assetsResolver } from './assets.resolver';
import { hasAssetsResolver } from './has-assets.resolver';
import { routes } from '../app.routes';
import { setupProviders } from '../../testing/fixtures';
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const route = (id = 'x1') => ({ params: { id } }) as unknown as ActivatedRouteSnapshot;
const state = {} as RouterStateSnapshot;
describe('Existing hash route and resolver contracts', () => {
  it('keeps the list/new/edit routes and resolver wiring', () => {
    expect(routes.map((route) => route.path)).toEqual(['', 'assets', 'assets/add', 'assets/:id']);
    expect(routes[0]?.redirectTo).toBe('/assets');
    expect(routes[3]?.resolve?.['asset']).toBe(assetResolver);
  });
  it('loads the existing asset and asset presence through the SDK', async () => {
    await setupProviders();
    expect(await TestBed.runInInjectionContext(() => assetResolver(route(), state))).toMatchObject({
      Id: 'x1',
    });
    expect(await TestBed.runInInjectionContext(() => hasAssetsResolver(route(), state))).toBe(true);
    expect(await TestBed.runInInjectionContext(() => assetsResolver(route(), state))).toHaveLength(
      4
    );
  });
  it('retains missing/failed asset fallbacks', async () => {
    const f = await setupProviders();
    expect(
      await TestBed.runInInjectionContext(() => assetResolver(route('missing'), state))
    ).toBeNull();
    f.sdk.account.getAssets.mockRejectedValue(new Error('failed'));
    expect(await TestBed.runInInjectionContext(() => assetResolver(route(), state))).toBeNull();
    expect(await TestBed.runInInjectionContext(() => assetsResolver(route(), state))).toEqual([]);
    expect(await TestBed.runInInjectionContext(() => hasAssetsResolver(route(), state))).toBe(
      false
    );
  });
});

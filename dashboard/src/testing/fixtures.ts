import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideTransloco, TranslocoService } from '@jsverse/transloco';
import { firstValueFrom, of } from 'rxjs';
import english from '../assets/i18n/en.json';
import type { Asset } from '../app/resolvers/asset.resolver';
import type { AssetValue } from '../../../shared/asset-value';

class EnglishLoader {
  getTranslation() {
    return of(english);
  }
}
export const translationProviders = () =>
  provideTransloco({
    config: {
      availableLangs: ['en'],
      defaultLang: 'en',
      prodMode: true,
      missingHandler: { logMissingKey: false },
    },
    loader: EnglishLoader,
  });
export const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
export const assetFixture = (index: number): Asset<AssetValue> => ({
  Id: `x${index}`,
  Order: index,
  VenueIds: ['group'],
  Value: { name: `Seed ${index}`, someSetting: `Setting ${index}` },
});
export async function setupProviders(count = 4, extra: unknown[] = []) {
  let assets = Array.from({ length: count }, (_, i) => assetFixture(i + 1));
  const account = {
    getUser: vi
      .fn()
      .mockResolvedValue({
        id: 'user',
        has: { limitedAccess: false },
        data: { locale: 'en', accountName: 'Account' },
      }),
    getAccount: vi.fn().mockResolvedValue({ accountId: 'account', appInstanceId: 'instance' }),
    getAssets: vi.fn(async () => structuredClone(assets)),
    getAssetsPagination: vi.fn(
      async ({
        page = 1,
        limit = 25,
        name = '',
        sortDirection = 'asc',
        sortBy = 'order',
      }: any = {}) => {
        const rows = assets
          .filter((row) => !name || row.Value.name.includes(name))
          .sort((a, b) =>
            sortBy === 'name'
              ? a.Value.name.localeCompare(b.Value.name)
              : (a.Order ?? 0) - (b.Order ?? 0)
          );
        if (sortDirection === 'desc') rows.reverse();
        return {
          Assets: structuredClone(rows.slice((page - 1) * limit, page * limit)),
          Pagination: {
            CurrentPage: page,
            Limit: limit,
            TotalPages: Math.ceil(rows.length / limit),
            TotalItems: rows.length,
          },
          Tags: ['Seed'],
        };
      }
    ),
    reorderAssets: vi.fn(async (data: any) => {
      const orders = new Map<string, number>(data.Assets.map((row: any) => [row.Id, row.Order]));
      assets = assets
        .map((row) => ({ ...row, Order: orders.get(row.Id ?? '') ?? row.Order }))
        .sort((a, b) => (a.Order ?? 0) - (b.Order ?? 0));
    }),
    updateAssetOrder: vi.fn().mockResolvedValue(undefined),
    saveAsset: vi.fn(async (asset: Asset<AssetValue>, _options?: unknown) => {
      const saved = { ...structuredClone(asset), Id: asset.Id || 'created' };
      assets = [...assets.filter((row) => row.Id !== saved.Id), saved];
      return saved;
    }),
    deleteAsset: vi.fn(async (id: string | string[]) => {
      const ids = Array.isArray(id) ? id : [id];
      assets = assets.filter((row) => !ids.includes(row.Id ?? ''));
    }),
    touchAsset: vi.fn().mockResolvedValue(undefined),
  };
  const dashboard = {
    setHeaderTitle: vi.fn(),
    setHeaderButtons: vi.fn(),
    pageLoading: vi.fn(),
    setDisplaySelectorVisibility: vi.fn(),
    setDisplaySelectorCallback: vi.fn(),
    setAppHasUnsavedChanges: vi.fn(),
    loadingIndicator: vi.fn(),
    successIndicator: vi.fn(),
    errorIndicator: vi.fn(),
    openConfirm: vi.fn().mockResolvedValue(undefined),
    previewAsset: vi.fn(),
  };
  const sdk = { account, dashboard, social: {}, appId: 'app-seed' };
  vi.stubGlobal('enplug', sdk);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  sessionStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideNoopAnimations(),
      translationProviders(),
      ...(extra as any[]),
    ],
  });
  await firstValueFrom(TestBed.inject(TranslocoService).load('en'));
  return { sdk };
}

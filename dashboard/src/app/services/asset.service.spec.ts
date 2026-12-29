import { TestBed } from '@angular/core/testing';
import { AssetService } from './asset.service';
import { setupProviders } from '../../testing/fixtures';
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Seed pagination service', () => {
  it('retains page, search, special-tag and sort request fields', async () => {
    const f = await setupProviders();
    const service = TestBed.inject(AssetService);
    await service.loadAssetsPagination({
      page: 2,
      limit: 50,
      name: 'Seed',
      tags: 'alpha,tag-inactive,tag-priority-play',
      sortBy: 'name',
      sortDirection: 'desc',
    });
    expect(f.sdk.account.getAssetsPagination).toHaveBeenCalledWith({
      page: 2,
      limit: 50,
      name: 'Seed',
      tags: 'alpha',
      isInactive: true,
      isPriority: true,
      enableNewPagination: true,
      sortBy: 'name',
      sortDirection: 'desc',
    });
    const tags: string[][] = [];
    service.selectedSpecialTags$.subscribe((value) => tags.push(value));
    expect(tags.at(-1)).toEqual(['tag-inactive', 'tag-priority-play']);
  });
  it('ends loading and propagates a failed page request', async () => {
    const f = await setupProviders();
    const service = TestBed.inject(AssetService);
    const loading: boolean[] = [];
    service.loading$.subscribe((value) => loading.push(value));
    f.sdk.account.getAssetsPagination.mockRejectedValueOnce(new Error('page failed'));
    await expect(service.loadAssetsPagination()).rejects.toThrow('page failed');
    expect(loading.at(-1)).toBe(false);
  });
  it('loads a complete reorder view without replacing the visible server page', async () => {
    await setupProviders(30);
    const service = TestBed.inject(AssetService);
    await service.loadAssetsPagination({ page: 2 });
    const pages: any[] = [];
    service.assets$.subscribe((rows) => pages.push(rows));
    const rows = await service.loadAllForReorder(30);
    expect(rows).toHaveLength(30);
    expect(pages.at(-1)).toHaveLength(5);
    expect(pages.at(-1)[0].Id).toBe('x26');
  });
  it('propagates reorder failures so pending changes can be retried', async () => {
    const f = await setupProviders();
    const service = TestBed.inject(AssetService);
    f.sdk.account.reorderAssets.mockRejectedValueOnce(new Error('save failed'));
    await expect(
      service.saveOrderPagination({
        ViewId: 'account',
        AppId: 'instance',
        Assets: [{ Id: 'x1', Order: 2 }],
      })
    ).rejects.toThrow('save failed');
    expect(f.sdk.dashboard.errorIndicator).toHaveBeenCalledWith('Could not save reordered assets');
  });
});

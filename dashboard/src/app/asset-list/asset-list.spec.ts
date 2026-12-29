import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AssetItemListComponent, AssetItemListToolbarComponent } from '@enplug/components2';
import { AssetListComponent } from './asset-list';
import { AssetService } from '../services/asset.service';
import { setupProviders, flush } from '../../testing/fixtures';

async function setup(count = 4) {
  const f = await setupProviders(count);
  const view = TestBed.createComponent(AssetListComponent);
  const component = view.componentInstance;
  const settle = async () => {
    view.detectChanges();
    await flush();
    view.detectChanges();
  };
  await settle();
  const list = view.debugElement.query(By.directive(AssetItemListComponent))
    .componentInstance as AssetItemListComponent;
  const rows = () => list.table.dataSource.orderedData.map((row) => row.asset.Id);
  const select = async (id: string) => {
    (view.nativeElement.querySelector(`#a_${id} input[type=checkbox]`) as HTMLInputElement).click();
    await settle();
  };
  const enter = async (id: string, order: number) => {
    list.table.orderEntered(id, order);
    await settle();
  };
  const move = async (moveBy: number) => {
    view.debugElement
      .query(By.directive(AssetItemListToolbarComponent))
      .componentInstance.moveAssets.emit(moveBy);
    await settle();
  };
  const drag = async (id: string, index: number) => {
    const row = list.table.dataSource.orderedData.find((item) => item.asset.Id === id);
    list.table.drop({ item: { data: row }, currentIndex: index } as any);
    await settle();
  };
  const save = async () => {
    (view.nativeElement.querySelector('.assets-toolbar__element a') as HTMLAnchorElement).click();
    await settle();
  };
  return { ...f, view, component, list, rows, select, enter, move, drag, save, settle };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Real seed asset library', () => {
  it('renders original names and server orders with the existing columns', async () => {
    const f = await setup();
    expect(f.rows()).toEqual(['x1', 'x2', 'x3', 'x4']);
    expect(f.view.nativeElement.textContent).toContain('Seed 1');
    expect(f.sdk.account.getAssetsPagination).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, limit: 25, enableNewPagination: true })
    );
    expect(f.component.columnsToDisplay).toEqual([
      'drag',
      'select',
      'order',
      'editable-name',
      'tags',
      'preview',
      'displays',
      'duplicate',
      'delete',
    ]);
  });
  it('saves nonempty changed IDs/orders from the empty library save event', async () => {
    const f = await setup();
    await f.drag('x4', 0);
    await f.save();
    expect(f.sdk.account.reorderAssets).toHaveBeenCalledWith({
      ViewId: 'account',
      AppId: 'instance',
      Assets: [
        { Id: 'x4', Order: 1 },
        { Id: 'x1', Order: 2 },
        { Id: 'x2', Order: 3 },
        { Id: 'x3', Order: 4 },
      ],
    });
    expect(f.sdk.dashboard.loadingIndicator).toHaveBeenCalledWith('Saving order');
    expect(f.sdk.dashboard.successIndicator).toHaveBeenCalledWith('Saved order');
    expect(f.component.order.hasChanges).toBe(false);
  });
  it('stages grouped arrow moves until save and retains the asset schema', async () => {
    const f = await setup();
    await f.select('x1');
    await f.select('x3');
    await f.move(100);
    expect(f.rows()).toEqual(['x2', 'x4', 'x1', 'x3']);
    expect(f.sdk.account.reorderAssets).not.toHaveBeenCalled();
    expect(f.component.assets.find((row) => row.Id === 'x1')?.Value).toEqual({
      name: 'Seed 1',
      someSetting: 'Setting 1',
    });
    await f.save();
  });
  it('keeps checkmarks and highlighted selected rows aligned', async () => {
    const f = await setup();
    await f.select('x3');
    await f.select('x4');
    expect(f.list.selectedAssetsIds).toEqual(['x3', 'x4']);
    for (const id of ['x3', 'x4']) {
      expect(f.view.nativeElement.querySelector(`#a_${id} input`).checked).toBe(true);
      expect(f.view.nativeElement.querySelector(`#a_${id}`).classList.contains('selected')).toBe(
        true
      );
    }
    await f.select('x3');
    expect(f.list.selectedAssetsIds).toEqual(['x4']);
    expect(f.view.nativeElement.querySelector('#a_x3 input').checked).toBe(false);
  });
  it('does not save moves restored to the original order', async () => {
    const f = await setup();
    await f.select('x2');
    await f.move(1);
    await f.move(-1);
    f.list.onSaveReorder();
    await f.settle();
    expect(f.sdk.account.reorderAssets).not.toHaveBeenCalled();
  });
  it('follows numeric moves across server page boundaries', async () => {
    const f = await setup(30);
    await f.enter('x1', 30);
    expect(f.component.paginationParams.page).toBe(2);
    expect(f.rows()).toContain('x1');
    await f.save();
    expect(f.sdk.account.getAssetsPagination).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, limit: 30 })
    );
    expect(f.sdk.account.reorderAssets.mock.lastCall?.[0].Assets).toContainEqual({
      Id: 'x1',
      Order: 30,
    });
  });
  it('uses second-page offsets for drag moves', async () => {
    const f = await setup(30);
    f.component.onPaginationChange({ page: 2, limit: 25 });
    await f.settle();
    await f.drag('x26', 4);
    await f.save();
    const changes = f.sdk.account.reorderAssets.mock.lastCall?.[0].Assets;
    expect(changes).toHaveLength(5);
    expect(changes).toContainEqual({ Id: 'x26', Order: 30 });
  });
  it('connects the real sort to server parameters and descending ordering', async () => {
    const f = await setup();
    f.list.sortDataBy('order', 'desc');
    await f.settle();
    expect(f.rows()).toEqual(['x4', 'x3', 'x2', 'x1']);
    await f.select('x3');
    await f.move(-1);
    await f.save();
    expect(f.sdk.account.reorderAssets.mock.lastCall?.[0].Assets).toEqual([
      { Id: 'x4', Order: 3 },
      { Id: 'x3', Order: 4 },
    ]);
  });
  it('keeps pending order after failure and supports retry', async () => {
    const f = await setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await f.enter('x1', 3);
    f.sdk.account.reorderAssets.mockRejectedValueOnce(new Error('failed'));
    await f.save();
    expect(f.component.order.hasChanges).toBe(true);
    expect(f.sdk.dashboard.errorIndicator).toHaveBeenCalledWith('Could not save reordered assets');
    await f.save();
    expect(f.component.order.hasChanges).toBe(false);
  });
  it('refreshes metadata without losing pending order', async () => {
    const f = await setup();
    await f.enter('x3', 1);
    const asset = f.list.displayedAssets.find((row) => row.Id === 'x1')!;
    await f.component.onNameEdit({ asset, newName: 'Renamed' });
    await f.settle();
    expect(f.rows()).toEqual(['x3', 'x1', 'x2', 'x4']);
    expect(f.component.assets.find((row) => row.Id === 'x1')?.Value).toEqual({
      name: 'Renamed',
      Name: 'Renamed',
      someSetting: 'Setting 1',
    });
    expect(f.component.order.hasChanges).toBe(true);
  });
  it('refreshes search results and does not redirect an empty filtered result', async () => {
    const f = await setup();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl');
    f.component.onSearchExternalTags(
      JSON.stringify({ filters: { value: 'No matches', tags: [] } })
    );
    await new Promise((resolve) => setTimeout(resolve, 650));
    await f.settle();
    expect(f.rows()).toEqual([]);
    expect(navigate).not.toHaveBeenCalled();
    f.component.onClearFilters();
    await f.settle();
    expect(f.rows()).toHaveLength(4);
  });
  it('keeps the shared search service usable after leaving and returning to the list', async () => {
    const f = await setup();
    f.view.destroy();
    const view = TestBed.createComponent(AssetListComponent);
    view.detectChanges();
    await flush();
    const service = TestBed.inject(AssetService);
    service.searchExternalTags(JSON.stringify({ filters: { value: 'Seed 2', tags: [] } }));
    await new Promise((resolve) => setTimeout(resolve, 650));
    view.detectChanges();
    expect(view.nativeElement.textContent).toContain('Seed 2');
    expect(view.nativeElement.textContent).not.toContain('Seed 1');
  });
  it('makes only one server request per pagination event', async () => {
    const f = await setup(30);
    f.sdk.account.getAssetsPagination.mockClear();
    f.component.onPaginationChange({ page: 2, limit: 25 });
    await f.settle();
    expect(f.sdk.account.getAssetsPagination).toHaveBeenCalledTimes(1);
  });
  it('guards ordering under search and other sorts', async () => {
    const f = await setup();
    f.component.paginationParams.name = 'Seed';
    await f.component.onOrderChange({ assetId: 'x1', newOrder: 3 });
    expect(f.component.order.hasChanges).toBe(false);
    f.component.paginationParams.name = '';
    f.component.paginationParams.sortBy = 'name';
    await f.component.onMoveAssets({ assetIds: ['x1'], moveBy: 1 });
    expect(f.component.order.hasChanges).toBe(false);
  });
  it('retains preview, deploy/schedule and placeholder bulk event contracts', async () => {
    const f = await setup();
    const asset = f.list.displayedAssets[0]!;
    f.component.onPreviewAsset(asset);
    expect(f.sdk.dashboard.previewAsset).toHaveBeenCalledWith({
      asset: expect.objectContaining({ Id: 'x1' }),
    });
    await f.component.onDeployAsset(asset);
    expect(f.sdk.account.saveAsset.mock.lastCall?.[1]).toMatchObject({
      showDeployDialog: true,
      showSchedule: true,
      scheduleOptions: { showDuration: true, showPriorityPlay: true },
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    f.component.onBulkEdit([asset]);
    f.component.onBulkCopy([asset]);
    expect(console.log).toHaveBeenCalledTimes(2);
  });
  it.each(['delete', 'bulk delete', 'duplicate'])(
    'discards stale pending order after %s',
    async (action) => {
      const f = await setup();
      await f.enter('x3', 1);
      const asset = f.list.displayedAssets.find((row) => row.Id === 'x2')!;
      if (action === 'delete') await f.component.onRemoveAsset(asset);
      else if (action === 'bulk delete') await f.component.onRemoveSelectedAssets([asset]);
      else await f.component.onDuplicateAsset(asset);
      await f.settle();
      expect(f.component.order.hasChanges).toBe(false);
    }
  );
  it('clears pending order and selection when the display view changes', async () => {
    const f = await setup();
    await f.select('x2');
    await f.move(1);
    f.sdk.dashboard.setDisplaySelectorCallback.mock.lastCall?.[0]('group');
    await f.settle();
    expect(f.component.order.hasChanges).toBe(false);
    expect(f.list.selectedAssetsIds).toEqual([]);
  });
});

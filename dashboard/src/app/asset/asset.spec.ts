import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { AssetComponent } from './asset';
import { assetFixture, flush, setupProviders } from '../../testing/fixtures';

async function setup(existing = true, hasAssets = true) {
  const asset = existing ? assetFixture(1) : undefined;
  const f = await setupProviders(4, [
    { provide: ActivatedRoute, useValue: { snapshot: { data: { asset, hasAssets } } } },
  ]);
  const view = TestBed.createComponent(AssetComponent);
  view.detectChanges();
  await flush();
  view.detectChanges();
  const settle = async () => {
    view.detectChanges();
    await flush();
    view.detectChanges();
  };
  const edit = async (index: number, value: string) => {
    const input = view.nativeElement.querySelectorAll('enplug-text-input input')[
      index
    ] as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  };
  return { ...f, view, component: view.componentInstance, edit, settle };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
describe('Seed asset editor', () => {
  it('renders the two existing fields and placeholder section with an unchanged saved asset', async () => {
    const f = await setup();
    expect(f.view.nativeElement.querySelectorAll('enplug-text-input')).toHaveLength(2);
    expect(f.view.nativeElement.textContent).toContain('Additional Settings');
    expect(f.component.hasChanges).toBe(false);
    expect(f.sdk.account.touchAsset).toHaveBeenCalledWith('x1');
    expect(f.sdk.dashboard.setHeaderButtons.mock.lastCall?.[0].at(-1).disabled).toBe(true);
  });
  it('updates name/setting through the real controls and preserves scheduling options on save', async () => {
    const f = await setup();
    await f.edit(0, 'Changed seed');
    await f.edit(1, 'Configured value');
    expect(f.component.hasChanges).toBe(true);
    expect(f.sdk.dashboard.setHeaderButtons.mock.lastCall?.[0].at(-1).disabled).toBe(false);
    await f.component.saveAsset();
    expect(f.sdk.account.saveAsset).toHaveBeenCalledWith(
      expect.objectContaining({
        Id: 'x1',
        Value: { name: 'Changed seed', someSetting: 'Configured value' },
      }),
      { showSchedule: true, scheduleOptions: { showDuration: true, showPriorityPlay: true } }
    );
    expect(f.component.hasChanges).toBe(false);
    expect(f.sdk.dashboard.successIndicator).toHaveBeenCalledWith('Asset saved');
  });
  it('creates the original default schema and navigates to the list after saving', async () => {
    const f = await setup(false, false);
    expect(f.component.asset).toEqual({
      Id: undefined,
      Value: { name: 'New Asset', someSetting: 'Default Value' },
      VenueIds: [],
    });
    expect(f.sdk.dashboard.setHeaderButtons.mock.lastCall?.[0]).toHaveLength(1);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await f.component.saveAsset();
    expect(navigate).toHaveBeenCalledWith('/assets');
  });
  it('retains dirty fields and original values after a rejected save', async () => {
    const f = await setup();
    await f.edit(1, 'Retry me');
    f.sdk.account.saveAsset.mockRejectedValueOnce(new Error('failed'));
    await f.component.saveAsset();
    expect(f.component.hasChanges).toBe(true);
    expect(f.component.asset.Value.someSetting).toBe('Retry me');
    expect(f.component.originalAsset.Value.someSetting).toBe('Setting 1');
    expect(f.sdk.dashboard.errorIndicator).toHaveBeenCalledWith('Could not save asset');
  });
  it('retains My Assets navigation and canceled-save behavior', async () => {
    const f = await setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await f.sdk.dashboard.setHeaderButtons.mock.lastCall?.[0][0].action();
    expect(navigate).toHaveBeenCalledWith('/assets');
    f.sdk.account.saveAsset.mockResolvedValueOnce(undefined as any);
    await f.component.saveAsset();
    expect(f.sdk.dashboard.successIndicator).not.toHaveBeenCalled();
  });
});

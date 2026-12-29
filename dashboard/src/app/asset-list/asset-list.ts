import {
  Component,
  NgZone,
  type OnInit,
  type OnDestroy,
  type AfterViewInit,
  DestroyRef,
  ViewChild,
  inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import type { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CDK_DRAG_CONFIG } from '@angular/cdk/drag-drop';
import { PaginatedAssetOrder } from '../paginated-asset-order';
import { TranslocoService } from '@jsverse/transloco';
import { EnplugService } from '../services/enplug.service';
import { AssetService } from '../services/asset.service';
import type { AssetValue } from '../../../../shared/asset-value';
import type { Asset } from '../resolvers/asset.resolver';
import {
  AssetItemListComponent,
  type AssetType,
  type NameEditEvent,
  type SaveReorderEvent,
  type MoveAssetsEvent,
  type OrderChangeEvent,
} from '@enplug/components2';
import type { PaginationResponse, ReorderAssets } from '../models/pagination';
import { environment } from '../../environments/environment';

@Component({
  selector: 'ep-asset-list',
  providers: [{ provide: CDK_DRAG_CONFIG, useValue: { previewClass: 'seed-asset-drag-preview' } }],
  standalone: true,
  imports: [CommonModule, AssetItemListComponent],
  templateUrl: './asset-list.html',
  styleUrl: './asset-list.scss',
})
export class AssetListComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly enplug = inject(EnplugService);
  private readonly assetService = inject(AssetService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly zone = inject(NgZone);
  private readonly transloco = inject(TranslocoService);

  @ViewChild(AssetItemListComponent) private assetList?: AssetItemListComponent;
  private readonly destroyRef = inject(DestroyRef);
  private serverAssets: Asset<AssetValue>[] = [];
  get paginationParams() {
    return this.assetService.paginationParams;
  }
  readonly order = new PaginatedAssetOrder<Asset<AssetValue>>(
    () => this.serverAssets,
    () => this.paginationParams,
    () => this.assetService.totalItems,
    (total) => this.assetService.loadAllForReorder(total),
    () => this.assetList,
    () => this.showOrderPage()
  );
  assets: Asset<AssetValue>[] = [];
  assetListItems: AssetType[] = [];
  columnsToDisplay = [
    'drag',
    'select',
    'order',
    'editable-name',
    'tags',
    'preview',
    'displays',
    'duplicate',
    'delete',
  ];

  loading$: Observable<boolean> = this.assetService.loading$;
  pagination$: Observable<PaginationResponse> = this.assetService.pagination$;
  tags$: Observable<string[]> = this.assetService.tags$;
  selectedSpecialTags$: Observable<string[]> = this.assetService.selectedSpecialTags$;
  enableNewPagination = environment.newPagination;

  async ngOnInit(): Promise<void> {
    this.setHeader();
    this.assetService.assets$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((assets) => {
      this.serverAssets = assets;
      this.order.refreshMetadata(assets);
      this.showOrderPage();
    });
    await this.loadAssets();
    this.enplug.dashboard.pageLoading(false);
  }

  ngAfterViewInit(): void {
    this.assetList?.table?.sort.sortChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ active, direction }) => {
        this.discardOrder();
        const sortBy = (
          { order: 'order', sortName: 'name', displays: 'displaygroupcount' } as const
        )[active as 'order' | 'sortName' | 'displays'];
        void this.assetService.loadAssetsPagination({
          sortBy: sortBy ?? 'order',
          sortDirection: direction || 'asc',
          page: 1,
        });
      });
  }

  ngOnDestroy(): void {
    this.enplug.dashboard.setDisplaySelectorVisibility(false);
  }

  async loadAssets(): Promise<void> {
    const result = await this.assetService.loadAssetsPagination();
    if (
      result.assets.length === 0 &&
      !this.paginationParams.name &&
      !this.paginationParams.tags &&
      (this.paginationParams.page ?? 1) === 1
    ) {
      await this.addNewAsset();
    }
  }

  private showOrderPage(): void {
    this.assets = this.enableNewPagination ? this.order.page : this.order.all;
    this.mapAssetsToListItems();
    this.enplug.dashboard.setAppHasUnsavedChanges(this.order.hasChanges);
  }

  private discardOrder(): void {
    this.order.reset();
    this.assetList?.clearSelection();
  }

  private mapAssetsToListItems(): void {
    this.assetListItems = this.assets.map(
      (asset) =>
        ({
          Id: asset.Id,
          Name: asset.Value.name || '(no name)',
          Order: asset.Order,
          VenueIds: asset.VenueIds || [],
          Schedule: asset.Schedule,
          Value: asset.Value,
        }) as AssetType
    );
  }

  hasPriorityPlay(asset: Asset<AssetValue>): boolean {
    return !!(asset?.Schedule?.IsPriority && (asset?.VenueIds?.length ?? 0) > 0);
  }

  async onEditAsset(asset: AssetType): Promise<void> {
    await this.enplug.dashboard.pageLoading(true);
    const originalAsset = this.assets.find((a) => a.Id === asset.Id);
    if (originalAsset) {
      this.router.navigate([`/assets/${originalAsset.Id}`]);
    }
  }

  async onDeployAsset(asset: AssetType): Promise<void> {
    const originalAsset = this.assets.find((a) => a.Id === asset.Id);
    if (!originalAsset) return;

    const options = {
      showDeployDialog: true,
      showSchedule: true,
      scheduleOptions: {
        showDuration: true,
        showPriorityPlay: true,
      },
    };

    try {
      const savedAsset = await this.enplug.account.saveAsset(originalAsset, options);
      if (savedAsset) {
        this.replaceAsset(originalAsset, savedAsset);
        this.reloadAssets();
      }
    } catch {}
  }

  onPreviewAsset(asset: AssetType): void {
    const originalAsset = this.assets.find((a) => a.Id === asset.Id);
    if (originalAsset) {
      this.enplug.dashboard.previewAsset({ asset: originalAsset });
    }
  }

  async onDuplicateAsset(asset: AssetType): Promise<void> {
    const originalAsset = this.assets.find((a) => a.Id === asset.Id);
    if (!originalAsset) return;

    const assetName = originalAsset.Value?.name || '(no name)';

    try {
      this.enplug.dashboard.loadingIndicator(
        this.transloco.translate('assetList.mySigns.duplicateAsset.inProgress', { assetName })
      );

      const duplicatedAsset = {
        ...originalAsset,
        Id: undefined,
        VenueIds: [],
        Value: {
          ...originalAsset.Value,
          name: this.transloco.translate('assetList.mySigns.duplicateAsset.defaultCopyName', {
            assetName,
          }),
        },
      };

      const options = {
        showDeployDialog: false,
      };

      const savedAsset = await this.enplug.account.saveAsset(duplicatedAsset, options);
      if (savedAsset) {
        this.enplug.dashboard.successIndicator(
          this.transloco.translate('assetList.mySigns.duplicateAsset.success', { assetName })
        );
        this.discardOrder();
        await this.loadAssets();
      }
    } catch (error) {
      console.error('Error duplicating asset:', error);
      this.enplug.dashboard.errorIndicator(
        this.transloco.translate('assetList.mySigns.duplicateAsset.failed')
      );
    }
  }

  async onNameEdit(event: NameEditEvent): Promise<void> {
    const { asset, newName } = event;
    const originalAsset = this.assets.find((a) => a.Id === asset.Id);
    if (!originalAsset) return;

    try {
      const updatedValue = { ...originalAsset.Value, name: newName, Name: newName };
      const updatedAsset = { ...originalAsset, Value: updatedValue };
      const savedAsset = await this.enplug.account.saveAsset(updatedAsset);
      if (savedAsset) this.order.refreshMetadata([savedAsset]);
      await this.reloadAssets();
    } catch {
      this.enplug.dashboard.errorIndicator(
        this.transloco.translate('assetList.mySigns.editName.failed')
      );
    }
  }

  async onSaveReorder({ isAccountView, hasFilter }: SaveReorderEvent): Promise<void> {
    const changes = this.order.changes;
    if (!changes.length) return;
    if (!this.enableNewPagination && (isAccountView || hasFilter)) {
      try {
        await this.enplug.dashboard.openConfirm({
          title: this.transloco.translate('assetList.mySigns.reorderSaveConfirmDialog.title'),
          text: isAccountView
            ? this.transloco.translate(
                'assetList.mySigns.reorderSaveConfirmDialog.text.accountView'
              )
            : this.transloco.translate(
                'assetList.mySigns.reorderSaveConfirmDialog.text.filteredView'
              ),
          confirmText: this.transloco.translate(
            'assetList.mySigns.reorderSaveConfirmDialog.confirmReorder'
          ),
        });
      } catch {
        return;
      }
    }
    try {
      if (this.enableNewPagination) {
        const account = await this.enplug.account.getAccount();
        const data: ReorderAssets = {
          ViewId: account.accountId,
          AppId: account.appInstanceId,
          Assets: changes,
        };
        await this.assetService.saveOrderPagination(data);
      } else {
        await this.enplug.account.updateAssetOrder(this.order.all);
      }
      this.discardOrder();
      await this.loadAssets();
    } catch (error) {
      console.error('Could not save reordered assets', error);
    }
  }

  onPaginationChange(event: { page: number; limit: number }): void {
    this.assetService.paginationParams = { ...this.paginationParams, ...event };
    if (this.order.hasChanges) this.showOrderPage();
    else void this.loadAssets();
  }

  onSearchExternalTags(search: string): void {
    this.discardOrder();
    this.assetService.searchExternalTags(search);
  }
  onClearFilters(): void {
    this.discardOrder();
    this.assetService.clearFilters();
  }
  async onMoveAssets(event: MoveAssetsEvent): Promise<void> {
    await this.tryReorder(() => this.order.move(event));
  }
  async onOrderChange(event: OrderChangeEvent): Promise<void> {
    await this.tryReorder(() => this.order.enter(event));
  }
  async onDragDropReorder(event: {
    updatedOrders: { id: string; order: number }[];
  }): Promise<void> {
    await this.tryReorder(() => this.order.drag(event));
  }
  private async tryReorder(update: () => Promise<void>): Promise<void> {
    try {
      await update();
    } catch (error) {
      this.enplug.dashboard.errorIndicator(
        this.transloco.translate('assetList.mySigns.reorderAssets.failed')
      );
      console.error(error);
    }
  }

  async onRemoveSelectedAssets(assets: AssetType[]): Promise<void> {
    if (!assets || assets.length === 0) return;

    const count = assets.length;
    const text =
      count === 1
        ? this.transloco.translate('assetList.mySigns.removeSelectedAssets.confirmTextSingular', {
            count,
          })
        : this.transloco.translate('assetList.mySigns.removeSelectedAssets.confirmText', { count });

    try {
      await this.enplug.dashboard.openConfirm({
        title: this.transloco.translate('assetList.mySigns.removeSelectedAssets.title'),
        text,
        cancelText: this.transloco.translate('assetList.mySigns.removeSelectedAssets.cancel'),
        confirmText: this.transloco.translate('assetList.mySigns.removeSelectedAssets.confirm'),
        confirmClass: 'btn-danger',
      });

      this.enplug.dashboard.loadingIndicator(
        this.transloco.translate('assetList.mySigns.removeSelectedAssets.inProgress')
      );

      const deletePromises = assets.map((asset) => this.enplug.account.deleteAsset(asset.Id));

      await Promise.all(deletePromises);
      this.discardOrder();

      this.enplug.dashboard.successIndicator(
        this.transloco.translate('assetList.mySigns.removeSelectedAssets.success', { count })
      );
      await this.reloadAssets();
    } catch (error) {
      if (error) {
        this.enplug.dashboard.errorIndicator(
          this.transloco.translate('assetList.mySigns.removeSelectedAssets.failed')
        );
      }
    }
  }

  onBulkEdit(assets: AssetType[]): void {
    // TODO: Implement bulk edit - open editor with multiple assets
    console.log('Bulk edit assets', assets);
  }

  onBulkCopy(assets: AssetType[]): void {
    // TODO: Implement bulk copy - duplicate multiple assets
    console.log('Bulk copy assets', assets);
  }

  onHasUnsavedChanges(hasUnsavedChanges: boolean): void {
    this.enplug.dashboard.setAppHasUnsavedChanges(hasUnsavedChanges);
  }

  async onRemoveAsset(asset: AssetType): Promise<void> {
    if (!asset) return;

    const originalAsset = this.assets.find((a) => a.Id === asset.Id);
    if (!originalAsset) return;

    const assetName =
      originalAsset.JsonValue?.name ||
      originalAsset.JsonValue?.Name ||
      originalAsset.Value?.name ||
      '(no name)';

    try {
      await this.enplug.dashboard.openConfirm({
        title: this.transloco.translate('assetList.mySigns.removeAssetConfirmDialog.title'),
        text: this.transloco.translate('assetList.mySigns.removeAssetConfirmDialog.text', {
          assetName,
        }),
        cancelText: this.transloco.translate('assetList.mySigns.removeAssetConfirmDialog.cancel'),
        confirmText: this.transloco.translate(
          'assetList.mySigns.removeAssetConfirmDialog.confirmDelete'
        ),
        confirmClass: 'btn-danger',
      });

      this.enplug.dashboard.loadingIndicator(
        this.transloco.translate('assetList.mySigns.removeAsset.inProgress', { assetName })
      );

      try {
        await this.enplug.account.deleteAsset(originalAsset.Id);
        this.discardOrder();
        this.enplug.dashboard.successIndicator(
          this.transloco.translate('assetList.mySigns.removeAsset.success', { assetName })
        );
        this.reloadAssets();
      } catch {
        this.enplug.dashboard.errorIndicator(
          this.transloco.translate('assetList.mySigns.removeAsset.failed')
        );
      }
    } catch {}
  }

  private setHeader(): void {
    this.enplug.dashboard.setHeaderTitle('');
    this.enplug.dashboard.setHeaderButtons([
      {
        text: this.transloco.translate('assetList.header.addButton'),
        action: () => this.zone.run(() => this.addNewAsset()),
        class: 'btn-primary',
      },
    ]);

    this.enplug.dashboard.setDisplaySelectorCallback((_displayId: string) => {
      this.zone.run(() => {
        this.discardOrder();
        this.assetService.paginationParams.page = 1;
        this.reloadAssets();
      });
    });
  }

  private async addNewAsset(): Promise<void> {
    await this.enplug.dashboard.pageLoading(true);
    this.router.navigateByUrl('assets/add');
  }

  private replaceAsset(asset: Asset<AssetValue>, newAsset: Asset<AssetValue>): void {
    const assetIndex = this.assets.findIndex(({ Id }) => Id === asset.Id);
    if (assetIndex >= 0) {
      this.assets[assetIndex] = newAsset;
    }
  }

  private async reloadAssets(): Promise<void> {
    await this.loadAssets();
  }
}

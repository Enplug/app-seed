import type {
  AssetItemListComponent,
  MoveAssetsEvent,
  OrderChangeEvent,
} from '@enplug/components2';
import type { PaginationConfig } from './models/pagination';

type Ordered = { Id?: string; Order?: number };

// Track the complete view independently of components2's empty save event.
export class PaginatedAssetOrder<T extends Ordered> {
  private rows: T[] | null = null;
  private base: T[] | null = null;
  private original = new Map<string, number | undefined>();
  private request: Promise<boolean> | null = null;
  private generation = 0;

  constructor(
    private readonly pageRows: () => T[],
    private readonly query: () => PaginationConfig,
    private readonly total: () => number,
    private readonly loadAll: (total: number) => Promise<T[]>,
    private readonly list: () => AssetItemListComponent | undefined,
    private readonly render: () => void
  ) {}

  get changes(): { Id: string; Order: number }[] {
    return (this.rows ?? []).flatMap((row) =>
      row.Id && row.Order !== undefined && this.original.get(row.Id) !== row.Order
        ? [{ Id: row.Id, Order: row.Order }]
        : []
    );
  }
  get hasChanges(): boolean {
    return this.changes.length > 0;
  }
  get all(): T[] {
    return this.rows ? this.visual(this.rows) : this.pageRows();
  }
  get page(): T[] {
    if (!this.rows) return this.pageRows();
    const { page = 1, limit = 25 } = this.query();
    return this.visual(this.rows).slice((page - 1) * limit, page * limit);
  }
  reset(): void {
    this.generation++;
    this.rows = null;
    this.base = null;
    this.request = null;
    this.original.clear();
    this.list()?.clearReorder();
  }
  refreshMetadata(page: T[]): void {
    if (!this.hasChanges) {
      this.reset();
      return;
    }
    const updates = new Map(page.map((row) => [row.Id, row]));
    this.rows = (this.rows ?? []).map((row) => ({
      ...row,
      ...updates.get(row.Id),
      Order: row.Order,
    }));
  }
  async move({ assetIds, moveBy }: MoveAssetsEvent): Promise<void> {
    if (!assetIds.length || !Number.isInteger(moveBy) || !moveBy || !(await this.prepare())) return;
    const visual = this.visual(this.rows ?? this.base ?? []);
    const selected = visual.filter((row) => row.Id && assetIds.includes(row.Id));
    if (!selected.length) return;
    const first = visual.findIndex((row) => row.Id && assetIds.includes(row.Id));
    const target = Math.max(0, Math.min(first + moveBy, visual.length));
    const rest = visual.filter((row) => !row.Id || !assetIds.includes(row.Id));
    rest.splice(target, 0, ...selected);
    this.apply(rest, moveBy > 0 ? selected.at(-1)?.Id : selected[0]?.Id);
  }
  async enter({ assetId, newOrder }: OrderChangeEvent): Promise<void> {
    if (!Number.isInteger(newOrder) || newOrder < 1 || !(await this.prepare())) return;
    const visual = this.visual(this.rows ?? this.base ?? []);
    const previous = visual.findIndex((row) => row.Id === assetId);
    let target = visual.findIndex((row) => row.Order === newOrder);
    if (target < 0)
      target = visual.findIndex(
        (row) => row.Order === Math.max(...visual.map((item) => item.Order ?? 0))
      );
    if (previous >= 0 && target >= 0)
      await this.move({ assetIds: [assetId], moveBy: target - previous });
  }
  async drag({ updatedOrders }: { updatedOrders: { id: string; order: number }[] }): Promise<void> {
    if (
      !updatedOrders.length ||
      updatedOrders.some((row) => !Number.isInteger(row.order) || row.order < 1)
    )
      return;
    const { page = 1, limit = 25 } = this.query();
    const start = (page - 1) * limit;
    const length = this.page.length;
    const indices = new Map(
      updatedOrders.map(({ id, order }) => [
        id,
        this.descending ? start + length - order : order - start - 1,
      ])
    );
    if (!(await this.prepare())) return;
    const visual = this.visual(this.rows ?? this.base ?? []);
    const current = visual.slice(start, start + length);
    const arranged: (T | undefined)[] = new Array(length);
    for (const row of current) {
      const index = row.Id ? indices.get(row.Id) : undefined;
      if (index !== undefined && index >= 0 && index < length) arranged[index] = row;
    }
    const rest = current.filter((row) => !arranged.includes(row));
    const result = Array.from({ length }, (_, index) => arranged[index] ?? rest.shift()).filter(
      (row): row is T => row !== undefined
    );
    this.apply([...visual.slice(0, start), ...result, ...visual.slice(start + length)]);
  }
  private get descending(): boolean {
    return this.query().sortBy === 'order' && this.query().sortDirection === 'desc';
  }
  private visual(rows: T[]): T[] {
    return this.descending ? [...rows].reverse() : rows;
  }
  private async prepare(): Promise<boolean> {
    const query = this.query();
    const list = this.list();
    if (
      query.name ||
      query.tags ||
      (query.sortBy && query.sortBy !== 'order') ||
      list?.hasSearchBarValue ||
      list?.table?.hasFilter ||
      list?.table?.isSortedByOtherColumn ||
      (list?.isAccountView && list.isLimitedUser)
    )
      return false;
    if (this.rows || this.base) return true;
    const generation = this.generation;
    this.request ??= this.loadBase(generation);
    return this.request;
  }
  private async loadBase(generation: number): Promise<boolean> {
    try {
      const page = this.pageRows();
      const all = this.total() > page.length ? await this.loadAll(this.total()) : page;
      if (generation !== this.generation || !all.length) return false;
      const sorted = [...all].sort((a, b) => (a.Order ?? 0) - (b.Order ?? 0));
      this.original = new Map(sorted.flatMap((row) => (row.Id ? [[row.Id, row.Order]] : [])));
      this.base = sorted.map((row, index) => ({ ...row, Order: index + 1 }));
      return true;
    } finally {
      if (generation === this.generation) this.request = null;
    }
  }
  private apply(visual: T[], followId?: string): void {
    this.rows = visual
      .map((row, index) => ({ ...row, Order: this.descending ? visual.length - index : index + 1 }))
      .sort((a, b) => (a.Order ?? 0) - (b.Order ?? 0));
    if (followId)
      this.query().page =
        Math.floor(visual.findIndex((row) => row.Id === followId) / (this.query().limit ?? 25)) + 1;
    this.list()?.clearReorder();
    this.render();
    this.list()?.table?.tryScrollAssetIntoView(followId);
  }
}

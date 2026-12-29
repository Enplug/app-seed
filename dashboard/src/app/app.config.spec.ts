import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslocoHttpLoader } from './app.config';

describe('Dashboard and components2 translation loading', () => {
  it('loads both shipped English catalogs before rendering their keys', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    let result: unknown;
    TestBed.inject(TranslocoHttpLoader)
      .getTranslation('en')
      .subscribe((value) => {
        result = value;
      });
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne('assets/i18n/en.json')
      .flush({ assetList: { header: { addButton: 'New Asset' } } });
    http
      .expectOne('assets/components2/i18n/en.json')
      .flush({ components: { assetItemList: { table: { orderColumn: 'Order' } } } });
    expect(result).toEqual({
      assetList: { header: { addButton: 'New Asset' } },
      components: { assetItemList: { table: { orderColumn: 'Order' } } },
    });
    http.verify();
  });
});

import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
describe('Dashboard shell', () => {
  it('renders the existing route outlet', () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
    const view = TestBed.createComponent(App);
    view.detectChanges();
    expect(view.componentInstance).toBeTruthy();
    expect(view.nativeElement.querySelector('router-outlet')).not.toBeNull();
  });
});

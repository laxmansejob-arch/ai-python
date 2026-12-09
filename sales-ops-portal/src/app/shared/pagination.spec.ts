import { TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

function render(page: number, totalPages: number) {
  const fixture = TestBed.createComponent(Pagination);
  fixture.componentRef.setInput('page', page);
  fixture.componentRef.setInput('totalPages', totalPages);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('Pagination', () => {
  it('renders nothing when there is only one page', () => {
    expect(render(1, 1).querySelector('nav')).toBeNull();
  });

  it('shows first, last and neighbours with gaps between', () => {
    const el = render(10, 20);
    const labels = [...el.querySelectorAll('li')].map((li) => li.textContent?.trim());
    expect(labels).toEqual(['1', '…', '9', '10', '11', '…', '20']);
  });

  it('marks the current page with aria-current and disables Previous on page 1', () => {
    const el = render(1, 5);
    expect(el.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('1');
    const previous = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Previous'));
    expect(previous?.disabled).toBe(true);
  });
});

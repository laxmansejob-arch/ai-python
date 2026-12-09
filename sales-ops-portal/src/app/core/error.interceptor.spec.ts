import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { errorInterceptor } from './error.interceptor';
import { ApiError } from './models';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([errorInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  it('turns API problem details into an ApiError with camelCase field names', () => {
    let error: ApiError | undefined;
    http.post('/api/customers', {}).subscribe({ error: (e) => (error = e) });

    backend.expectOne('/api/customers').flush(
      { title: 'One or more validation errors occurred.', errors: { Email: ['Bad email'] } },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(error?.status).toBe(400);
    expect(error?.fieldErrors).toEqual({ email: ['Bad email'] });
  });

  it('uses the detail text for a 409 conflict', () => {
    let error: ApiError | undefined;
    http.delete('/api/customers/1').subscribe({ error: (e) => (error = e) });

    backend.expectOne('/api/customers/1').flush(
      { title: 'Conflict', detail: 'This customer has orders and cannot be deleted.' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(error?.message).toBe('This customer has orders and cannot be deleted.');
  });
});

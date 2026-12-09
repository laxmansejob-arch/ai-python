import { Component, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AnnouncerService } from '../../core/announcer.service';
import { ApiService } from '../../core/api.service';
import { ApiError, REGIONS, SEGMENTS } from '../../core/models';

type FieldName = 'name' | 'email' | 'region' | 'segment';

const LABELS: Record<FieldName, string> = {
  name: 'Company name',
  email: 'Email',
  region: 'Region',
  segment: 'Segment',
};

/** Add and edit share one form. With an :id in the URL it loads and updates that customer. */
@Component({
  selector: 'app-customer-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customer-form-page.html',
  styleUrl: './customer-form-page.scss',
})
export class CustomerFormPage {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly announcer = inject(AnnouncerService);

  readonly id = input<string>();
  protected readonly isEdit = computed(() => !!this.id());

  protected readonly regions = REGIONS;
  protected readonly segments = SEGMENTS;
  protected readonly labels = LABELS;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    region: ['', Validators.required],
    segment: ['', Validators.required],
  });

  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly serverError = signal<string | null>(null);
  protected readonly errors = signal<{ field: FieldName; message: string }[]>([]);

  private readonly summary = viewChild<ElementRef<HTMLElement>>('errorSummary');

  constructor() {
    effect(() => {
      const id = this.id();
      if (!id) return;
      this.api.getCustomer(Number(id)).subscribe({
        next: (c) => this.form.patchValue({ name: c.name, email: c.email, region: c.region, segment: c.segment }),
        error: (e: ApiError) => this.serverError.set(e.message),
      });
    });
  }

  /** The error text for one field, or null when it is valid or the form has not been submitted yet. */
  protected errorFor(field: FieldName): string | null {
    return this.errors().find((e) => e.field === field)?.message ?? null;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverError.set(null);
    this.errors.set(this.collectErrors());

    if (this.form.invalid) {
      // WCAG 3.3.1 Error Identification: list every problem at the top and move focus there.
      setTimeout(() => this.summary()?.nativeElement.focus());
      return;
    }

    this.saving.set(true);
    const body = this.form.getRawValue();
    const request = this.isEdit()
      ? this.api.updateCustomer(Number(this.id()), body)
      : this.api.createCustomer(body);

    request.subscribe({
      next: (customer) => {
        this.announcer.announce(`${customer.name} was saved.`);
        this.router.navigate(['/customers']);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.serverError.set(e.message);
        // Show field errors from the API (400) next to the matching inputs.
        const fromServer = Object.entries(e.fieldErrors).flatMap(([field, messages]) =>
          field in LABELS ? [{ field: field as FieldName, message: messages[0] }] : [],
        );
        if (fromServer.length) this.errors.set(fromServer);
        setTimeout(() => this.summary()?.nativeElement.focus());
      },
    });
  }

  protected focusField(event: Event, field: FieldName): void {
    event.preventDefault();
    document.getElementById(field === 'segment' ? 'segment-0' : field)?.focus();
  }

  private collectErrors(): { field: FieldName; message: string }[] {
    const list: { field: FieldName; message: string }[] = [];
    for (const field of Object.keys(LABELS) as FieldName[]) {
      const control = this.form.controls[field];
      if (control.valid) continue;
      const label = LABELS[field];
      let message = `Enter the ${label.toLowerCase()}.`;
      if (control.hasError('minlength')) message = `${label} must be at least 2 characters.`;
      else if (control.hasError('maxlength')) message = `${label} is too long.`;
      else if (control.hasError('email')) message = 'Enter an email address like name@example.com.';
      else if (field === 'region' || field === 'segment') message = `Choose a ${label.toLowerCase()}.`;
      list.push({ field, message });
    }
    return list;
  }
}

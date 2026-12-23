import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

@Component({
  standalone: true,
  selector: 'sms-stat-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col sm:flex-row sm:justify-between">
      <h5 class="flex-1 m-0">{{ label() }}</h5>
      <p
        class="w-full m-0 sm:text-right text-sm"
        [class.sm:w-4]="compact()"
        [class.font-medium]="compact()"
        [class.sm:w-28]="!compact()"
      >
        {{ displayValue() }}
      </p>
    </div>
  `,
})
export class StatRowComponent {
  readonly label = input.required<string>();
  readonly value = input<string | number | null | undefined>();
  readonly unit = input<string>('');
  readonly compact = input(false);

  protected readonly displayValue = computed(() => {
    const val = this.value();
    if (val === null || val === undefined || val === '') {
      return '---';
    }
    const suffix = this.unit();
    return suffix ? `${val} ${suffix}` : String(val);
  });
}

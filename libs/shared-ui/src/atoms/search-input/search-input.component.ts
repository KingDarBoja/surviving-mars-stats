import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  selector: 'sms-search-input',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="search-shell">
      <mat-icon class="search-icon" aria-hidden="true">search</mat-icon>
      <input
        type="search"
        class="search-field"
        [placeholder]="placeholder()"
        [attr.aria-label]="ariaLabel()"
        [value]="query()"
        (input)="onInput($event)"
      />
      @if (resultCount() !== null) {
        <span class="search-count sms-telemetry-value">{{ resultCount() }}</span>
      }
      @if (query()) {
        <button
          type="button"
          class="search-clear"
          aria-label="Clear search"
          (click)="queryChange.emit('')"
        >
          <mat-icon>close</mat-icon>
        </button>
      }
    </div>
  `,
  styles: [
    `
      .search-shell {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 10px;
        height: 40px;
        background-color: var(--sms-bg-surface-elevated);
        border: 1px solid var(--sms-border);
        border-radius: 2px;
        transition: border-color 150ms ease;

        &:focus-within {
          border-color: var(--sms-accent-gold);
        }
      }

      .search-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        color: var(--sms-text-secondary);
        flex-shrink: 0;
      }

      .search-field {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--sms-text-primary);
        font-family: var(--sms-font-body);
        font-size: 0.875rem;
      }

      .search-count {
        font-family: var(--sms-font-display);
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--sms-accent-cyan);
        white-space: nowrap;
      }

      .search-clear {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: none;
        background: transparent;
        color: var(--sms-text-secondary);
        cursor: pointer;
        padding: 2px;

        mat-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
        }

        &:hover {
          color: var(--sms-accent-gold);
        }
      }
    `,
  ],
})
export class SearchInputComponent {
  readonly query = input('');
  readonly placeholder = input('Search...');
  readonly ariaLabel = input('Search');
  readonly resultCount = input<number | null>(null);
  readonly queryChange = output<string>();

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.queryChange.emit(target?.value ?? '');
  }
}

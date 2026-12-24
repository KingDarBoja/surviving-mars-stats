import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  standalone: true,
  selector: 'sms-empty-state',
  imports: [MatButtonModule, MatProgressBarModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="sms-hud-panel p-6 text-center flex flex-col items-center justify-center gap-2"
      [class.sms-alert]="error()"
      [attr.role]="error() ? 'alert' : 'status'"
    >
      @if (loading()) {
        <mat-progress-bar mode="indeterminate" class="w-full max-w-sm mb-2" />
      }
      <h3 class="m-0 text-sm sm:text-base font-bold uppercase tracking-widest state-title">
        {{ title() }}
      </h3>
      @if (message()) {
        <p class="m-0 text-xs sm:text-sm max-w-lg state-msg">
          {{ message() }}
        </p>
      }
      @if (showRetry()) {
        <button mat-stroked-button type="button" class="mt-2" (click)="retry.emit()">
          Retry
        </button>
      }
    </div>
  `,
  styles: [
    `
      .state-title {
        color: var(--sms-accent-cyan);
      }

      .sms-alert .state-title {
        color: var(--sms-accent-danger);
      }

      .state-msg {
        color: var(--sms-text-secondary);
      }
    `,
  ],
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly message = input<string | null>(null);
  readonly loading = input(false);
  readonly error = input(false);
  readonly showRetry = input(false);
  readonly retry = output<void>();
}

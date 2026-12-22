import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CompilePhase, LogEntry } from '../../../../core/models/compiler.models';

@Component({
  selector: 'app-status-panel',
  standalone: true,
  templateUrl: './status-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusPanelComponent {
  readonly phase = input.required<CompilePhase>();
  readonly issues = input.required<LogEntry[]>();
  readonly rawLog = input.required<string>();
  readonly statusMessage = input<string>('');
  readonly durationMs = input<number | null>(null);
  readonly collapsed = input<boolean>(false);

  readonly issueSelected = output<LogEntry>();
  readonly toggleCollapse = output<void>();

  protected readonly viewMode = signal<'parsed' | 'raw'>('parsed');

  protected readonly errorCount = computed(
    () => this.issues().filter((issue) => issue.severity === 'error').length
  );

  protected readonly warningCount = computed(
    () => this.issues().filter((issue) => issue.severity === 'warning').length
  );

  protected readonly formattedDuration = computed(() => {
    const ms = this.durationMs();
    if (ms === null || ms < 0) {
      return null;
    }
    return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(2)}s`;
  });

  protected setViewMode(mode: 'parsed' | 'raw'): void {
    this.viewMode.set(mode);
    if (this.collapsed()) {
      this.toggleCollapse.emit();
    }
  }

  protected onIssueClick(issue: LogEntry): void {
    if (issue.line !== undefined) {
      this.issueSelected.emit(issue);
    }
  }
}

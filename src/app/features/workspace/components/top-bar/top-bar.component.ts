import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CompilePhase, CompilerEngineState } from '../../../../core/models/compiler.models';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  templateUrl: './top-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopBarComponent {
  readonly engineState = input.required<CompilerEngineState>();
  readonly compilePhase = input.required<CompilePhase>();
  readonly canDownload = input.required<boolean>();
  readonly hasUnsavedChanges = input<boolean>(false);

  readonly compileClicked = output<void>();
  readonly downloadClicked = output<void>();
  readonly resetClicked = output<void>();

  protected readonly isBusy = computed(
    () =>
      this.compilePhase() === 'compiling' ||
      this.compilePhase() === 'initializing' ||
      this.engineState() === 'loading'
  );

  protected readonly shortcutHint = computed(() => {
    const isMac =
      typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent);
    return isMac ? 'Cmd+S' : 'Ctrl+S';
  });
}

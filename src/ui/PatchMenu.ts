import type { PatchManager } from '../patch/PatchManager'
import { presets } from '../patch/presets'
import { showContextMenu, type MenuEntry } from './ContextMenu'

export class PatchMenu {
  readonly element: HTMLButtonElement
  private readonly manager: PatchManager
  private readonly fileInput: HTMLInputElement

  constructor(manager: PatchManager) {
    this.manager = manager

    this.element = document.createElement('button')
    this.element.type = 'button'
    this.element.className = 'patch-menu'
    this.element.addEventListener('click', () => this.open())

    this.fileInput = document.createElement('input')
    this.fileInput.type = 'file'
    this.fileInput.accept = '.json,application/json'
    this.fileInput.addEventListener('change', () => this.importSelected())

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
        e.preventDefault()
        this.save()
      }
    })

    manager.onChange = () => this.render()
    this.render()
  }

  private render(): void {
    const name = this.manager.currentName ?? 'Untitled'
    this.element.textContent = `${name}${this.manager.isDirty ? ' •' : ''} ▾`
    this.element.title = this.manager.isDirty ? 'Unsaved changes' : 'Saved'
  }

  private open(): void {
    const manager = this.manager
    const names = manager.savedNames
    const entries: MenuEntry[] = [
      { label: 'New empty patch', action: () => this.confirmDiscard() && manager.newEmpty() },
      'separator',
      { heading: 'Built-in patches' },
      ...presets.map((preset) => ({
        label: preset.name,
        title: preset.description,
        action: () => this.confirmDiscard() && manager.loadPreset(preset),
      })),
    ]
    if (names.length) {
      entries.push('separator', { heading: 'My patches' })
      for (const name of names) {
        entries.push({ label: name, action: () => this.confirmDiscard() && manager.open(name) })
      }
    }
    entries.push(
      'separator',
      { label: 'Save (Ctrl+S)', action: () => this.save() },
      { label: 'Save as…', action: () => this.saveAs() },
      {
        label: `Delete “${manager.currentName ?? ''}”`,
        action: () => this.deleteCurrent(),
        disabled: !manager.isSaved,
      },
      'separator',
      { label: 'Export JSON…', action: () => manager.exportJson() },
      { label: 'Import JSON…', action: () => this.fileInput.click() },
    )
    const rect = this.element.getBoundingClientRect()
    showContextMenu(rect.left, rect.bottom + 4, entries)
  }

  private save(): void {
    if (!this.manager.save()) this.saveAs()
  }

  private saveAs(): void {
    const name = prompt('Patch name', this.manager.currentName ?? '')?.trim()
    if (!name) return
    if (name !== this.manager.currentName && this.manager.savedNames.includes(name)) {
      if (!confirm(`A patch named “${name}” already exists. Overwrite it?`)) return
    }
    this.manager.saveAs(name)
  }

  private deleteCurrent(): void {
    const name = this.manager.currentName
    if (name && confirm(`Delete the saved patch “${name}”?`)) this.manager.deleteCurrent()
  }

  private async importSelected(): Promise<void> {
    const file = this.fileInput.files?.[0]
    this.fileInput.value = ''
    if (!file || !this.confirmDiscard()) return
    try {
      await this.manager.importFile(file)
    } catch (error) {
      alert(`Could not import “${file.name}”: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  private confirmDiscard(): boolean {
    if (!this.manager.isDirty) return true
    const name = this.manager.currentName ?? 'Untitled'
    return confirm(`Discard unsaved changes to “${name}”?`)
  }
}

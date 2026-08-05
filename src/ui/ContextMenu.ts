export interface MenuItem {
  label: string
  action: () => void
}

let current: HTMLDivElement | null = null

function close(): void {
  current?.remove()
  current = null
  window.removeEventListener('pointerdown', onOutside, true)
  window.removeEventListener('keydown', onKey, true)
}

function onOutside(e: PointerEvent): void {
  if (current && !current.contains(e.target as Node)) close()
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') close()
}

export function showContextMenu(x: number, y: number, items: MenuItem[]): void {
  close()
  const menu = document.createElement('div')
  menu.className = 'context-menu'
  for (const item of items) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = item.label
    button.addEventListener('click', () => {
      close()
      item.action()
    })
    menu.append(button)
  }
  menu.style.left = `${x}px`
  menu.style.top = `${y}px`
  document.body.append(menu)
  current = menu
  window.addEventListener('pointerdown', onOutside, true)
  window.addEventListener('keydown', onKey, true)
}

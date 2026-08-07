export interface MenuItem {
  label: string
  action: () => void
  disabled?: boolean
  title?: string
}

export interface MenuHeading {
  heading: string
}

export type MenuEntry = MenuItem | MenuHeading | 'separator'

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

export function showContextMenu(x: number, y: number, entries: MenuEntry[]): void {
  close()
  const menu = document.createElement('div')
  menu.className = 'context-menu'
  for (const entry of entries) {
    if (entry === 'separator') {
      menu.append(document.createElement('hr'))
      continue
    }
    if ('heading' in entry) {
      const heading = document.createElement('div')
      heading.className = 'context-menu-heading'
      heading.textContent = entry.heading
      menu.append(heading)
      continue
    }
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = entry.label
    if (entry.title) button.title = entry.title
    button.disabled = entry.disabled === true
    button.addEventListener('click', () => {
      close()
      entry.action()
    })
    menu.append(button)
  }
  menu.style.left = `${x}px`
  menu.style.top = `${y}px`
  document.body.append(menu)
  const rect = menu.getBoundingClientRect()
  if (rect.right > window.innerWidth) menu.style.left = `${Math.max(0, window.innerWidth - rect.width - 4)}px`
  if (rect.bottom > window.innerHeight) menu.style.top = `${Math.max(0, window.innerHeight - rect.height - 4)}px`
  current = menu
  window.addEventListener('pointerdown', onOutside, true)
  window.addEventListener('keydown', onKey, true)
}

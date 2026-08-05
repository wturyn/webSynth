export const CABLE_COLORS = ['#e8433a', '#f2b632', '#4cb85c', '#3d8fe0', '#f07c2c', '#a05ed8', '#e9e6dc', '#e05a9c']

let nextIndex = 0

export function nextCableColor(): string {
  const color = CABLE_COLORS[nextIndex % CABLE_COLORS.length]
  nextIndex++
  return color
}

import type { Patch } from './types'

export const defaultPatch: Patch = {
  version: 1,
  modules: [
    { id: 'midicv1', kind: 'midicv', row: 0, x: 0, params: {} },
    { id: 'vco1', kind: 'vco', row: 0, x: 8, params: {} },
    { id: 'vcf1', kind: 'vcf', row: 0, x: 18, params: { cutoff: 600, resonance: 0.35, cvAmt: 0.45 } },
    { id: 'adsr1', kind: 'adsr', row: 0, x: 28, params: {} },
    { id: 'vca1', kind: 'vca', row: 0, x: 36, params: {} },
    { id: 'output1', kind: 'output', row: 0, x: 42, params: {} },
    { id: 'scope1', kind: 'scope', row: 0, x: 48, params: {} },
  ],
  cables: [
    { id: 'cable1', from: { module: 'midicv1', port: 'pitch' }, to: { module: 'vco1', port: 'voct' }, color: '#3d8fe0' },
    { id: 'cable2', from: { module: 'midicv1', port: 'gate' }, to: { module: 'adsr1', port: 'gate' }, color: '#f2b632' },
    { id: 'cable3', from: { module: 'vco1', port: 'saw' }, to: { module: 'vcf1', port: 'in' }, color: '#e8433a' },
    { id: 'cable4', from: { module: 'vcf1', port: 'lp4' }, to: { module: 'vca1', port: 'in' }, color: '#e8433a' },
    { id: 'cable5', from: { module: 'adsr1', port: 'env' }, to: { module: 'vca1', port: 'cv' }, color: '#4cb85c' },
    { id: 'cable6', from: { module: 'adsr1', port: 'env' }, to: { module: 'vcf1', port: 'cv' }, color: '#4cb85c' },
    { id: 'cable7', from: { module: 'vca1', port: 'out' }, to: { module: 'output1', port: 'left' }, color: '#e9e6dc' },
    { id: 'cable8', from: { module: 'vca1', port: 'out' }, to: { module: 'scope1', port: 'in1' }, color: '#a05ed8' },
    { id: 'cable9', from: { module: 'adsr1', port: 'env' }, to: { module: 'scope1', port: 'in2' }, color: '#a05ed8' },
  ],
}

export const emptyPatch: Patch = { version: 1, modules: [], cables: [] }

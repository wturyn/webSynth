import type { ModuleSpec } from './types'

export const vcoSpec: ModuleSpec = {
  kind: 'vco',
  name: 'VCO',
  hp: 10,
  params: [
    { id: 'octave', label: 'Octave', min: -3, max: 3, default: 0, steps: 7 },
    { id: 'tune', label: 'Tune', min: -12, max: 12, default: 0, unit: 'st' },
    { id: 'fine', label: 'Fine', min: -1, max: 1, default: 0, unit: 'st' },
    { id: 'pw', label: 'PW', min: 0.05, max: 0.95, default: 0.5 },
    { id: 'fmAmt', label: 'FM', min: 0, max: 1, default: 0 },
    { id: 'pwmAmt', label: 'PWM', min: 0, max: 1, default: 0 },
  ],
  inputs: [
    { id: 'voct', label: 'V/Oct' },
    { id: 'fm', label: 'FM' },
    { id: 'pwm', label: 'PWM' },
    { id: 'sync', label: 'Sync' },
  ],
  outputs: [
    { id: 'saw', label: 'Saw' },
    { id: 'square', label: 'Sqr' },
    { id: 'tri', label: 'Tri' },
    { id: 'sine', label: 'Sin' },
  ],
}

export const outputSpec: ModuleSpec = {
  kind: 'output',
  name: 'Output',
  hp: 6,
  params: [{ id: 'level', label: 'Level', min: 0, max: 1, default: 0.6 }],
  inputs: [
    { id: 'left', label: 'L' },
    { id: 'right', label: 'R' },
  ],
  outputs: [],
}

export const midiCvSpec: ModuleSpec = {
  kind: 'midicv',
  name: 'MIDI-CV',
  hp: 8,
  params: [
    {
      id: 'channel',
      label: 'Channel',
      min: 0,
      max: 16,
      default: 0,
      steps: 17,
      labels: ['Omni', ...Array.from({ length: 16 }, (_, i) => `${i + 1}`)],
    },
    { id: 'bend', label: 'Bend', min: 0, max: 24, default: 2, steps: 25, unit: 'st' },
    { id: 'glide', label: 'Glide', min: 0, max: 1, default: 0, unit: 's' },
    { id: 'retrig', label: 'Mode', min: 0, max: 1, default: 1, steps: 2, labels: ['Legato', 'Retrig'] },
  ],
  inputs: [],
  outputs: [
    { id: 'pitch', label: 'V/Oct' },
    { id: 'gate', label: 'Gate' },
    { id: 'velocity', label: 'Vel' },
    { id: 'trigger', label: 'Trig' },
    { id: 'mod', label: 'Mod' },
    { id: 'bend', label: 'Bend' },
    { id: 'aftertouch', label: 'AT' },
  ],
}

export const catalog: Record<string, ModuleSpec> = {
  [midiCvSpec.kind]: midiCvSpec,
  [vcoSpec.kind]: vcoSpec,
  [outputSpec.kind]: outputSpec,
}

export function getSpec(kind: string): ModuleSpec {
  const spec = catalog[kind]
  if (!spec) throw new Error(`Unknown module kind: ${kind}`)
  return spec
}

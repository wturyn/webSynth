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

export const vcfSpec: ModuleSpec = {
  kind: 'vcf',
  name: 'Ladder VCF',
  hp: 10,
  params: [
    { id: 'cutoff', label: 'Cutoff', min: 20, max: 20000, default: 2000, curve: 'exp', unit: 'Hz' },
    { id: 'resonance', label: 'Reso', min: 0, max: 1, default: 0.2 },
    { id: 'drive', label: 'Drive', min: 0, max: 1, default: 0 },
    { id: 'cvAmt', label: 'CV Amt', min: -1, max: 1, default: 0.5 },
  ],
  inputs: [
    { id: 'in', label: 'In' },
    { id: 'cv', label: 'CV' },
    { id: 'voct', label: 'V/Oct' },
  ],
  outputs: [
    { id: 'lp4', label: 'LP24' },
    { id: 'lp2', label: 'LP12' },
    { id: 'bp', label: 'BP' },
    { id: 'hp', label: 'HP' },
  ],
}

export const vcaSpec: ModuleSpec = {
  kind: 'vca',
  name: 'VCA',
  hp: 6,
  params: [
    { id: 'level', label: 'Level', min: 0, max: 1, default: 0 },
    { id: 'response', label: 'Resp', min: 0, max: 1, default: 0, steps: 2, labels: ['Lin', 'Exp'] },
  ],
  inputs: [
    { id: 'in', label: 'In' },
    { id: 'cv', label: 'CV' },
  ],
  outputs: [{ id: 'out', label: 'Out' }],
}

export const adsrSpec: ModuleSpec = {
  kind: 'adsr',
  name: 'ADSR',
  hp: 8,
  params: [
    { id: 'attack', label: 'Attack', min: 0.001, max: 10, default: 0.01, curve: 'exp', unit: 's' },
    { id: 'decay', label: 'Decay', min: 0.001, max: 10, default: 0.3, curve: 'exp', unit: 's' },
    { id: 'sustain', label: 'Sustain', min: 0, max: 1, default: 0.6 },
    { id: 'release', label: 'Release', min: 0.001, max: 10, default: 0.5, curve: 'exp', unit: 's' },
  ],
  inputs: [
    { id: 'gate', label: 'Gate' },
    { id: 'retrig', label: 'Retrig' },
  ],
  outputs: [
    { id: 'env', label: 'Env' },
    { id: 'inv', label: 'Inv' },
  ],
}

export const lfoSpec: ModuleSpec = {
  kind: 'lfo',
  name: 'LFO',
  hp: 6,
  params: [
    { id: 'rate', label: 'Rate', min: 0.01, max: 50, default: 2, curve: 'exp', unit: 'Hz' },
    { id: 'polarity', label: 'Range', min: 0, max: 1, default: 0, steps: 2, labels: ['Bi', 'Uni'] },
  ],
  inputs: [
    { id: 'rate', label: 'Rate' },
    { id: 'reset', label: 'Reset' },
  ],
  outputs: [
    { id: 'sine', label: 'Sin' },
    { id: 'tri', label: 'Tri' },
    { id: 'saw', label: 'Saw' },
    { id: 'square', label: 'Sqr' },
  ],
}

export const mixerSpec: ModuleSpec = {
  kind: 'mixer',
  name: 'Mixer',
  hp: 8,
  params: [
    { id: 'level1', label: 'Ch 1', min: 0, max: 1, default: 0.8 },
    { id: 'level2', label: 'Ch 2', min: 0, max: 1, default: 0.8 },
    { id: 'level3', label: 'Ch 3', min: 0, max: 1, default: 0.8 },
    { id: 'level4', label: 'Ch 4', min: 0, max: 1, default: 0.8 },
    { id: 'master', label: 'Master', min: 0, max: 1, default: 0.8 },
  ],
  inputs: [
    { id: 'in1', label: '1' },
    { id: 'in2', label: '2' },
    { id: 'in3', label: '3' },
    { id: 'in4', label: '4' },
  ],
  outputs: [{ id: 'out', label: 'Out' }],
}

export const SCOPE_POINTS = 256

export const scopeSpec: ModuleSpec = {
  kind: 'scope',
  name: 'Scope',
  hp: 12,
  display: 'scope',
  params: [
    { id: 'time', label: 'Time', min: 10, max: 1000, default: 50, curve: 'exp', unit: 'ms' },
    { id: 'scale', label: 'Scale', min: 1, max: 20, default: 10, curve: 'exp', unit: 'V' },
    { id: 'mode', label: 'Mode', min: 0, max: 1, default: 1, steps: 2, labels: ['Free', 'Trig'] },
  ],
  inputs: [
    { id: 'in1', label: 'In 1' },
    { id: 'in2', label: 'In 2' },
  ],
  outputs: [],
}

export const noiseSpec: ModuleSpec = {
  kind: 'noise',
  name: 'Noise',
  hp: 6,
  params: [],
  inputs: [],
  outputs: [
    { id: 'white', label: 'White' },
    { id: 'pink', label: 'Pink' },
    { id: 'red', label: 'Red' },
  ],
}

export const sampleHoldSpec: ModuleSpec = {
  kind: 'sh',
  name: 'S&H',
  hp: 6,
  params: [{ id: 'slew', label: 'Slew', min: 0, max: 1, default: 0, unit: 's' }],
  inputs: [
    { id: 'in', label: 'In' },
    { id: 'trig', label: 'Trig' },
  ],
  outputs: [{ id: 'out', label: 'Out' }],
}

export const attenuverterSpec: ModuleSpec = {
  kind: 'atten',
  name: 'Atten',
  hp: 6,
  params: [
    { id: 'amount1', label: 'Amt 1', min: -1, max: 1, default: 1 },
    { id: 'offset1', label: 'Off 1', min: -10, max: 10, default: 0, unit: 'V' },
    { id: 'amount2', label: 'Amt 2', min: -1, max: 1, default: 1 },
    { id: 'offset2', label: 'Off 2', min: -10, max: 10, default: 0, unit: 'V' },
  ],
  inputs: [
    { id: 'in1', label: 'In 1' },
    { id: 'in2', label: 'In 2' },
  ],
  outputs: [
    { id: 'out1', label: 'Out 1' },
    { id: 'out2', label: 'Out 2' },
  ],
}

export const multSpec: ModuleSpec = {
  kind: 'mult',
  name: 'Mult',
  hp: 4,
  params: [],
  inputs: [{ id: 'in', label: 'In' }],
  outputs: [
    { id: 'out1', label: '1' },
    { id: 'out2', label: '2' },
    { id: 'out3', label: '3' },
  ],
}

export const catalog: Record<string, ModuleSpec> = {
  [midiCvSpec.kind]: midiCvSpec,
  [vcoSpec.kind]: vcoSpec,
  [vcfSpec.kind]: vcfSpec,
  [vcaSpec.kind]: vcaSpec,
  [adsrSpec.kind]: adsrSpec,
  [lfoSpec.kind]: lfoSpec,
  [mixerSpec.kind]: mixerSpec,
  [noiseSpec.kind]: noiseSpec,
  [sampleHoldSpec.kind]: sampleHoldSpec,
  [attenuverterSpec.kind]: attenuverterSpec,
  [multSpec.kind]: multSpec,
  [scopeSpec.kind]: scopeSpec,
  [outputSpec.kind]: outputSpec,
}

export function getSpec(kind: string): ModuleSpec {
  const spec = catalog[kind]
  if (!spec) throw new Error(`Unknown module kind: ${kind}`)
  return spec
}

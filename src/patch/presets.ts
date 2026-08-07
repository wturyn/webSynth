import { getSpec } from '../modules/catalog'
import { RACK_HP } from '../synth/rackSize'
import { defaultPatch } from './defaultPatch'
import type { CableState, ModuleState, Patch } from './types'

const PITCH = '#3d8fe0'
const GATE = '#f2b632'
const AUDIO = '#e8433a'
const CV = '#4cb85c'
const MOD = '#a05ed8'
const OUT = '#e9e6dc'
const AUX = '#f07c2c'

type ModuleDef = [id: string, kind: string, params?: Record<string, number>]
type CableDef = [from: string, to: string, color: string]

export interface Preset {
  name: string
  description: string
  patch: Patch
}

function build(modules: ModuleDef[], cables: CableDef[]): Patch {
  let row = 0
  let x = 0
  const placed: ModuleState[] = modules.map(([id, kind, params = {}]) => {
    const hp = getSpec(kind).hp
    if (x + hp > RACK_HP) {
      row++
      x = 0
    }
    const module = { id, kind, row, x, params }
    x += hp
    return module
  })
  const wired: CableState[] = cables.map(([from, to, color], index) => {
    const [fromModule, fromPort] = from.split('.')
    const [toModule, toPort] = to.split('.')
    return {
      id: `cable${index + 1}`,
      from: { module: fromModule, port: fromPort },
      to: { module: toModule, port: toPort },
      color,
    }
  })
  return { version: 1, modules: placed, cables: wired }
}

const fatBass = build(
  [
    ['midi', 'midicv', { glide: 0.04, retrig: 0 }],
    ['mult', 'mult'],
    ['osc1', 'vco', { octave: -2 }],
    ['osc2', 'vco', { octave: -1, fine: 0.08 }],
    ['mix', 'mixer', { level1: 0.8, level2: 0.6, master: 0.8 }],
    ['filter', 'vcf', { cutoff: 180, resonance: 0.55, drive: 0.6, cvAmt: 0.5 }],
    ['filterEnv', 'adsr', { attack: 0.002, decay: 0.25, sustain: 0.15, release: 0.2 }],
    ['ampEnv', 'adsr', { attack: 0.002, decay: 0.4, sustain: 0.8, release: 0.15 }],
    ['amp', 'vca'],
    ['out', 'output', { level: 0.7 }],
    ['scope', 'scope', { time: 30 }],
  ],
  [
    ['midi.pitch', 'mult.in', PITCH],
    ['mult.out1', 'osc1.voct', PITCH],
    ['mult.out2', 'osc2.voct', PITCH],
    ['mult.out3', 'filter.voct', PITCH],
    ['midi.gate', 'filterEnv.gate', GATE],
    ['midi.gate', 'ampEnv.gate', GATE],
    ['osc1.saw', 'mix.in1', AUDIO],
    ['osc2.square', 'mix.in2', AUDIO],
    ['mix.out', 'filter.in', AUDIO],
    ['filter.lp4', 'amp.in', AUDIO],
    ['filterEnv.env', 'filter.cv', CV],
    ['ampEnv.env', 'amp.cv', CV],
    ['amp.out', 'out.left', OUT],
    ['amp.out', 'scope.in1', MOD],
    ['filterEnv.env', 'scope.in2', MOD],
  ],
)

const sampleHoldBleeps = build(
  [
    ['clock', 'lfo', { rate: 6 }],
    ['drift', 'lfo', { rate: 0.05 }],
    ['sh', 'sh'],
    ['atten', 'atten', { amount1: 0.2, offset1: 0, amount2: 0.12, offset2: 0 }],
    ['osc', 'vco', { octave: 1 }],
    ['filter', 'vcf', { cutoff: 900, resonance: 0.75, cvAmt: 0.35 }],
    ['env', 'adsr', { attack: 0.001, decay: 0.12, sustain: 0, release: 0.1 }],
    ['amp', 'vca'],
    ['out', 'output', { level: 0.6 }],
    ['scope', 'scope', { time: 500, scale: 10 }],
  ],
  [
    ['drift.sine', 'atten.in2', MOD],
    ['atten.out2', 'clock.rate', MOD],
    ['clock.square', 'sh.trig', GATE],
    ['clock.square', 'env.gate', GATE],
    ['sh.out', 'atten.in1', CV],
    ['atten.out1', 'osc.voct', PITCH],
    ['osc.square', 'filter.in', AUDIO],
    ['filter.lp4', 'amp.in', AUDIO],
    ['env.env', 'amp.cv', CV],
    ['env.env', 'filter.cv', CV],
    ['amp.out', 'out.left', OUT],
    ['sh.out', 'scope.in1', AUX],
    ['env.env', 'scope.in2', MOD],
  ],
)

const windAndWaves = build(
  [
    ['noise', 'noise'],
    ['gusts', 'lfo', { rate: 0.07 }],
    ['waves', 'lfo', { rate: 0.11, polarity: 1 }],
    ['filter', 'vcf', { cutoff: 500, resonance: 0.85, drive: 0.2, cvAmt: 0.35 }],
    ['amp', 'vca', { level: 0.1 }],
    ['out', 'output', { level: 0.8 }],
    ['scope', 'scope', { time: 1000, mode: 0 }],
  ],
  [
    ['noise.pink', 'filter.in', AUDIO],
    ['gusts.sine', 'filter.cv', CV],
    ['filter.bp', 'amp.in', AUDIO],
    ['waves.sine', 'amp.cv', CV],
    ['amp.out', 'out.left', OUT],
    ['gusts.sine', 'scope.in1', MOD],
    ['waves.sine', 'scope.in2', AUX],
  ],
)

const fmBell = build(
  [
    ['midi', 'midicv'],
    ['mult', 'mult'],
    ['modulator', 'vco', { octave: 1, tune: 9.7 }],
    ['modEnv', 'adsr', { attack: 0.001, decay: 0.8, sustain: 0, release: 0.5 }],
    ['modAmp', 'vca'],
    ['carrier', 'vco', { fmAmt: 0.35 }],
    ['ampEnv', 'adsr', { attack: 0.001, decay: 2.5, sustain: 0, release: 2 }],
    ['amp', 'vca'],
    ['out', 'output', { level: 0.7 }],
    ['scope', 'scope', { time: 20 }],
  ],
  [
    ['midi.pitch', 'mult.in', PITCH],
    ['mult.out1', 'modulator.voct', PITCH],
    ['mult.out2', 'carrier.voct', PITCH],
    ['midi.gate', 'modEnv.gate', GATE],
    ['midi.gate', 'ampEnv.gate', GATE],
    ['modulator.sine', 'modAmp.in', AUDIO],
    ['modEnv.env', 'modAmp.cv', CV],
    ['modAmp.out', 'carrier.fm', AUX],
    ['carrier.sine', 'amp.in', AUDIO],
    ['ampEnv.env', 'amp.cv', CV],
    ['amp.out', 'out.left', OUT],
    ['amp.out', 'scope.in1', MOD],
    ['modAmp.out', 'scope.in2', MOD],
  ],
)

const singingFilter = build(
  [
    ['midi', 'midicv', { glide: 0.08, retrig: 0 }],
    ['vibrato', 'lfo', { rate: 5.5 }],
    ['filter', 'vcf', { cutoff: 261.63, resonance: 1, cvAmt: 0.01 }],
    ['env', 'adsr', { attack: 0.05, decay: 0.3, sustain: 0.8, release: 0.6 }],
    ['amp', 'vca'],
    ['out', 'output', { level: 1 }],
    ['scope', 'scope', { time: 20 }],
  ],
  [
    ['midi.pitch', 'filter.voct', PITCH],
    ['midi.gate', 'env.gate', GATE],
    ['vibrato.sine', 'filter.cv', MOD],
    ['filter.bp', 'amp.in', AUDIO],
    ['env.env', 'amp.cv', CV],
    ['amp.out', 'out.left', OUT],
    ['amp.out', 'scope.in1', MOD],
  ],
)

const syncLead = build(
  [
    ['midi', 'midicv', { glide: 0.03 }],
    ['mult', 'mult'],
    ['master', 'vco'],
    ['slave', 'vco', { fmAmt: 0.2 }],
    ['sweep', 'adsr', { attack: 0.001, decay: 0.6, sustain: 0.2, release: 0.3 }],
    ['filter', 'vcf', { cutoff: 3000, resonance: 0.2 }],
    ['ampEnv', 'adsr', { attack: 0.005, decay: 0.3, sustain: 0.7, release: 0.3 }],
    ['amp', 'vca'],
    ['out', 'output', { level: 0.6 }],
    ['scope', 'scope', { time: 20 }],
  ],
  [
    ['midi.pitch', 'mult.in', PITCH],
    ['mult.out1', 'master.voct', PITCH],
    ['mult.out2', 'slave.voct', PITCH],
    ['master.square', 'slave.sync', AUX],
    ['midi.gate', 'sweep.gate', GATE],
    ['midi.gate', 'ampEnv.gate', GATE],
    ['sweep.env', 'slave.fm', CV],
    ['slave.saw', 'filter.in', AUDIO],
    ['filter.lp2', 'amp.in', AUDIO],
    ['ampEnv.env', 'amp.cv', CV],
    ['amp.out', 'out.left', OUT],
    ['amp.out', 'scope.in1', MOD],
    ['sweep.env', 'scope.in2', MOD],
  ],
)

export const presets: Preset[] = [
  { name: 'Classic Subtractive', description: 'VCO → ladder filter → VCA with one envelope', patch: defaultPatch },
  { name: 'Fat Bass', description: 'Two detuned VCOs, driven resonant ladder, snappy filter envelope', patch: fatBass },
  { name: 'S&H Bleeps', description: 'Self-playing random melodies from sample & hold (no keyboard needed)', patch: sampleHoldBleeps },
  { name: 'Wind & Waves', description: 'Self-playing filtered noise with slow LFO gusts and swells', patch: windAndWaves },
  { name: 'FM Bell', description: 'Inharmonic audio-rate FM with a decaying modulation index', patch: fmBell },
  { name: 'Singing Filter', description: 'Self-oscillating ladder filter played as a sine lead with vibrato', patch: singingFilter },
  { name: 'Sync Lead', description: 'Hard-synced VCO with an envelope sweeping the slave pitch', patch: syncLead },
]

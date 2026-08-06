import './styles.css'
import { AudioEngine } from './engine/AudioEngine'
import { ComputerKeyboard } from './midi/ComputerKeyboard'
import { ALL_INPUTS, MidiInput } from './midi/MidiInput'
import { catalog, getSpec } from './modules/catalog'
import { Synth } from './synth/Synth'
import { RackView } from './ui/RackView'

const engine = new AudioEngine()
const synth = new Synth(engine)

const midiCv = synth.addModule('midicv', { row: 0, x: 0 })
const vco = synth.addModule('vco', { row: 0, x: 8 })
const vcf = synth.addModule('vcf', { row: 0, x: 18 }, { cutoff: 600, resonance: 0.35, cvAmt: 0.45 })
const adsr = synth.addModule('adsr', { row: 0, x: 28 })
const vca = synth.addModule('vca', { row: 0, x: 36 })
const out = synth.addModule('output', { row: 0, x: 42 })
synth.connect({ module: midiCv.id, port: 'pitch' }, { module: vco.id, port: 'voct' }, { color: '#3d8fe0' })
synth.connect({ module: midiCv.id, port: 'gate' }, { module: adsr.id, port: 'gate' }, { color: '#f2b632' })
synth.connect({ module: vco.id, port: 'saw' }, { module: vcf.id, port: 'in' }, { color: '#e8433a' })
synth.connect({ module: vcf.id, port: 'lp4' }, { module: vca.id, port: 'in' }, { color: '#e8433a' })
synth.connect({ module: adsr.id, port: 'env' }, { module: vca.id, port: 'cv' }, { color: '#4cb85c' })
synth.connect({ module: adsr.id, port: 'env' }, { module: vcf.id, port: 'cv' }, { color: '#4cb85c' })
synth.connect({ module: vca.id, port: 'out' }, { module: out.id, port: 'left' }, { color: '#e9e6dc' })

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <header class="topbar">
    <span class="logo">webSynth</span>
    <button class="power" type="button">Power</button>
    <select class="add-module">
      <option value="">Add module…</option>
      ${Object.values(catalog)
        .map((spec) => `<option value="${spec.kind}">${spec.name} (${spec.hp} HP)</option>`)
        .join('')}
    </select>
    <select class="midi-input" disabled>
      <option>MIDI unavailable</option>
    </select>
    <span class="keyboard-hint">Keys A–; play · Z/X octave · <b class="keyboard-octave">C4</b></span>
  </header>
  <main class="rack-scroll"></main>
`

const rackView = new RackView(synth)
app.querySelector('.rack-scroll')!.append(rackView.element)
rackView.refreshCables()
document.fonts.ready.then(() => rackView.refreshCables())

const power = app.querySelector<HTMLButtonElement>('.power')!
power.addEventListener('click', async () => {
  if (engine.running) await engine.stop()
  else await engine.start()
  power.classList.toggle('on', engine.running)
})

const addModule = app.querySelector<HTMLSelectElement>('.add-module')!
addModule.addEventListener('change', () => {
  const kind = addModule.value
  addModule.value = ''
  addModule.blur()
  if (!kind) return
  const slot = synth.findFreeSlot(getSpec(kind).hp)
  if (slot) synth.addModule(kind, slot)
  else alert('The rack is full')
})

const sendMidi = (data: number[]) => engine.midi(data)

const keyboard = new ComputerKeyboard(sendMidi)
const octaveLabel = app.querySelector<HTMLElement>('.keyboard-octave')!
keyboard.onOctaveChanged = () => {
  octaveLabel.textContent = keyboard.baseNoteName
}

const midi = new MidiInput(sendMidi)
const midiSelect = app.querySelector<HTMLSelectElement>('.midi-input')!

function renderMidiDevices(): void {
  const current = midiSelect.value
  const devices = midi.devices
  midiSelect.replaceChildren(
    new Option(`All MIDI inputs (${devices.length})`, ALL_INPUTS),
    ...devices.map((device) => new Option(device.name, device.id)),
  )
  midiSelect.value = devices.some((d) => d.id === current) ? current : ALL_INPUTS
  midi.select(midiSelect.value)
}

midiSelect.addEventListener('change', () => {
  midi.select(midiSelect.value)
  midiSelect.blur()
})

midi.init().then((ok) => {
  if (!ok) return
  midiSelect.disabled = false
  midi.onDevicesChanged = renderMidiDevices
  renderMidiDevices()
})

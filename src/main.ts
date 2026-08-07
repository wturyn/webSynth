import './styles.css'
import { AudioEngine } from './engine/AudioEngine'
import { ComputerKeyboard } from './midi/ComputerKeyboard'
import { ALL_INPUTS, MidiInput } from './midi/MidiInput'
import { catalog, getSpec } from './modules/catalog'
import { PatchManager } from './patch/PatchManager'
import { Synth } from './synth/Synth'
import { PatchMenu } from './ui/PatchMenu'
import { RackView } from './ui/RackView'

const engine = new AudioEngine()
const synth = new Synth(engine)
const patches = new PatchManager(synth)
patches.restore()

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <header class="topbar">
    <span class="logo">webSynth</span>
    <button class="power" type="button">Power</button>
    <span class="patch-menu-slot"></span>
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

app.querySelector('.patch-menu-slot')!.replaceWith(new PatchMenu(patches).element)

const rackView = new RackView(synth)
app.querySelector('.rack-scroll')!.append(rackView.element)
rackView.refreshCables()
engine.onDisplay = (module, data) => rackView.updateDisplay(module, data)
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

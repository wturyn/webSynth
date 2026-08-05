import './styles.css'
import { AudioEngine } from './engine/AudioEngine'
import { catalog, getSpec } from './modules/catalog'
import { Synth } from './synth/Synth'
import { RackView } from './ui/RackView'

const engine = new AudioEngine()
const synth = new Synth(engine)

const vco = synth.addModule('vco', { row: 0, x: 0 })
const out = synth.addModule('output', { row: 0, x: 12 })
synth.connect({ module: vco.id, port: 'saw' }, { module: out.id, port: 'left' })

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
  if (!kind) return
  const slot = synth.findFreeSlot(getSpec(kind).hp)
  if (slot) synth.addModule(kind, slot)
  else alert('The rack is full')
})

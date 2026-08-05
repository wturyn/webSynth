import './styles.css'
import { AudioEngine } from './engine/AudioEngine'

const engine = new AudioEngine()

engine.addModule('vco1', 'vco')
engine.addModule('out1', 'output')
engine.connect('c1', { module: 'vco1', port: 'saw' }, { module: 'out1', port: 'left' })

const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
  <header class="topbar">
    <span class="logo">webSynth</span>
    <button class="power" type="button">Power</button>
  </header>
`

const power = app.querySelector<HTMLButtonElement>('.power')!
power.addEventListener('click', async () => {
  if (engine.running) await engine.stop()
  else await engine.start()
  power.classList.toggle('on', engine.running)
})

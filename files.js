// Only native file IDs and per-event data cross the WebKit bridge.
(() => {
  const bridge = window.webkit?.messageHandlers?.atlas
  const dialog = document.createElement('dialog')
  dialog.id = 'rootReader'
  dialog.innerHTML = `
    <style>
    #rootReader{background:#101e2e;color:#dfebff;border:1px solid #40546a;border-radius:16px;padding:22px;width:min(590px,90vw);font:14px/1.65 system-ui;color-scheme:dark}
    #rootReader::backdrop{background:#020712b0}
    #rootReader p{overflow-wrap:anywhere;color:#a9c2db;margin:10px 0}
    #rootReader button,#rootReader input,#rootReader select{font:inherit;color:inherit;border:1px solid #40546a;border-radius:7px;background:#1c3148;padding:5px 10px;margin:3px 0}
    #rootReader input{width:120px}
    #rootReader select{width:100%}
    #rootReader button,#rootReader summary{cursor:pointer}
    #rootReader button:hover{background:#285477}
    #rootReader button:disabled{opacity:.45}
    #rootReader pre{max-height:170px;overflow:auto;font-size:12px}
    #rootReader [role=status]{color:#ffc782;white-space:pre-wrap}
    #rootReader [data-close]{float:right}
    </style>
    <button data-close data-i18n="close"></button>
    <strong style="font-size:18px" data-i18n="root.title"></strong>
    <p data-i18n="root.trust"></p>
    <div data-native>
      <button data-python data-i18n="root.python"></button>
      <button data-choose data-i18n="root.choose"></button>
      <p data-env></p>
      <div data-data hidden>
        <select data-i18n-attr="aria-label:root.file"></select>
        <p data-info></p>
        <button data-prev data-i18n="root.prev"></button>
        <label>Entry <input data-entry type="number" min="1" value="1"></label>
        <button data-load data-i18n="root.show"></button>
        <button data-next data-i18n="root.next"></button>
        <p data-i18n="root.entry"></p>
        <label>Run <input data-run inputmode="numeric"></label>
        <label>Event <input data-event inputmode="numeric"></label>
        <button data-find data-i18n="root.find"></button>
        <details><summary data-i18n="root.branches"></summary><pre></pre></details>
      </div>
    </div>
    <p role="status"></p>`
  const get = selector => dialog.querySelector(selector)
  const select = get('select'), entry = get('[data-entry]'), status = get('[role=status]')
  const send = (action, params = {}) => bridge.postMessage({ action, ...params })
  let current = null, python = '', message = []
  // Keep the message itself, so it can be shown again in the other language.
  const tell = (...list) => { message = list; status.textContent = list.map(say).join('\n') }
  const reset = () => {
    current = null
    entry.value = '1'
    get('[data-info]').textContent = ''
    get('pre').textContent = ''
    tell()
    get('[data-prev]').disabled = get('[data-next]').disabled = true
  }
  function bind(name, fn) {
    get('[data-' + name + ']').onclick = async () => {
      const controls = get('[data-native]')
      controls.inert = true
      tell(both('root.busy'))
      const busy = message
      try {
        await fn()
        if (message === busy) tell()
      } catch (error) {
        tell(error.text || error.message || String(error))
      } finally {
        controls.inert = false
      }
    }
  }
  const both = key => { const [ja, en] = I18N.entries.get(key); return {ja, en} }
  const fail = text => Object.assign(Error(say(text)), {text})
  async function load(index, query) {
    if (!Number.isSafeInteger(index) || index < 0 || (current && index >= current.entries))
      throw fail(both('root.range'))
    const result = await send('read', { file: select.selectedIndex, index, query: query || [] })
    if (result.error) throw fail(result.error)
    current = result
    entry.value = result.index + 1
    get('[data-prev]').disabled = result.index === 0
    get('[data-next]').disabled = result.index >= result.entries - 1
    get('[data-info]').textContent = result.format + '　' + result.entries + ' entries'
    get('pre').textContent = result.branches.join('\n')
    tell(...result.warnings || [])
    showExternal(result.event)
    dialog.close()
  }
  bind('choose', async () => {
    const files = await send('choose')
    if (!files.length) return
    reset()
    select.replaceChildren(...files.map(name => new Option(name)))
    get('[data-data]').hidden = false
    await load(0)
  })
  bind('prev', () => load(current.index - 1))
  bind('next', () => load(current.index + 1))
  bind('load', () => load(entry.valueAsNumber - 1))
  bind('find', () => {
    const query = [get('[data-run]').value.trim(), get('[data-event]').value.trim()]
    if (query.some(x => !/^\d+$/.test(x) || BigInt(x) >= 2n**64n))
      throw fail(both('root.integers'))
    return load(0, query)
  })
  function environment(path) {
    python = path
    get('[data-env]').textContent = path || tr('root.need')
    get('[data-choose]').disabled = !path
  }
  bind('python', async () => {
    const path = await send('python')
    if (path) environment(path)
  })
  select.onchange = reset
  get('[data-close]').onclick = () => dialog.close()
  dialog.oncancel = event => { if (get('[data-native]').inert) event.preventDefault() }
  window.openFiles = async () => {
    if (!dialog.isConnected) document.body.append(dialog)
    I18N.apply(dialog)
    dialog.showModal()
    if (!bridge) {
      get('[data-native]').hidden = true
      tell(both('root.browser'))
      return
    }
    try { environment(await send('status')) }
    catch (error) { tell(error.message) }
  }
  I18N.onChange(() => { environment(python); tell(...message) })
})()

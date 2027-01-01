window.BASMA_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbykFGPnJFyf12yppMuUsFPpkwUyte_nHiMRtFWWtDeYaTFcIudzAeDGzh7y9PCMVXn5/exec'

// Start the public availability request before loading the animation libraries.
window.clinicInit = (async () => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 14000)
  try {
    const res = await fetch(window.BASMA_APPS_SCRIPT_URL + '?route=init', {
      signal: controller.signal, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer'
    })
    return res.ok ? await res.json() : null
  } catch { return null }
  finally { clearTimeout(timer) }
})()

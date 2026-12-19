const files=["index.html","brand.js","mark.svg","manifest.webmanifest","notices.txt","icon-192.png","icon-512.png","site/index.html","assets/Landing-CT_JMcMm.js","assets/Landing-jnKcIP79.css","assets/Studio-D_Wo5Val.css","assets/Studio-ecQ1JrNC.js","assets/alphabet-BHt2SXaE.js","assets/bridge-CCGEZfFQ.js","assets/demoTransfer-CCmFhv2o.css","assets/demoTransfer-D0LEbQiz.js","assets/drawing-ByD4oL2N.js","assets/drawingWorker-BsL1HpQD.js","assets/f4y-abram-D2pN4KDi.js","assets/f4y-anselmo-DvaEAODv.js","assets/f4y-benvolio-Cnbf1o0n.js","assets/f4y-capuletty-Mb_UpaH7.js","assets/f4y-djiovanni-B8eTuB4E.js","assets/f4y-eskal-C2-S0zvL.js","assets/f4y-gregory-DHPmNov7.js","assets/f4y-lexa-DsfLwyuY.js","assets/f4y-lorenco-CPz70uDX.js","assets/f4y-merkucio-B101jlJw.js","assets/f4y-montekky-DgGRL_Cg.js","assets/f4y-pag-CuRakogh.js","assets/f4y-paris-1eq2ozO1.js","assets/f4y-salavat-CESMk-6W.js","assets/f4y-samson-Bl2a2tQZ.js","assets/f4y-stefano-D8Rw5s8E.js","assets/f4y-tibalt-DsD3klvb.js","assets/flat-SnJDer0b.js","assets/fontTrace-Du-H7ppd.js","assets/handwriting-BiGt1ggi.js","assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","assets/inter-cyrillic-wght-normal-2agz58b6.woff2","assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","assets/inter-greek-wght-normal-Cya7PFu9.woff2","assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","assets/inter-latin-wght-normal-B-_oQOMI.woff2","assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","assets/main-B5EhQ1Yv.js","assets/main-yQtSYwfM.css","assets/manrope-cyrillic-wght-normal-DfGDO6bq.woff2","assets/manrope-greek-wght-normal-DYTlBpHj.woff2","assets/manrope-latin-ext-wght-normal-C-cYlMBm.woff2","assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","assets/manrope-vietnamese-wght-normal-CYN2vEce.woff2","assets/markup-Dfel4KfY.js","assets/office-CPxLT47T.js","assets/opentype-BxAwJhZZ.js","assets/pack-D8dkbJAi.js","assets/pdf-C29Kh7HW.js","assets/pdf.worker.min-BPK52Uye.js","assets/pdf.worker.min-CIqJB0yW.mjs","assets/penFiles-BylFqaU3.js","assets/richText-Bx-S-1Oy.js","assets/rolldown-runtime-DUjHZjTj.js","assets/ruling-CHapzO4e.js","assets/src-DWDuPnTx.js","assets/validation-B-hF_v6V.js","ocr/rus.traineddata.gz","ocr/tesseract-core-lstm.wasm.js","ocr/worker.min.js"]
const release="ed32aeccda289601"
function checkAvailability(key, files) {
  self.addEventListener('message', (event) => {
    const port = event.ports?.[0]
    if (!['noter-offline', 'noter-repair'].includes(event.data) || !port) return
    event.waitUntil(
      (async () => {
        try {
          const cache = await caches.open(key)
          const found = new Set((await cache.keys()).map((req) => req.url))
          const missing = files
            .map((path) => new URL(path, self.registration.scope).href)
            .filter((url) => !found.has(url))
          if (missing.length && event.data === 'noter-repair') {
            for (let i = 0; i < missing.length; i += 6)
              await cache.addAll(
                missing
                  .slice(i, i + 6)
                  .map((url) => new Request(url, { cache: 'reload', credentials: 'omit' })),
              )
            port.postMessage(true)
          } else port.postMessage(!missing.length)
        } catch {
          port.postMessage(false)
        }
      })(),
    )
  })
}

  const root = self.registration.scope
  const prefix = 'noter-static-' + new URL(root).pathname + '@'
  const key = prefix + release
  checkAvailability(key, files)
  const asset = new Set(files.map((path) => new URL(path, root).href))
  self.addEventListener('install', (event) =>
    event.waitUntil(
      (async () => {
        const cache = await caches.open(key)
        try {
          for (let i = 0; i < files.length; i += 9) {
            const part = files
              .slice(i, i + 9)
              .map((path) => new Request(new URL(path, root), { cache: 'reload', credentials: 'omit' }))
            await cache.addAll(part)
          }
        } catch (error) {
          await caches.delete(key)
          throw error
        }
      })(),
    ),
  )
  self.addEventListener('activate', (event) =>
    event.waitUntil(
      (async () => {
        for (const id of await caches.keys()) if (id.startsWith(prefix) && id !== key) await caches.delete(id)
        await self.clients.claim()
      })(),
    ),
  )
  self.addEventListener('fetch', (event) => {
    const req = event.request,
      u = new URL(req.url)
    if (req.method !== 'GET' || !req.url.startsWith(root) || u.origin !== location.origin) return
    const name = u.pathname.slice(new URL(root).pathname.length)
    const page =
      name === '' || name === 'index.html'
        ? 'index.html'
        : name === 'site/' || name === 'site/index.html'
          ? 'site/index.html'
          : null
    if (req.mode === 'navigate' && page && files.includes(page)) {
      event.respondWith(
        (async () => {
          try {
            const r = await fetch(req)
            if (r.ok || r.status < 500) return r
          } catch {}
          return (await caches.open(key)).match(new URL(page, root))
        })(),
      )
    } else if (asset.has(req.url)) {
      event.respondWith(
        (async () => {
          const cached = await (await caches.open(key)).match(req)
          return cached || fetch(req)
        })(),
      )
    }
  })

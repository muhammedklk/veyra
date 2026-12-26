import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { createServer } from 'vite'

test('each Veyra content image has one placement across all pages', async t => {
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    esbuild: { jsx: 'automatic' },
    ssr: { noExternal: ['world-atlas'], resolve: { externalConditions: ['node', 'module-sync'] } },
  })
  t.after(() => vite.close())
  const { App, titles } = await vite.ssrLoadModule('/src/App.jsx')
  const files = new Map()
  const contents = new Map()
  const errors = []

  for (const path of [...Object.keys(titles), '/404']) {
    const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)))
    // Inactive slides, mobile sources, posters and accordion photos all live in the markup.
    for (const [, src] of html.matchAll(/<(?:img|source)\b[^>]*?\s(?:src|srcset)="([^"]+)"/gi)) {
      assert.match(src, /^\/images\/[\w.-]+$/, `Unexpected image on ${path}`)
      if (files.has(src)) {
        errors.push(`${src} appears on ${files.get(src)} and ${path}`)
        continue
      }
      files.set(src, path)
      const bytes = await readFile(new URL('../public' + src, import.meta.url))
      const hash = createHash('sha256').update(bytes).digest('hex')
      if (contents.has(hash)) errors.push(`${src} duplicates ${contents.get(hash)}`)
      contents.set(hash, src)
    }
  }

  assert.deepEqual(errors, [])
  const library = await readdir(new URL('../public/images/', import.meta.url))
  assert.deepEqual([...files.keys()].sort(), library.map(name => '/images/' + name).sort())
  t.diagnostic(`${files.size} unique images across ${Object.keys(titles).length} routes and the error page`)
})

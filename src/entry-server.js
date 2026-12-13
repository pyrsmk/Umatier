import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { ApiError, createApi } from './api.js'
import { createUmatier } from './app.js'
import { setCatalog } from './catalog.js'
import { HOME, structuredData } from './page.js'
import { communityCard, rankingCard } from './share.js'
import { drawCard } from './share-image.js'
import { createSession } from './session.js'

const SESSION_COOKIE = /(?:^|;\s*)(?:__Secure-)?better-auth\.session_token=/

let catalogVersion = null

function load(catalog) {
  if (catalog.version === catalogVersion) return
  setCatalog(catalog.data)
  catalogVersion = catalog.version
}

export async function render(url, { base, origin, headers, catalog }) {
  load(catalog)
  const cookies = []
  const responses = {}
  let recording = false

  const transport = async (path, options = {}) => {
    const res = await fetch(`${base}${path}`, { ...options, headers: { ...options.headers, ...headers } })
    cookies.push(...res.headers.getSetCookie())
    return res
  }

  const { app, router, session, api } = createUmatier({
    history: createMemoryHistory(),
    transport,
    record: (path, outcome) => recording && (responses[path] = outcome),
  })

  if (SESSION_COOKIE.test(headers.cookie ?? '')) await session.refresh()
  if (session.signedIn.value) {
    session.state.profile = await api.me().then(
      ({ profile }) => profile,
      (err) => {
        if (err.code === 'profile_not_found') return null
        throw err
      },
    )
  }

  await router.push(url)
  await router.isReady()
  const route = router.currentRoute.value
  const missing = Boolean(route.redirectedFrom?.matched.some((record) => record.meta.missing))
  if (!missing && route.fullPath !== router.resolve(url).fullPath) return { status: 302, location: route.fullPath, cookies }

  recording = true
  const context = {}
  const html = await renderToString(app, context)
  if (context.redirect) return { status: 301, location: `${context.redirect}${url.slice(url.split('?')[0].length)}`, cookies }

  const head = context.head ? context.head() : HOME
  const found = !missing && Boolean(head)
  return {
    status: found ? 200 : 404,
    head: found ? { ...head, data: structuredData(head, origin) } : { title: HOME.title },
    html,
    sheets: context.teleports?.['#sheets'] ?? '',
    state: { catalog: catalog.version, session: session.snapshot(), responses },
    cookies,
  }
}

const IMAGE = /^\/og\/l\/([^/]+?)(?:\/u\/([^/]+?))?\.png$/

export async function image(pathname, { base, folders, catalog }) {
  load(catalog)
  const [, listRef, user] = pathname.match(IMAGE) ?? []
  if (!listRef) return null
  const transport = (path, options) => fetch(`${base}${path}`, options)
  const api = createApi({ transport, session: createSession(transport) })
  const data = await api.list(decodeURIComponent(listRef), user && decodeURIComponent(user)).catch((err) => {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  })
  if (!data) return null
  if (!user) return drawCard(communityCard(data.list, data.scores), folders)
  if (!data.trainer?.tiers) return null
  return drawCard(rankingCard(data.list, data.trainer.tiers, data.trainer.profile), folders)
}

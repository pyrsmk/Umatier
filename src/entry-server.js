import { createMemoryHistory } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { createUmatier } from './app.js'
import { HOME } from './page.js'

const SESSION_COOKIE = /(?:^|;\s*)(?:__Secure-)?better-auth\.session_token=/

export async function render(url, { base, headers }) {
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
    head: found ? head : { title: HOME.title },
    html,
    sheets: context.teleports?.['#sheets'] ?? '',
    state: { session: session.snapshot(), responses },
    cookies,
  }
}

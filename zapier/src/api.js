export const APP = 'https://app.podgagement.com'
export const API = `${APP}/api/v3`

/** Zapier sends optional fields left blank as '', null, or nothing at all. */
export const isBlank = value => value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)

/** Calls the API and returns its `data`. Blank query values are left out. */
export async function call(z, path, { query = {}, ...options } = {}) {
  const params = Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => !isBlank(value))
      .map(([key, value]) => [key, String(value)]), // Lists become "1,2", as the API expects.
  )
  const response = await z.request({ url: `${API}${path}`, params, ...options })
  return response.data.data
}

export const podcastPath = bundle => `/podcasts/${encodeURIComponent(bundle.inputData.podcast)}`

/** The podcast's name and id, which every result carries so later steps can use them. */
export async function podcastOf(z, bundle) {
  const { podcasts } = await call(z, '/podcasts')
  const podcast = podcasts.find(({ id }) => id === bundle.inputData.podcast)
  return { podcast_title: podcast?.title ?? null, podcast_id: bundle.inputData.podcast }
}

export function authorize(request, z, bundle) {
  if (request.url.startsWith(API) && bundle.authData.access_token) {
    request.headers.Authorization = `Bearer ${bundle.authData.access_token}`
  }
  return request
}

/** Turns API errors into messages that tell the person what to do. Zapier handles 429 itself, with Retry-After. */
export function explainErrors(response, z) {
  if (response.status < 400 || !response.request.url.startsWith(API)) return response

  const { code, message } = response.data?.error ?? {}
  if (response.status === 401) throw new z.errors.RefreshAuthError()
  if (code === 'insufficient_scope') {
    throw new z.errors.Error(
      'This Podgagement connection can only read. To let Zapier make changes, reconnect Podgagement and allow changes.',
      code,
      403,
    )
  }
  throw new z.errors.Error(message ?? 'Podgagement had a problem. Please try again in a few minutes.', code ?? 'server_error', response.status)
}

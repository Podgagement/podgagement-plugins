import assert from 'node:assert/strict'
import { afterEach, describe, test } from 'node:test'
import nock from 'nock'
import zapier from 'zapier-platform-core'
import App from '../index.js'

process.env.CLIENT_ID = 'client'
process.env.CLIENT_SECRET = 'secret'
nock.disableNetConnect()

const run = zapier.createAppTester(App)
const HOST = 'https://app.podgagement.com'
const P = 'p1'
const api = () => nock(`${HOST}/api/v3`, { reqheaders: { authorization: 'Bearer token' } })
const ok = data => [200, { data }]
const bundle = inputData => ({ authData: { access_token: 'token', refresh_token: 'refresh' }, inputData: { podcast: P, ...inputData } })
const podcasts = { podcasts: [{ id: P, title: 'My Show', accountId: 'a', role: 'owner' }, { id: 'p2', title: 'A Show', accountId: 'a', role: 'crew' }] }
const withPodcasts = () => api().get('/podcasts').reply(...ok(podcasts))
const page = { total: 1, limit: 100, nextCursor: null }

// Only the fields the API always sends, to prove that missing ones don't break a Zap.
const review = { id: 'r1', rating: null, tags: ['star'], shareUrl: 'https://example.com/r1' }
const message = { id: 'm1', type: 'voice', tags: [], shareUrl: 'https://example.com/m1' }
const inquiry = { id: 'i1', name: 'Alex Van Dyke', email: 'a@example.com', message: 'Hi', interests: ['Mid-roll'], status: 'new', createdAt: '2026-12-01T00:00:00.000Z' }
const chart = { platform: 'spotify', countryCode: 'us', countryName: 'United States', genreId: '1', genreName: 'Top', type: 'top', typeName: 'Top', rank: null, lastRank: 9, lastRankDate: '2026-12-01T00:00:00.000Z', previousRank: null, change: null, highestRank: 9, highestRankDate: '2026-12-01T00:00:00.000Z', firstRankDate: null }

afterEach(() => {
  const waiting = nock.pendingMocks()
  nock.cleanAll()
  assert.deepEqual(waiting, [], 'every expected request was made')
})

/** Zapier's checks T004 and T006: live results have every key the sample has. */
const matchesSample = (result, { operation }) => {
  assert.deepEqual(Object.keys(result), Object.keys(operation.sample))
  assert.deepEqual(operation.outputFields.map(field => field.key), Object.keys(operation.sample))
}

describe('connecting', () => {
  test('sends people to the approval page with PKCE', async () => {
    const url = new URL(
      await run(App.authentication.oauth2Config.authorizeUrl, {
        inputData: { state: 's', redirect_uri: 'https://zapier.com/r' },
      }),
    )
    assert.equal(url.origin + url.pathname, `${HOST}/oauth/authorize`)
    assert.equal(url.searchParams.get('client_id'), 'client')
    assert.equal(url.searchParams.has('resource'), false)
    assert.equal(App.authentication.oauth2Config.enablePkce, true)
  })

  test('trades the code for tokens', async () => {
    nock(HOST)
      .post('/api/oauth/token', { client_id: 'client', client_secret: 'secret', grant_type: 'authorization_code', code: 'c', redirect_uri: 'https://zapier.com/r', code_verifier: 'v' })
      .matchHeader('content-type', /form-urlencoded/)
      .reply(200, { access_token: 'a', refresh_token: 'r', expires_in: 3600 })
    const tokens = await run(App.authentication.oauth2Config.getAccessToken, {
      inputData: { code: 'c', redirect_uri: 'https://zapier.com/r', code_verifier: 'v' },
    })
    assert.deepEqual(tokens, { access_token: 'a', refresh_token: 'r' })
  })

  test('refreshes, and asks to reconnect when the connection has ended', async () => {
    const { refreshAccessToken } = App.authentication.oauth2Config
    nock(HOST).post('/api/oauth/token', /grant_type=refresh_token/).reply(200, { access_token: 'b', refresh_token: 'refresh' })
    assert.equal((await run(refreshAccessToken, bundle())).access_token, 'b')
    nock(HOST).post('/api/oauth/token').reply(400, { error: 'invalid_grant' })
    await assert.rejects(run(refreshAccessToken, bundle()), { name: 'ExpiredAuthError' })
  })

  test('labels the connection with a name and email', async () => {
    api().get('/me').reply(...ok({ user: { email: 'x@example.com', firstName: 'Jamie', lastName: null } }))
    assert.deepEqual(await run(App.authentication.test, bundle()), { email: 'x@example.com', name: 'Jamie' })
  })
})

describe('triggers', () => {
  test('new review passes the filters and returns every key', async () => {
    withPodcasts()
    api().get(`/podcasts/${P}/reviews`).query({ rating: '4,5', writtenOnly: 'true', countryCode: 'gb', limit: 100 }).reply(...ok({ reviews: [review], page }))
    const [result] = await run(App.triggers.new_review.operation.perform, bundle({ rating: [4, 5], written_only: 'true', country: 'gb', platform: '' }))
    matchesSample(result, App.triggers.new_review)
    assert.equal(result.podcast_title, 'My Show')
    assert.equal(result.tags, 'star')
  })

  test('new message waits for a transcript', async () => {
    withPodcasts()
    api().get(`/podcasts/${P}/messages`).query({ limit: 100 }).reply(
      ...ok({ messages: [{ ...message, id: 'm2', transcriptionStatus: 'pending' }, { ...message, content: '', transcript: 'Hello', transcriptionStatus: 'completed' }], page }),
    )
    const results = await run(App.triggers.new_message.operation.perform, bundle({ type: '' }))
    assert.deepEqual(results.map(({ id, text, can_share }) => ({ id, text, can_share })), [{ id: 'm1', text: 'Hello', can_share: false }])
    matchesSample(results[0], App.triggers.new_message)
  })

  test('new sponsor inquiry splits the name', async () => {
    withPodcasts()
    api().get(`/podcasts/${P}/sponsor-inquiries`).query({ status: 'all', limit: 100 }).reply(...ok({ inquiries: [inquiry], newCount: 1, page }))
    const [result] = await run(App.triggers.new_sponsor_inquiry.operation.perform, bundle())
    matchesSample(result, App.triggers.new_sponsor_inquiry)
    assert.deepEqual([result.first_name, result.last_name], ['Alex', 'Van Dyke'])
  })

  test('new episode', async () => {
    withPodcasts()
    api().get(`/podcasts/${P}/episodes`).query({ limit: 100 }).reply(...ok({ episodes: [{ id: 'e1', title: 'One' }], page }))
    const [result] = await run(App.triggers.new_episode.operation.perform, bundle())
    matchesSample(result, App.triggers.new_episode)
  })

  test('new highest chart rank is newest first, within the limit, and repeats only for a better rank', async () => {
    withPodcasts()
    const newer = { ...chart, countryCode: 'ca', highestRank: 5, highestRankDate: '2026-12-03T00:00:00.000Z' }
    const worse = { ...chart, countryCode: 'fr', highestRank: 60 }
    const charts = offset => api().get(`/podcasts/${P}/rankings/charts`).query({ currentOnly: 'false', limit: 500, offset })
    charts(0).reply(...ok({ charts: [chart, worse], page: { nextOffset: 500 } }))
    charts(500).reply(...ok({ charts: [newer], page: { nextOffset: null } }))
    const results = await run(App.triggers.new_chart_high.operation.perform, bundle({ top: '50' }))
    assert.deepEqual(results.map(({ id }) => id), ['spotify-ca-1-top-5', 'spotify-us-1-top-9'])
    matchesSample(results[0], App.triggers.new_chart_high)
  })

  test('menus are sorted and empty until a podcast is chosen', async () => {
    withPodcasts()
    const list = await run(App.triggers.podcast_list.operation.perform, bundle())
    assert.deepEqual(list.map(({ label }) => label), ['A Show', 'My Show'])
    for (const key of ['review_list', 'message_list', 'inquiry_list']) {
      assert.deepEqual(await run(App.triggers[key].operation.perform, { ...bundle(), inputData: {} }), [])
    }
  })
})

describe('searches', () => {
  test('find podcast puts an exact title first', async () => {
    api().get('/podcasts').query({ search: 'show' }).reply(...ok({ podcasts: [{ id: '1', title: 'Show Time' }, { id: '2', title: 'Show' }] }))
    const results = await run(App.searches.find_podcast.operation.perform, bundle({ title: ' Show ' }))
    assert.equal(results[0].id, '2')
    matchesSample(results[0], App.searches.find_podcast)
  })

  test('find review and episode return nothing when there is no match', async () => {
    withPodcasts()
    api().get(`/podcasts/${P}/reviews`).query({ search: 'zzz', writtenOnly: 'true', limit: 10 }).reply(...ok({ reviews: [], page }))
    assert.deepEqual(await run(App.searches.find_review.operation.perform, bundle({ search: 'zzz' })), [])
    withPodcasts()
    api().get(`/podcasts/${P}/episodes`).query({ search: 'zzz', limit: 10 }).reply(...ok({ episodes: [], page }))
    assert.deepEqual(await run(App.searches.find_episode.operation.perform, bundle({ title: 'zzz' })), [])
  })

  test('find rating totals', async () => {
    const ratings = { ratings: [{ platform: 'all', total: 10, averageRating: 4.5, stars: { 5: 9, 1: 1 } }], reviews: { total: 3, byPlatform: {}, written: {} } }
    withPodcasts()
    api().get(`/podcasts/${P}/ratings`).reply(...ok(ratings))
    const [result] = await run(App.searches.find_ratings.operation.perform, bundle({ platform: '' }))
    matchesSample(result, App.searches.find_ratings)
    assert.deepEqual([result.average, result.ratings, result.reviews, result.five_star, result.two_star], [4.5, 10, 3, 9, 0])
    withPodcasts()
    api().get(`/podcasts/${P}/ratings`).reply(...ok(ratings))
    assert.deepEqual(await run(App.searches.find_ratings.operation.perform, bundle({ platform: 'spotify' })), [])
  })
})

describe('actions', () => {
  test('adding tags keeps the existing ones', async () => {
    withPodcasts()
    api().get(`/podcasts/${P}/reviews/r1`).reply(...ok(review))
    api().put(`/podcasts/${P}/reviews/r1/tags`, { tags: ['star', 'social'] }).reply(...ok({ ...review, tags: ['star', 'social'] }))
    const result = await run(App.creates.add_review_tags.operation.perform, bundle({ review: 'r1', tags: ['social', 'star'] }))
    matchesSample(result, App.creates.add_review_tags)
    assert.equal(result.tags, 'star, social')

    withPodcasts()
    api().get(`/podcasts/${P}/messages/m1`).reply(...ok(message))
    api().put(`/podcasts/${P}/messages/m1/tags`, { tags: ['check', 'like'] }).reply(...ok({ ...message, tags: ['check', 'like'] }))
    matchesSample(await run(App.creates.add_message_tags.operation.perform, bundle({ message: 'm1', tags: 'check, like' })), App.creates.add_message_tags)
  })

  test('track a search term', async () => {
    withPodcasts()
    api().post(`/podcasts/${P}/search-terms`, { searchTerm: 'cats' }).reply(201, { data: { searchTermId: 't', searchTerm: 'cats', displaySearchTerm: 'cats', queued: true, alreadyTracked: false, used: 1, limit: 10 } })
    matchesSample(await run(App.creates.add_search_term.operation.perform, bundle({ search_term: 'cats' })), App.creates.add_search_term)
  })

  test('create a sponsor link', async () => {
    withPodcasts()
    api().post(`/podcasts/${P}/sponsor-kit/links`, { name: 'Acme' }).reply(201, { data: { link: { key: 'k', name: 'Acme', createdAt: '2026-12-01T00:00:00.000Z', url: 'https://example.com', mediaKitPdf: 'https://example.com/pdf' } } })
    matchesSample(await run(App.creates.create_sponsor_link.operation.perform, bundle({ name: 'Acme' })), App.creates.create_sponsor_link)
  })

  test('update an inquiry', async () => {
    withPodcasts()
    api().patch(`/podcasts/${P}/sponsor-inquiries/i1`, { status: 'archived' }).reply(...ok({ inquiry: { ...inquiry, status: 'archived' } }))
    const result = await run(App.creates.update_sponsor_inquiry_status.operation.perform, bundle({ inquiry: 'i1', status: 'archived' }))
    matchesSample(result, App.creates.update_sponsor_inquiry_status)
    assert.equal(result.status, 'Archived')
  })
})

describe('errors', () => {
  const failing = (status, error, headers) => {
    api().get('/podcasts').reply(status, { error }, headers)
    return run(App.triggers.podcast_list.operation.perform, bundle())
  }
  test('a read-only connection explains how to fix it', () =>
    assert.rejects(failing(403, { code: 'insufficient_scope', message: 'x' }), /reconnect Podgagement and allow changes/))
  test('a missing feature shows the reason', () =>
    assert.rejects(failing(403, { code: 'plan_required', message: 'This needs the Constellation plan.' }), /This needs the Constellation plan/))
  test('an expired login is refreshed', () => assert.rejects(failing(401, { code: 'unauthorized' }), { name: 'RefreshAuthError' }))
  test('too many requests are tried again later', () =>
    assert.rejects(failing(429, { code: 'rate_limited' }, { 'retry-after': '7' }), error => error.name === 'ThrottledError' && /"delay":7/.test(error.message)))
  test('a server problem has a plain message', () => assert.rejects(failing(500, undefined), /try again in a few minutes/))
})

test("labels follow Zapier's style rules", () => {
  const items = [App.triggers, App.searches, App.creates].flatMap(Object.values).filter(item => !item.display.hidden)
  assert.equal(items.length, 14)
  for (const { key, display, operation } of items) {
    assert.match(display.label, /^([A-Z]\w*)( [A-Z]\w*)*$/, key)
    assert.match(display.description, key in App.triggers ? /^Triggers when .+\.$/ : /^[A-Z]\w+s .+\.$/, key)
    assert.doesNotMatch(display.description, /podgagement|zapier/i, key)
    for (const field of operation.inputFields) assert.doesNotMatch(field.label, / ID$/, key)
    for (const value of Object.values(operation.sample)) assert.notEqual(value, null, key)
  }
})

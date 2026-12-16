import { APP, call } from './api.js'

const TOKEN_URL = `${APP}/api/oauth/token`

async function requestToken(z, body) {
  const response = await z.request({
    url: TOKEN_URL,
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: { client_id: process.env.CLIENT_ID, client_secret: process.env.CLIENT_SECRET, ...body },
    skipThrowForStatus: true,
  })
  if (response.data?.error === 'invalid_grant' && body.grant_type === 'refresh_token') {
    throw new z.errors.ExpiredAuthError('Your Podgagement connection has ended. Please reconnect Podgagement.')
  }
  if (response.status !== 200) {
    throw new z.errors.Error(
      response.data?.error_description ?? "Podgagement couldn't finish connecting. Please try again.",
      response.data?.error ?? 'connection_failed',
      response.status,
    )
  }
  const { access_token, refresh_token } = response.data
  return refresh_token ? { access_token, refresh_token } : { access_token }
}

const getAccessToken = (z, bundle) =>
  requestToken(z, {
    grant_type: 'authorization_code',
    code: bundle.inputData.code,
    redirect_uri: bundle.inputData.redirect_uri,
    code_verifier: bundle.inputData.code_verifier,
  })

const refreshAccessToken = (z, bundle) =>
  requestToken(z, { grant_type: 'refresh_token', refresh_token: bundle.authData.refresh_token })

async function test(z) {
  const { user } = await call(z, '/me')
  return { email: user.email, name: [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Podgagement' }
}

export default {
  type: 'oauth2',
  oauth2Config: {
    // No `resource`, because the API is used directly and not through the MCP server.
    authorizeUrl: {
      url: `${APP}/oauth/authorize`,
      params: {
        client_id: '{{process.env.CLIENT_ID}}',
        state: '{{bundle.inputData.state}}',
        redirect_uri: '{{bundle.inputData.redirect_uri}}',
        response_type: 'code',
      },
    },
    scope: 'mcp:read mcp:write',
    enablePkce: true,
    getAccessToken,
    refreshAccessToken,
    autoRefresh: true,
  },
  fields: [],
  test,
  connectionLabel: '{{name}} - {{email}}',
}

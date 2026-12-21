<img src="../plugins/podgagement/assets/icon.png" alt="" width="96">

# Podgagement for Zapier

Connects Podgagement to thousands of other apps. It uses Podgagement's public API and logs in with OAuth, so nobody pastes an API key.

| Triggers | Searches | Actions |
| --- | --- | --- |
| New Review | Find Podcast | Add Review Tags |
| New Listener Message | Find Review | Add Message Tags |
| New Sponsor Inquiry | Find Episode | Track Search Term |
| New Episode | Find Rating Totals | Create Sponsor Link |
| New Highest Chart Rank | | Update Sponsor Inquiry Status |

Ideas: post five-star reviews to Slack, add sponsor inquiries to a CRM, save voicemails to a spreadsheet, or announce a new best chart rank.

Triggers check Podgagement every 1 to 15 minutes, depending on the person's Zapier plan.

## Test it

```bash
npm install
npm test
npx zapier-platform-cli@19.4.0 validate --without-style
```

The tests use pretend answers from the API and need no account.

## Register it (once)

Only the owner should do this. It makes a permanent, private integration in your Zapier account.

1. Install the tool and log in:

   ```bash
   npm i -g zapier-platform-cli
   zapier-platform login
   ```

2. In this folder, register and upload it:

   ```bash
   zapier-platform register "Podgagement"
   zapier-platform push
   zapier-platform describe
   ```

   `describe` shows the **Redirect URI**, which looks like `https://zapier.com/dashboard/auth/oauth/return/App123456CLIAPI/`.

3. Register Zapier as an app with Podgagement, using your Redirect URI. It must match exactly, including the `/` at the end.

   ```bash
   curl https://app.podgagement.com/api/oauth/register \
     -H 'Content-Type: application/json' \
     -d '{
       "client_name": "Zapier",
       "client_uri": "https://zapier.com",
       "redirect_uris": ["YOUR_REDIRECT_URI"],
       "grant_types": ["authorization_code", "refresh_token"],
       "token_endpoint_auth_method": "client_secret_post",
       "scope": "mcp:read mcp:write"
     }'
   ```

   Save the `client_id` and `client_secret` it returns in a password manager. The secret is shown only once. **Connect an account within 30 days**, or Podgagement may remove an app nobody has used.

4. Give them to Zapier. Don't save them in this folder.

   ```bash
   zapier-platform env:set 1.0.0 CLIENT_ID=your_client_id CLIENT_SECRET=your_client_secret
   ```

5. In Zapier, make a Zap that uses Podgagement, and connect your account. Choose **read and make changes**, or the actions won't work.

6. Run `zapier-platform validate`, fix what it finds, and continue with [publishing](../submissions/README.md#zapier).

## Change it

Raise `version` in `package.json`, then run `npm test` and `zapier-platform push`. Copy the two settings with `zapier-platform env:set` for the new version, then `zapier-platform promote` and `zapier-platform migrate`.

Once it's public, don't rename or remove keys, such as `new_review` or `share_link`. That breaks people's Zaps.

## License

Free to use with your Podgagement account, including for a podcast that makes money. You may not sell it, republish it, or use it in another product. See [LICENSE](LICENSE) for the full terms. Copyright D.Joseph Design LLC.

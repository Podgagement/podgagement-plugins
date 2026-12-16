# How to submit Podgagement

Checked on **December 16, 2026** against each company's own documentation. These programs change often, so open the linked page before you start.

Copy to paste is in [listing.md](listing.md), and every tool's category is in [tools.md](tools.md).

## At a glance

| Where | What you submit | Account you need | Ready? |
| --- | --- | --- | --- |
| [Claude](#claude) | Connector address, then the plugin's GitHub folder | Paid Claude plan | After the license and server changes |
| [ChatGPT and Codex](#chatgpt-and-codex) | ZIP file | OpenAI Platform with a verified identity | After the server changes, demo account, and video |
| [Grok Bot and Cursor](#grok-bot-and-cursor) | Form | None stated; asks for a work email | After the license |
| [Grok Build](#grok-build) | Pull request | GitHub | After the license; better from a Podgagement GitHub organization |
| [Hermes Agent](#hermes-agent) | Pull request | GitHub | Yes |
| [OpenClaw](#openclaw-clawhub) | One command | GitHub | Yes |
| [Gemini app and Google Search](#gemini-app-and-google-search) | Server address | Google Connected Console, by application | Apply now; submit after the server changes |
| [Antigravity](#antigravity) | Form | Google | After the license |
| [Gemini CLI](#gemini-cli) | GitHub release and topic | GitHub | After the license |
| [Muse](#muse) | Server address | Muse platform with a verified business | After the server changes and demo account |
| [Zapier](#zapier) | The `zapier` folder | Zapier, with a Podgagement email address | After registering and connecting it |

## Do these first

Several directories need the same things.

1. **Choose a license.** Claude and xAI refuse a plugin without one. Set `license` in `plugin.config.json` (such as `"MIT"`), add the license text as `LICENSE` in the repo root and in `plugins/podgagement`, run `npm run build` and `npm run check`, then push.
2. **Make a demo account** for reviewers, with sample reviews, messages, sponsor inquiries, rankings, and stats, on a plan that includes everything. It must log in with only an email and password: no emailed codes, login links, or two-factor login. Keep it working for as long as you're listed, and never put real listeners' messages in it. Give its password only in each company's private form, never in this repo.
3. **Update the server's tool labels.** OpenAI, Claude, and Google all want `destructiveHint: true` on tools that replace or remove something. [tools.md](tools.md) lists the right value for every tool.
4. **Keep credentials out of the tools.** OpenAI doesn't allow tools that collect passwords, API keys, or tokens. `connect_buzzsprout`, `connect_captivate`, `connect_transistor`, and the password in `update_sponsor_kit_settings` do. Leave them out of the server's tool list, and have people do those steps in Podgagement.
5. **Offer fewer tools to Google.** It flags servers with dozens of tools, and Podgagement has 131. You can switch tools off one by one in Google's console, or give Google a shorter list from the server.
6. **Record a short video** for OpenAI that shows the five test cases in `plugin.config.json` working. Put it at a link reviewers can open.
7. **Consider a Podgagement GitHub organization.** xAI questions brand plugins that come from a personal account. If you move the repo, update `repository` in `plugin.config.json`, the install commands in both READMEs, and the links in `listing.md`, before you submit anywhere.

Then make the files: `npm run package` writes them to `dist/`. Run it again after every push, because the Hermes and Grok Build entries name an exact commit.

### Proving you own the domain

| Who | Address on `https://mcp.podgagement.com` | What it contains |
| --- | --- | --- |
| OpenAI | `/.well-known/openai-apps-challenge` | The token, as plain text |
| Google | `/.well-known/google-connected-apps` | `{"verification_tokens": ["…"]}`, with no redirect |
| Muse | `/.well-known/muse-challenge/<token>` | The token. Meta's public docs don't describe this. It comes from what other companies publish, so follow the form. |

Each form gives you the token. Add it to the server, check that the address opens in a browser, and then select Verify. No file is needed for Claude, xAI, Hermes, ClawHub, or Zapier.

---

## Claude

Claude's directory covers the web, desktop, and phone apps, Cowork, and Claude Code. **Submit the connector first, then the plugin.** Anthropic recommends both.

**You need:** any paid Claude plan. On Team or Enterprise, you need to be an Owner.

### 1. The connector

1. In Claude, go to **Settings > Connectors > Add custom connector**, add `https://mcp.podgagement.com`, and try every tool you can. The form asks you to confirm that you tested them all.
2. Open https://claude.ai/directory/manage and select **Submit new > MCP connector**.
3. **Connection:** paste `https://mcp.podgagement.com`.
4. **Tools:** Claude reads them from the server. Fix any it flags.
5. **Listing:** paste the name, sentence, description, links, and icon from [listing.md](listing.md). Choose one to five categories. The page address can't be changed later; use `podgagement`.
6. **Use cases:** reports, reviews, rankings, and listener feedback. People need a Podgagement account. It reads and writes.
7. **Company**, then **Authentication:** sign-in is required, with OAuth.
8. **Data handling:** the API is your own. No health data or sponsored content.
9. **Test & launch**, **Compliance** (seven statements to agree to), and **Submit**.

After an automatic scan, it's listed as a *Community* connector by default. Anthropic may contact you for a deeper *Verified* review, which needs the demo account.

### 2. The plugin

1. Connect your GitHub account on claude.ai. It needs permission to push to the repo.
2. Open https://claude.ai/directory/manage and select **Submit new > Plugin bundle**.
3. Repository `theDanielJLewis/podgagement-plugins`, plugin path `plugins/podgagement`, branch `main`. Select **Validate**.
4. Check the listing details, then answer the data handling questions from [listing.md](listing.md#data-handling-answers).
5. Agree to the four statements, then select **Submit for review**.
6. When a version passes, open it and select **Publish**. It isn't public until you do.

**Check it yourself first:** `claude plugin validate plugins/podgagement --profile directory --strict`

Sources: [publishing](https://claude.com/docs/directory/publish), [connectors](https://claude.com/docs/connectors/building/submission), [plugins](https://claude.com/docs/plugins/submit), [plugin checklist](https://claude.com/docs/plugins/pre-submission-checklist), [review rules](https://claude.com/docs/connectors/building/review-criteria)

## ChatGPT and Codex

One submission covers both.

**You need:** an OpenAI Platform organization where you're an owner or have **Apps Management Write**, and a verified individual or business identity. Business is better, because the directory shows the verified name.

1. Verify your identity in your [organization settings](https://platform.openai.com/settings/organization/general).
2. Run `npm run package`.
3. Open https://platform.openai.com/plugins and select **Upload new or existing plugin**. Upload `dist/podgagement-chatgpt-1.0.0.zip`.
4. Choose your verified developer identity. The description, links, icons, prompts, test cases, and release notes fill in from the ZIP.
5. Prove you own the domain with the token it gives you ([how](#proving-you-own-the-domain)).
6. Log in to Podgagement when asked, so OpenAI can read the tools.
7. Open **Review information > Review details**. Add the video link, and the demo account's login and instructions.
8. Run the five positive and three negative test cases with the demo account.
9. Choose countries and submit. After approval, publish it.

Reviewers look for explicit `readOnlyHint`, `destructiveHint`, and `openWorldHint` values on every tool, no tools that collect credentials, and no promotion of paid plans.

To change test cases later, edit `plugin.config.json` and upload a new ZIP. They can't be edited on the site.

Sources: [submitting](https://developers.openai.com/plugins/deploy/submission), [guidelines](https://developers.openai.com/plugins/plugin-guidelines), [building plugins](https://developers.openai.com/plugins/build/plugins)

## Grok Bot and Cursor

xAI's one form covers Grok Bot and Cursor. Grok itself is marked "coming soon".

**You need:** a work email and an organization name. The plugin must be open source, so choose a license first.

1. Open https://grok.com/marketplace/submit-a-plugin.
2. Fill in your name, work email, organization **Podgagement**, and handle `podgagement`.
3. Plugin: `https://github.com/theDanielJLewis/podgagement-plugins`.
4. Logo: the web address in [listing.md](listing.md#images).
5. Paste the long description. Choose **Grok Bot** and **Cursor**.
6. How to test it: ask for private contact to send the demo account, and list the three example prompts. Don't put a password in this form.
7. Confirm that you tested it in the app, agree to the [publisher terms](https://cursor.com/marketplace-publisher-terms), and submit. Someone reviews every plugin.

Sources: [form](https://grok.com/marketplace/submit-a-plugin), [Grok Bot and MCP](https://docs.grok.com/grok-bot/mcp), [plugin format](https://cursor.com/docs/reference/plugins)

## Grok Build

Grok Build is xAI's coding tool. It has its own list on GitHub.

1. Fork https://github.com/xai-org/plugin-marketplace.
2. Run `npm run package`, then add `dist/grok-build-entry.json` to the end of `plugins` in `.grok-plugin/marketplace.json`.
3. Run `python3 scripts/generate-plugin-index.py`, then `python3 scripts/validate-catalog.py`.
4. Open a pull request and fill in its template.

The review checks that the source belongs to the brand. If the repo is still under a personal account, say in the pull request that you own Podgagement, and link to this repo from podgagement.com.

Source: [contributing guide](https://github.com/xai-org/plugin-marketplace/blob/main/CONTRIBUTING.md)

## Hermes Agent

1. Fork https://github.com/NousResearch/hermes-agent.
2. Run `npm run package`, then copy `dist/hermes-podgagement.yaml` to `plugin-catalog/podgagement.yaml`.
3. Open a pull request with only that file. It has to come from the owner of the plugin's repo, which you are.

For later versions, send a pull request that changes `sha` and `version`.

**Check it yourself first:** `hermes plugins validate plugins/podgagement`

Source: [catalog rules](https://github.com/NousResearch/hermes-agent/blob/main/plugin-catalog/README.md)

## OpenClaw (ClawHub)

1. `npm i -g clawhub`, then `clawhub login`. It uses GitHub, and very new GitHub accounts can't publish.
2. See what will be published: `clawhub package publish plugins/podgagement --version 1.0.0 --display-name Podgagement --dry-run`
3. Run it again without `--dry-run`. Commit and push first, because it records the commit.
4. It stays hidden until automatic security checks finish. `--wait` waits for the result.

Source: [ClawHub publishing](https://docs.openclaw.ai/clawhub/publishing)

## Gemini app and Google Search

Google's Connected Apps Platform opened as a preview on October 28, 2026. It's the only way into the official list for the Gemini app.

**You need:** approval to use Google Connected Console. **Apply now**, since the wait is out of your hands: https://connected.google.com/console/help/?apply

1. In [Connected Console](https://connected.google.com/console), select **Create app**, accept the terms, and name it **Podgagement**.
2. Choose a category and **MCP server**. **You can't change either later.**
3. **App details:** use the Google text in [listing.md](listing.md) and `logo.png`.
4. **MCP and tools setup:** enter `https://mcp.podgagement.com`, and prove you own the domain ([how](#proving-you-own-the-domain)).
5. **Authorization:** User-delegated, then **Client ID metadata or Dynamic client registration**. Log in with an account that can see every tool.
6. Select **Sync tools**. Switch off the ones you don't need. A good first set is the read tools the skills use, plus tags and search terms. Turn on **User confirmation** for any that make changes.
7. Add testers (Gmail addresses), then try your example prompts in Gemini with `@Podgagement`.
8. Give your Google contact the demo account.
9. Select **Send for review**. After approval, select **Publish**.

Google saves a copy of the tools with each version. After you change the server's tools, make a new version.

Sources: [steps](https://developers.google.com/connected-apps/gpc/perform-the-steps), [requirements](https://developers.google.com/connected-apps/gpc/prerequisites), [tool advice](https://developers.google.com/connected-apps/mcp/server-optimization), [policy](https://developers.google.com/connected-apps/connected-apps-policy)

## Antigravity

Antigravity replaced Gemini CLI for personal Google accounts in June 2026. Its marketplace takes partners through a form.

1. `agy plugin validate plugins/podgagement`. Three warnings about files for other apps are expected, and Google says they don't block a listing.
2. Fill in the [partner form](https://forms.gle/2EX5RFYPoJe1UgxR9) with the repo, the plugin folder, and the text in [listing.md](listing.md).

Source: [building and submitting plugins](https://antigravity.google/docs/build-plugins)

## Gemini CLI

Gemini CLI remains for Google's business plans and API keys. There's no form. Its gallery checks GitHub daily.

1. Run `npm run package`.
2. Make a GitHub release named `v1.0.0` in this repo, and attach **only** `dist/podgagement-gemini-cli.tar.gz`. Gemini CLI uses a release's single file, so don't attach others.
3. Add the topic `gemini-cli-extension` to the repo. This is what puts it in the public gallery.

Source: [releasing extensions](https://geminicli.com/docs/extensions/releasing/)

## Muse

Muse is Meta's personal AI agent. It lists services as *connectors* and has no plugin format, so you submit the server.

**You need:** a verified business, the demo account, and contacts for support, security, and a responsible developer.

1. Open https://platform.muse.ai and submit a connector.
2. **Overview:** use the long description. Explain why it beats browsing: it reads every platform and country at once, and can act on the results.
3. **Business:** verification documents, `logo.png`, and the privacy and terms links.
4. **Data questions:** use [the answers here](listing.md#data-handling-answers), and add how long you keep data and how people delete it.
5. **Server:** `https://mcp.podgagement.com`, OAuth, with `mcp:read` and `mcp:write`. Say that people can choose read only, which Muse asks for.
6. **Tools:** link to [tools.md](tools.md), which sorts them into Muse's Read, Write, and Sensitive write, and to the [API docs](https://app.podgagement.com/api/v3/docs) for inputs, results, errors, and limits.
7. **Demo account:** it must keep working for as long as you're listed, because Meta keeps testing.

Meta reviews risk first, then each tool, then whole tasks. It can approve some tools and not others.

Source: [connector guidelines](https://platform.muse.ai/docs)

## Zapier

The integration is in [`zapier`](../zapier). Follow [its setup steps](../zapier/README.md) to register it and connect it to Podgagement, then come back here to publish.

**You need:** a Zapier account. Your team on the integration needs an admin with an `@podgagement.com` email address, and you need to be an employee or contractor.

Before you can submit:

1. At least **three people** each have a live Zap that uses it. Invite members with `zapier-platform users:add` or the sharing link.
2. Your own account has a live Zap that ran successfully for **every** trigger, search, and action: 14 in all. One Zap can cover several.
3. Zapier's testers can log in: a lasting demo account for `integration-testing@zapier.com`.
4. Logo: `icon.png`. Homepage: https://podgagement.com. Category: the closest to podcasting or marketing. Description: the Zapier one in [listing.md](listing.md).
5. `zapier-platform validate` has no errors or publishing tasks left.

Then open https://developer.zapier.com, choose the integration, and select **Publish**, fill in the form, and select **Submit for Review**. Zapier answers within a week. It's listed as a beta for 90 days, then becomes public. Zapier adds you to its partner program at that point.

Sources: [publishing](https://docs.zapier.com/integrations/publish/public-integration), [requirements](https://docs.zapier.com/integrations/publish/integration-publishing-requirements), [automatic checks](https://docs.zapier.com/integrations/publish/integration-checks-reference)

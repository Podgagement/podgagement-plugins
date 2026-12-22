# Listing copy and images

Paste these into the submission forms. Names, descriptions, and links in the plugin's own files come from [`plugin.config.json`](../plugin.config.json), so change both if you edit them.

## Basics

| Field | Value |
| --- | --- |
| Name | Podgagement |
| Company | Podgagement |
| Website | https://podgagement.com |
| Documentation | https://app.podgagement.com/api/v3/docs |
| Support | https://podgagement.com/contact/ |
| Privacy policy | https://podgagement.com/privacy-policy/ |
| Terms of service | https://podgagement.com/terms-of-service/ |
| Server address | https://mcp.podgagement.com |
| Sign-in | OAuth 2.1 with PKCE. Apps register themselves (Dynamic Client Registration) or use a Client ID Metadata Document. |
| Permissions (scopes) | `mcp:read` to read, `mcp:write` to make changes. People can always choose read only. |
| Repository | https://github.com/Podgagement/podgagement-plugins |
| Plugin folder | `plugins/podgagement` |

## Descriptions

**Up to 30 characters** (OpenAI)

> Podcast reviews, charts, stats

**One sentence, under 30 words** (Google, Claude's one-liner, Cursor, xAI)

> See how your podcast is doing and what to do next, with your reviews, downloads, chart and search rankings, and listener feedback.

**Zapier, 40 to 140 characters, starting "Podgagement is a"**

> Podgagement is a podcast growth tool that tracks reviews, downloads, and rankings, and collects listener feedback and sponsor inquiries.

**Long, up to 2,000 characters** (Claude connector, Muse, xAI)

> Podgagement brings your podcast's ratings, reviews, downloads, chart rankings, search rankings, and listener messages together. Connect your account and ask about it in plain words.
>
> What you can do:
>
> - Get a weekly or monthly report on one podcast or a whole network.
> - Read and summarize reviews from every platform and country, and pick ones to read on the show.
> - See which charts your podcast is in, what moved, and its best ranks.
> - Find search terms worth targeting in Apple Podcasts and Spotify.
> - See how each new episode launched, where listeners are, and which apps they use.
> - Go through listener messages and voicemails, and plan a mailbag segment.
> - Get links and wording that ask listeners to follow or review.
> - Make website widgets, sponsor links, and media kits.
>
> You need a Podgagement account. When you connect, you choose which podcasts to share and whether the connection can only read or can also make changes. Some features depend on your Podgagement plan.

## Things it can do

Google asks for at least three, one per entry.

- Report on how your podcast is doing
- Summarize new ratings and reviews
- Show chart and search rankings
- Explain downloads and episode launches
- Sort listener messages and voicemails

## Example prompts

For Google, where at least two start with the app's name and one mentions it in the middle:

- @Podgagement how is my podcast doing this month?
- @Podgagement what are listeners saying in my latest reviews?
- Show me which charts my podcast is in on Podgagement

For everyone else:

- How is my podcast doing this month, and what should I do next?
- What are listeners saying in my latest reviews?
- Which charts is my podcast in, and where is it climbing?

## Images

The icon has its own dark background, so the same file works in light and dark themes.

| Image | Use |
| --- | --- |
| [`icon-1024.png`](assets/icon-1024.png) | 1024×1024 square. Upload it to Claude, Google, and Muse. |
| [`icon-round-1024.png`](assets/icon-round-1024.png) | 1024×1024, round, with a clear background. Upload it to Zapier. |
| [`banner.png`](assets/banner.png) | 1280×640. The Hermes catalog card, and GitHub's preview image (the repo's **Settings > Social preview**). To change it, edit [`banner-source/banner.html`](assets/banner-source/banner.html) and take a 1280×640 screenshot of it in Chrome. Its numbers are examples, not real data. |
| [`icon.png`](../plugins/podgagement/assets/icon.png) | 512×512 square, inside the plugin. ChatGPT, Codex, and Grok Build read it from there. Claude's directory only reads its own copy, `.claude-plugin/icon.png`, so replace both. |
| [`icon-round.png`](../plugins/podgagement/assets/icon-round.png) | 512×512 round, inside the plugin. Antigravity reads it from there. |

Use `icon-1024.png` as the Podgagement GitHub account's picture, so the owner's picture matches wherever GitHub shows it.

## Data handling answers

Claude, Muse, and OpenAI ask about this. The facts below come from how the plugin and server work. Check them against your privacy policy, and answer the retention questions yourself.

- **What it reads:** the connected person's account details, and data about the podcasts they choose to share. That includes public reviews, rankings, and downloads, and private listener messages, voicemail transcripts, and sponsor inquiries with names and email addresses.
- **Why:** to answer what the person asks, and make the changes they approve.
- **Who gets it:** only the AI app the person connected.
- **What the plugin collects:** nothing. It has no code, only instructions and the server's address.
- **Whose service is it:** Podgagement's own server and API. Some data comes from podcast platforms and hosting companies.
- **Health data, payments, ads, or use by children:** none.
- **Test cases:** in `plugin.config.json` under `reviewCases`.
- **Every tool, with its category:** [tools.md](tools.md)

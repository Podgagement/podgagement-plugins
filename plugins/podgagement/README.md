# Podgagement for AI apps

Ask your AI app how your podcast is doing, and get answers from your own [Podgagement](https://podgagement.com) account: ratings, reviews, downloads, chart rankings, search rankings, and listener messages.

Try asking:

- "How is my podcast doing this month, and what should I do next?"
- "What are listeners saying in my latest reviews? Pick one to read on the show."
- "Which charts is my podcast in, and where is it climbing?"
- "What search terms should I target?"
- "Go through my new voicemails and plan a mailbag segment."
- "Write a reply to my newest sponsor inquiry."

## What you need

A Podgagement account with at least one podcast. Charts, search rankings, listener messages, networking, and sponsor tools depend on your plan.

## Install

In Claude Code:

```
/plugin install podgagement --marketplace theDanielJLewis/podgagement-plugins
```

In Codex:

```
codex plugin marketplace add theDanielJLewis/podgagement-plugins
codex plugin add podgagement@podgagement
```

For other apps, see the [setup guide](https://github.com/theDanielJLewis/podgagement-plugins#readme).

## Connect

Log in to Podgagement when your app asks. You choose which podcasts to share, and whether the app can only read or can also make changes. To disconnect it later, go to [API & AI agents](https://app.podgagement.com/account/api) in your Podgagement account.

## What's inside

This plugin has no code that runs on your computer. It contains:

- **A connection** to Podgagement's server at `https://mcp.podgagement.com`. Logging in uses `https://app.podgagement.com`.
- **Skills**, which are written instructions that help your AI app use Podgagement well:

| Skill | What it helps with |
| --- | --- |
| `podcast-setup` | Connecting, adding podcasts, and checking their setup |
| `podcast-checkup` | Weekly, monthly, client, and network reports |
| `podcast-reviews` | Finding, summarizing, sharing, and tagging reviews |
| `listener-feedback` | Messages, voicemails, and mailbag segments |
| `podcast-charts` | Apple Podcasts and Spotify chart rankings |
| `podcast-seo` | Search rankings, terms to target, titles, and descriptions |
| `podcast-stats` | Downloads, episode launches, audience, and apps |
| `podcast-promotion` | Asking listeners to follow and review |
| `podcast-website-widgets` | Reviews, badges, and forms for your website |
| `podcast-sponsors` | Sponsor kit, private links, inquiries, and pitches |
| `podcast-networking` | Podcasts that share your audience |

## Your data

When your AI app uses a Podgagement tool, it sends that request to Podgagement, and Podgagement sends back data from the podcasts you shared. That can include listeners' names, messages, voicemail transcripts, and email addresses, and sponsors' contact details. Your AI app's own privacy policy covers what it does with them. The plugin sends nothing anywhere else and collects no usage data.

With a connection that can make changes, the app can update settings, tags, widgets, and pages, invite or remove team members, and delete some items. The skills tell it to ask you first.

## License

Free to use with your Podgagement account, including for a podcast that makes money. You may not sell it, republish it, or use it in another product. See [LICENSE](LICENSE) for the full terms. Copyright D.Joseph Design LLC.

[Privacy policy](https://podgagement.com/privacy-policy/) · [Terms of service](https://podgagement.com/terms-of-service/) · [Get help](https://podgagement.com/contact/) · [All tools](https://app.podgagement.com/api/v3/docs)

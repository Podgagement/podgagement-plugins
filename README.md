<img src="plugins/podgagement/assets/icon.png" alt="" width="96">

# Podgagement plugins

Official plugins that connect AI apps and Zapier to [Podgagement](https://podgagement.com), so you can ask how your podcast is doing and act on the answer.

You need a Podgagement account. Each app asks you to log in, choose which podcasts to share, and choose whether it can only read or can also make changes.

## Set it up

None of these are in the official directories yet. These steps work today.

| App | How to add it |
| --- | --- |
| **ChatGPT** | On the web, turn on developer mode in Settings, select **Create app**, then use `https://mcp.podgagement.com` |
| **Claude** (web, desktop, phone) | Settings > Connectors > Add custom connector, then `https://mcp.podgagement.com` |
| **Claude Code** | `/plugin install podgagement --marketplace Podgagement/podgagement-plugins` |
| **Codex** | `codex plugin marketplace add Podgagement/podgagement-plugins`, then `codex plugin add podgagement@podgagement` |
| **Gemini** | Settings > Connected Apps > Custom apps, then `https://mcp.podgagement.com`. In the US, for personal accounts in English. |
| **Antigravity** | Download this repo, then `agy plugin install ./plugins/podgagement` |
| **Gemini CLI** | `gemini mcp add --transport http podgagement https://mcp.podgagement.com`, then `/mcp auth podgagement` |
| **Grok** | [grok.com/connectors](https://grok.com/connectors) > New Connector > Custom, then `https://mcp.podgagement.com` |
| **Grok Build** | Download this repo, then `grok plugin install ./plugins/podgagement --trust` |
| **Hermes Agent** | `hermes plugins install Podgagement/podgagement-plugins/plugins/podgagement` |
| **OpenClaw** | Download this repo, then `openclaw plugins install ./plugins/podgagement` |
| **VS Code** (GitHub Copilot) | [Install in VS Code](https://vscode.dev/redirect?url=vscode%3A%2F%2Fchat-plugin%2Finstall%3Fsource%3DPodgagement%252Fpodgagement-plugins%26plugin%3Dpodgagement) |
| **Muse** | Not possible until Meta lists Podgagement. Muse has no documented way to add your own connector. |
| **Any other app that supports MCP** | Add the address `https://mcp.podgagement.com` |

Apps that take only the address get Podgagement's tools. Installing the plugin also adds the [skills](plugins/podgagement/README.md#whats-inside), which teach the app how to use them well.

## What's here

- [`plugins/podgagement`](plugins/podgagement): the plugin. One folder works in every app, with one copy of each skill.
- [`zapier`](zapier): the Zapier integration.
- [`submissions`](submissions): how to submit each one to the official directories, with the copy and images to use.

## Work on it

You need Node.js 22 or later. Names, descriptions, the version, and addresses live in `plugin.config.json`.

```bash
npm run build       # write every app's manifest from plugin.config.json
npm run check       # check manifests, skills, and every tool name and input
npm run package     # make the files to submit, in dist/
npm run claude      # update the branch Claude's directory follows
npm run spec        # update the saved tool list after Podgagement's API changes
cd zapier && npm install && npm test
```

To release a change, raise `version` in `plugin.config.json`, run `npm run build` and `npm run check`, push, and then run `npm run claude`.

Found a problem? [Open an issue](https://github.com/Podgagement/podgagement-plugins/issues). For help with your account, [contact Podgagement](https://podgagement.com/contact/).

## License

Free to use with your Podgagement account, including for a podcast that makes money. You may not sell it, republish it, or use it in another product. See [LICENSE](LICENSE) for the full terms. Copyright D.Joseph Design LLC.

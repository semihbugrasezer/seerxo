<div align="center">

<img src="assets/banner.svg" alt="Seerxo: Etsy titles, descriptions and tags, written for you" width="100%" />

<br/><br/>

[![npm](https://img.shields.io/npm/v/seerxo?color=0f7a5a&label=npm)](https://www.npmjs.com/package/seerxo)
[![npm downloads](https://img.shields.io/npm/dw/seerxo?color=0f7a5a&label=downloads)](https://www.npmjs.com/package/seerxo)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f7a5a.svg)](LICENSE)

**Describe your product once. Get an Etsy title, a description and 13 tags, ready to paste.**<br/>
Already selling? Score a listing, see what is weak, and fix it.

**[Try it on the web](https://www.seerxo.com)** · [Quick start](#quick-start) · [Claude and ChatGPT](#claude-and-chatgpt) · [Docs](https://www.seerxo.com/docs)

</div>

---

## See it work

```bash
seerxo generate --product "handmade ceramic coffee mug, speckled glaze, 12oz"
```

```
Title
Ceramic Coffee Mug, Handmade with Speckled Glaze, 12oz

Description
This handmade ceramic coffee mug has a speckled glaze and holds 12oz. Pour a fresh coffee
and settle beside a book on a quiet morning. At the kitchen table, it's ready for an
afternoon coffee break.

Tags (13)
coffee mug ceramic, coffee mugs, coffee mug handmade, coffee mug gift, ceramic drinkware,
coffee cup ceramic, morning coffee mug, coffee table mug, kitchen coffee mug, …
```

The wording differs on every run. The more you tell it (material, size, color, who it is for),
the better the listing. Read it before you publish: you know the product, Seerxo only knows
what you wrote.

## Choose how to use it

| | Best for | Start here |
|---|---|---|
| **[Web app](https://www.seerxo.com)** | One listing, nothing to install | Open it and type |
| **Claude and ChatGPT** | Asking for a listing in a chat | [Add the connector](#claude-and-chatgpt) |
| **Claude Code** | Listings from your terminal or editor | [Install the plugin](#claude-code) |
| **Command line** | Scripts and many products at once | [Quick start](#quick-start) |

One account and one monthly allowance work everywhere.

## Quick start

```bash
npm install -g seerxo
seerxo login     # Google sign-in in your browser; API key is saved for you
seerxo generate --product "boho macrame wall hanging" --category "Home & Living"
```

Already have a listing? Score it, improve it and look up keywords:

```bash
# Free: a score, and what to fix
seerxo analyze --title "Minimalist Mug" --tags "mug,gift" --description "..."

# A rewrite, with the score before and after
seerxo optimize --title "Minimalist Mug" --tags "mug,gift" --description "..."

# What Etsy suggests to buyers
seerxo keywords --seed "ceramic mug"
```

### Many products

Put them in a file, one per line, or in a CSV with a `product` and an optional
`category` column. You get one CSV with all listings:

```bash
seerxo batch products.txt --out listings.csv
```

It costs one credit per listing, tells you how many and asks before it starts, and saves each listing at once.
In scripts, add `--yes` to start without the question.
If it stops halfway, run the same command again: saved listings are not paid for twice.

Run `seerxo` alone to type products one by one. Add `--json` to any command except `batch`
for output that a script can read. `seerxo --help` lists every command.

## Claude and ChatGPT

Seerxo runs a hosted [MCP server for Etsy listings](https://www.seerxo.com/etsy-mcp-server), so there is nothing to install:

```
https://api.seerxo.com/mcp
```

- **Claude:** open Settings → Connectors, add a custom connector with this address and sign in.
- **ChatGPT:** create a custom app with this address in developer mode. Your plan decides whether
  you can; see the [connection guide](skills/seerxo-etsy-seo/references/remote-mcp.md#connect-chatgpt).

Then ask: *"Write an Etsy listing for my handmade ceramic coffee mug, speckled glaze, 12oz."*

| Tool | What it does | Cost |
|---|---|---|
| `generate_etsy_seo` | Writes a listing | 1 credit |
| `seerxo_analyze_listing` | Scores a listing and lists what to fix | Free |
| `seerxo_optimize_listing` | Rewrites the title, description or tags | 1 credit |
| `seerxo_suggest_keywords` | Shows what Etsy suggests to buyers | 1 credit |
| `seerxo_quota` | Shows what is left this month | Free |

<details id="claude-desktop-mcp">
<summary><b>Run the MCP server on your own computer instead</b></summary>
<br/>

1. Install the CLI and sign in with `seerxo login`.
2. Add the server to the Claude Desktop config file:

   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%/Claude/claude_desktop_config.json`

   ```json
   {
     "mcpServers": {
       "seerxo": { "command": "seerxo-mcp" }
     }
   }
   ```

3. Restart Claude Desktop.

The server reads the sign-in that `seerxo login` saved in `~/.seerxo-mcp/config.json`. The file is
plain text, so protect it on a shared computer:
`chmod 700 ~/.seerxo-mcp && chmod 600 ~/.seerxo-mcp/config.json`.
The environment variables `SEERXO_EMAIL` and `SEERXO_API_KEY` take its place when set.

</details>

## Claude Code

The plugin installs the skill and the hosted MCP server together:

```bash
claude plugin marketplace add semihbugrasezer/seerxo
claude plugin install seerxo@seerxo-marketplace
```

Restart Claude Code and ask for an Etsy listing. The skill asks for missing details such as
material or size before it uses a credit.

<details>
<summary><b>Only the skill, through the CLI</b></summary>
<br/>

```bash
seerxo skill add            # for all your projects
seerxo skill add --project  # for this repository only
seerxo skill remove
```

</details>

## What you get

| Field | Details |
|---|---|
| **Title** | At most 140 characters, starting with what the item is |
| **Other titles** | Up to 2 more to choose from |
| **Description** | Short paragraphs in plain text, from the details you gave |
| **13 tags** | Each at most 20 characters, lowercase, no duplicates |
| **Attributes** | Occasion, style, color, material and recipient, when your text says them |
| **Extras** | Target keywords, shipping tip, cross-sell suggestion |

> **Tip:** you can paste an Etsy listing URL that contains a title slug
> (`etsy.com/listing/123/boho-macrame-wall-hanging`). The product name comes
> from it. Bare links without a slug can't be read; paste the listing title instead.

## Pricing

| | Free | Premium |
|---|---|---|
| Listing audit (`analyze`) | **Unlimited** | Unlimited |
| Credits (generate, optimize, keywords) | **5** / month | up to **300** / month ([pricing](https://www.seerxo.com/pricing)) |

Both plans work on the web, in Claude and ChatGPT, in Claude Code and on the command line.

## Good to know

- Seerxo writes drafts. It never reads or changes your Etsy shop.
- The score shows how well a listing follows listing rules. It does not predict rank or sales.

## Help and contributing

[Docs](https://www.seerxo.com/docs) · [Report a problem](https://github.com/semihbugrasezer/seerxo/issues/new/choose) ·
[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [info@seerxo.com](mailto:info@seerxo.com)

The old npm package `seerxo-mcp` is deprecated. Use `seerxo`, which includes the `seerxo-mcp` command.

## License

[MIT](LICENSE)

---

<div align="center">

Seerxo is an independent product and is not affiliated with, endorsed by, or sponsored by Etsy, Inc.

</div>

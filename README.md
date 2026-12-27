<div align="center">

<img src="assets/banner.svg" alt="Seerxo: Etsy titles, descriptions and tags, written for you" width="100%" />

<br/><br/>

[![npm](https://img.shields.io/npm/v/seerxo?color=0f7a5a&label=npm)](https://www.npmjs.com/package/seerxo)
[![npm downloads](https://img.shields.io/npm/dw/seerxo?color=0f7a5a&label=downloads)](https://www.npmjs.com/package/seerxo)
[![LightNow MCP capabilities](https://lightnow.ai/badge/io.github.semihbugrasezer/seerxo)](https://lightnow.ai/servers/io.github.semihbugrasezer/seerxo)
[![Seerxo MCP Market Safety Grade](https://mcp.market/badge/semihbugrasezer-seerxo.svg)](https://mcp.market/server/semihbugrasezer-seerxo)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f7a5a.svg)](LICENSE)

**Describe your product once. Get an Etsy title, a description and 13 tags, ready to paste.**<br/>
Already selling? Score a listing, see what is weak, and fix it.

**[Try it on the web](https://www.seerxo.com)** · [Quick start](#quick-start) · [Claude](#claude-desktop-mcp) · [Docs](https://www.seerxo.com/docs)

</div>

---

## See it work

```bash
seerxo generate --product "handmade ceramic coffee mug, speckled glaze, 12oz"
```

```
Title
Handmade Ceramic Coffee Mug, Speckled Glaze, 12oz

Description
This handmade ceramic coffee mug has a speckled glaze and holds 12oz. Its handmade
character and speckled finish bring a quiet, cozy feel to a coffee or tea break. …

Tags (13)
ceramic drinkware, handmade pottery, cozy coffee cup, everyday mug, …
```

The wording differs on every run. The more you tell it (material, size, color, who it is for),
the better the listing. Read it before you publish: you know the product, Seerxo only knows what you wrote.

## Use it where you already work

| Channel | Best for | Get started |
|---|---|---|
| **CLI** | Scripts and many products at once | `npm i -g seerxo` |
| **Claude Desktop (MCP)** | Asking for a listing in a chat | [Setup ↓](#claude-desktop-mcp) |
| **Claude Code skill** | Listings without leaving your editor | `seerxo skill add` |
| **[Web app](https://www.seerxo.com)** | Zero install + free [Listing Readiness check](https://www.seerxo.com/audit) | Open and type |

One account, one credit pool — every channel shares it.

## Quick start

```bash
npm install -g seerxo
seerxo login     # Google sign-in in your browser; API key is saved for you
seerxo generate --product "boho macrame wall hanging" --category "Home & Living"
```

Already have a listing? Score it, fix it, and mine keywords from the same CLI:

```bash
seerxo analyze  --title "Minimalist Mug" --tags "mug,gift" --description "..."   # sourced readiness findings
seerxo optimize --title "Minimalist Mug" --tags "mug,gift" --description "..."   # guided rewrite, before/after score
seerxo keywords --seed "ceramic mug"                                             # ranked Etsy autosuggest keywords
```

(`seerxo audit` works as an alias for `analyze`.)

Many products? Put them in a file, one per line, or in a CSV with a `product` and an optional
`category` column. You get one CSV with all listings:

```bash
seerxo batch products.txt --out listings.csv
```

It costs one credit per listing, tells you how many and asks before it starts, and saves each listing at once.
In scripts, add `--yes` to start without the question.
If it stops halfway, run the same command again: saved listings are not paid for twice.

Prefer interactive? Just run `seerxo` and type your product
(add a category with `|`, e.g. `Boho bedroom wall art set | Wall Art`).
Add `--json` to any command for machine-readable output.

<details id="claude-desktop-mcp">
<summary><b>Claude Desktop (MCP) setup</b></summary>
<br/>

1. Install the CLI and sign in (`seerxo login`) as above.
2. Add the MCP server to your Claude Desktop config:

   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
   **Windows:** `%APPDATA%/Claude/claude_desktop_config.json`

   ```json
   {
     "mcpServers": {
       "seerxo": { "command": "seerxo-mcp" }
     }
   }
   ```

   Credentials are read from `~/.seerxo-mcp/config.json` (written by `seerxo login`);
   you can override with `SEERXO_EMAIL` / `SEERXO_API_KEY` env vars. The file is
   plaintext — keep it on single-user machines:
   `chmod 700 ~/.seerxo-mcp && chmod 600 ~/.seerxo-mcp/config.json`

3. Restart Claude Desktop and ask:
   *"Generate an Etsy listing for my handmade ceramic coffee mug"*

</details>

<details>
<summary><b>Claude Code skill setup</b></summary>
<br/>

The repository is also a Claude Code plugin marketplace. Install the skill and the
remote MCP server together:

```bash
claude plugin marketplace add semihbugrasezer/seerxo
claude plugin install seerxo@seerxo-marketplace
```

To test the plugin directly from a clone:

```bash
claude plugin validate .
claude --plugin-dir .
```

Or install the same skill through the Seerxo CLI:

```bash
npm install -g seerxo && seerxo login
seerxo skill add            # user-level, all projects
seerxo skill add --project  # …or current repo only
```

Restart Claude Code and ask for an Etsy listing — the skill drives the CLI for you.
Remove anytime with `seerxo skill remove`. No global install? `npx seerxo skill add`.

</details>

<details>
<summary><b>Already have an API key?</b></summary>
<br/>

```bash
seerxo configure --email you@example.com --api-key keyId.secret
```

Check state anytime with `seerxo status`; sign out with `seerxo logout`.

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
> (`etsy.com/listing/123/boho-macrame-wall-hanging`) — the product name is derived
> from it. Bare links without a slug can't be read; paste the listing title instead.

## Pricing

| | Free | Premium |
|---|---|---|
| Listing audit (`analyze`) | **Unlimited** | Unlimited |
| AI actions (generate, optimize, keywords) | **5** / month | up to **300** / month — [Upgrade →](https://www.seerxo.com/pricing) |

Both plans include every channel — CLI, Claude Desktop, Claude Code skill, and the web app.

## Support

[GitHub Issues](https://github.com/semihbugrasezer/seerxo/issues) ·
[info@seerxo.com](mailto:info@seerxo.com) · [seerxo.com](https://www.seerxo.com)

> The npm package is **`seerxo`** — the old `seerxo-mcp` package is deprecated
> (the `seerxo-mcp` *binary* still ships inside `seerxo` for Claude Desktop).

## License

MIT — see [LICENSE](LICENSE).

---

<div align="center">

Seerxo is an independent product and is not affiliated with, endorsed by, or sponsored by Etsy, Inc.

</div>

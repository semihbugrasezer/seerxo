---
name: seerxo-etsy-seo
description: Write, check and improve Etsy listings with Seerxo (MCP server or CLI). Use when a user sells on Etsy and wants a title, description or 13 tags, asks why a listing gets few views, pastes a listing for feedback, needs keyword ideas or many listings from a file, or wants help connecting Seerxo or with its quota.
---

![Seerxo Etsy SEO](https://raw.githubusercontent.com/semihbugrasezer/seerxo/main/skills/seerxo-etsy-seo/assets/seerxo-banner.svg)

# Seerxo Etsy SEO

Use Seerxo for listing output and scores. Do not hand-write a replacement listing or
invent metrics when a Seerxo tool is available. Talk to the user in their language; keep
the listing in the language Seerxo returned.

## Select the available transport

1. Prefer the Seerxo MCP tools when they are connected. The remote Streamable HTTP
   endpoint is `https://api.seerxo.com/mcp`.
2. Otherwise use the `seerxo` CLI and always request JSON output.
3. If the user asks to connect, test or authenticate the remote server, read
   [references/remote-mcp.md](references/remote-mcp.md) before answering.

Do not call a paid tool speculatively or repeat a paid call only to get other wording.
Preserve the user's product facts and return the tool result without silently adding claims, materials, measurements, or keyword volumes.

## Choose the action

| Intent | MCP tool | CLI fallback | Usage |
| --- | --- | --- | --- |
| Create a listing | `generate_etsy_seo` | `seerxo generate` | 1 AI action |
| Create many listings from a file | — | `seerxo batch products.txt --yes` | 1 AI action each; ask the user first. Prints plain text, not JSON: read the CSV it writes |
| Check an existing listing | `seerxo_analyze_listing` | `seerxo analyze` | Free |
| Rewrite weak fields | `seerxo_optimize_listing` | `seerxo optimize` | 1 AI action |
| Find keyword ideas | `seerxo_suggest_keywords` | `seerxo keywords` | 1 AI action |
| Check account usage | `seerxo_quota` | `seerxo quota` | Free |

## Collect the facts first

Seerxo writes only from what it is told, so the details decide how good the listing is.
Before a paid call, look for these in the conversation, a file or a photo the user shared:

1. what the item is and how it is made
2. material
3. size, capacity or quantity
4. color, finish or style
5. who it is for, and options such as personalization

If two or more are missing, ask for them once, in one short message, and say that they make
the listing better and that "skip" is fine. If the user skips, goes on without answering, or
asked for no questions, continue with what is there. Never fill a gap yourself. Confirm a
detail you only see in a photo, such as the material, before you use it.

Put every fact into `product_name` as one comma-separated phrase of at most 500 characters:

- weak: `ceramic mug`
- strong: `handmade stoneware mug, speckled cream glaze, 12oz, dishwasher safe, for tea lovers`

## Prepare inputs

- Keep the user's product wording and factual details intact.
- For an Etsy URL with a title slug, turn the slug into a product phrase. For a bare
  listing URL, ask for the title or listing fields; Etsy blocks reliable server-side
  listing fetches.
- For an audit, provide at least one of `title`, `tags`, or `description`.
  `product_name` alone is not a listing to audit.
- Infer a category only when obvious, such as mug → `Home & Living`, ring → `Jewelry`,
  shirt → `Clothing`, sticker → `Craft Supplies`, or wedding item → `Weddings`.

## Generate a listing

Call `generate_etsy_seo` with `product_name` and optional `category`.

CLI fallback:

```bash
seerxo generate --product "handmade ceramic coffee mug, speckled glaze, 12oz" --category "Home & Living" --json
```

Present copy-paste-ready blocks in this order:

1. **Title** — one line, at most 140 characters.
2. **Alternative titles** — include them when returned.
3. **Tags (13)** — one comma-separated line; confirm every tag is at most 20 characters.
4. **Description** — return the complete text.
5. **Attributes**, **features**, **target keywords**, **shipping tip**, and **cross-sell**
   — include only fields returned by Seerxo.
6. **AI actions remaining** — summarize `usage.remaining` and `usage.limit`.
7. **Questions** — when `missing_details` is not empty, ask the user these questions. They are
   not part of the listing. With the answers a new listing is fuller, but it uses 1 more AI
   action: say so and ask first.

Do not add, drop, deduplicate, or rewrite tags after generation.

Then compare the listing with the user's facts. Name each claim they did not make and each
fact that is missing, in one line, and let them decide. If nothing stands out, ask them only
to read it once before publishing. When facts were skipped earlier, name the one that would
help most.

## Audit an existing listing

Call `seerxo_analyze_listing` with the listing fields the user supplied. This audit is
rule-based, free, and does not consume an AI action.

CLI fallback:

```bash
seerxo analyze --title "Speckled Ceramic Coffee Mug" --tags "handmade mug,ceramic cup" --description "..." --json
```

Present:

- canonical `overallScore` out of 100, `scoringVersion`, and the title, tags, description, and completeness readiness scores;
- weak points in severity order as `reason → fix`, with each finding's source;
- missing keywords without inventing search volume;
- tag use as `used/13`, followed by duplicates, broad tags, and overlong tags;
- returned limitations, including that readiness does not predict rank, traffic, conversion, or sales.

Treat `seoScore` only as a deprecated compatibility alias for `overallScore`.

If no weak points are returned, say the listing passed the audit; do not manufacture work.
A high score means the listing follows the rules. It does not mean that the text is good or
that photos, price and reviews are fine, so say so when the user asks why sales are low.

End with the one or two fixes that matter most, and offer a rewrite together with its cost
of 1 AI action. Do not start it unasked.

## Optimize weak fields

Use `seerxo_optimize_listing` only when the user asks for a rewrite. Pass `mode` when the
request targets one field: `title_only`, `description_only`, or `tags_only`; otherwise use
`full`.

CLI fallback:

```bash
seerxo optimize --title "..." --tags "a,b,c" --description "..." --mode full --json
```

Pass the complete current text, because facts that are not in it are lost. If the user gives
new facts, add them to the description you pass.

Show the before/after score, resolved and unresolved finding IDs, then the rewritten
copy-paste-ready fields. If `fallback` is true, explain that Seerxo kept the original
because the rewrite did not improve the score.

## Research keywords

Call `seerxo_suggest_keywords` with `seed`. Also pass the existing title, tags, or
description when available so the result can mark terms already used.

CLI fallback:

```bash
seerxo keywords --seed "ceramic mug" --json
```

Present keywords in `demandRank` order with their placement recommendation and whether
they already appear in the listing. Treat rankings as relative Etsy autocomplete demand;
never claim an absolute search-volume number.

## Handle authentication and quota

- Remote discovery and `seerxo_analyze_listing` work without authentication.
- Generation, optimization, keyword research, and quota require Seerxo authentication.
  Prefer the connector's OAuth flow; use an API key Bearer credential only for CLI,
  Inspector, or clients that explicitly support static secrets.
- Never print, log, or place an API key in a query parameter or user-visible URL.
- Use the product term **AI actions**: Free includes 5 per month and Premium includes up
  to 300 per month; audits remain free on both plans.

## Fix common errors

- `command not found: seerxo` → run `npm install -g seerxo`.
- OAuth sign-in failed → reconnect the connector and approve the requested scopes.
- Missing or invalid CLI API key → run `seerxo login`, then retry; inspect with `seerxo status`.
- Monthly or daily limit reached → do not retry the paid action; show the returned usage
  and point to `https://www.seerxo.com/pricing`.
- MCP connection failure → run the Inspector checks in
  [references/remote-mcp.md](references/remote-mcp.md).
- Invalid optimize mode → use `full`, `title_only`, `description_only`, or `tags_only`.

## Process multiple listings

For three or more products with the CLI, use `seerxo batch`: it takes a text file with one
product per line or a CSV with a `product` column, and a run that stopped can be continued
without paying twice. Check the first two or three rows for missing facts before you start.

Otherwise run one action per listing and keep each result under its own heading. Confirm
the count before running multiple paid actions; audits can run freely, subject to rate limits.

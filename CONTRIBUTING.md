# Contributing

Thank you for helping. Bug reports, small fixes and clearer docs are all welcome.

## Before you start

- For a bug or an idea, [open an issue](https://github.com/semihbugrasezer/seerxo/issues/new/choose) first when the change is more than a few lines.
- Report security problems by email, as described in [SECURITY.md](SECURITY.md).

This repository holds the command line tool, the local MCP server and the Claude Code skill. The service that
writes and scores listings is separate, so report poor listings as an issue.

## Set up

You need Node.js 18 or newer.

```bash
git clone https://github.com/semihbugrasezer/seerxo.git
cd seerxo
npm install
npm test
npm run lint
npm run build
node bin/seerxo.js --help
```

## Pull requests

- Keep one change per pull request, and add a test when behavior changes.
- Command output, tool schemas, config files and exit codes are used by scripts. Do not break them.
- While the MCP server runs, stdout carries only protocol messages. Write diagnostics to stderr.
- Start the title with a type such as `fix:`, `feat:` or `docs:`. Releases are made from it.

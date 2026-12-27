// Help texts. `seerxo --help` lists the commands, `seerxo <command> --help` explains one.
const GROUPS = [
  ["Account", {
    login: ["Sign in with your browser", "seerxo login [--email you@example.com] [--host https://api.seerxo.com]"],
    logout: ["Remove the saved sign-in from this computer", "seerxo logout"],
    status: ["Show who is signed in", "seerxo status"],
    quota: ["Show the credits you have left", "seerxo quota"],
    configure: ["Set the email and API key by hand", "seerxo configure [--email you@example.com] [--api-key keyId.secret]"],
  }],
  ["Listings", {
    generate: ["Write a title, description and 13 tags (1 credit)",
      'seerxo generate --product "..." [--category "..."] [--json]',
      'seerxo generate --product "ceramic mug, speckled cream glaze, 12oz, for tea lovers"'],
    batch: ["Write a listing for every product in a file (1 credit each)",
      'seerxo batch products.txt [--out listings.csv] [--category "..."] [--yes]',
      "seerxo batch products.txt --out listings.csv"],
    analyze: ["Score a listing and show what to fix (free)",
      'seerxo analyze --title "..." [--tags "a,b,c"] [--description "..."] [--product "..."] [--json]',
      'seerxo analyze --title "Handmade Ceramic Mug" --tags "ceramic mug,coffee mug"'],
    optimize: ["Rewrite a listing to fix its weak points (1 credit)",
      'seerxo optimize --title "..." [--tags "a,b,c"] [--description "..."] [--product "..."]\n                  [--mode full|title_only|description_only|tags_only] [--json]',
      'seerxo optimize --title "Handmade Ceramic Mug" --mode title_only'],
    keywords: ["Find what Etsy shoppers search for (1 credit)",
      'seerxo keywords --seed "..." [--title "..."] [--tags "a,b,c"] [--json]',
      'seerxo keywords --seed "ceramic mug"'],
  }],
  ["Setup", {
    skill: ["Add the Seerxo skill to Claude Code", "seerxo skill add|remove|path [--project]"],
    update: ["Install the latest version", "seerxo update"],
  }],
];
const COMMANDS = Object.assign({}, ...GROUPS.map(([, commands]) => commands));
const ALIASES = { upgrade: "update" };

export const usageText = (version) =>
  `seerxo ${version}: Etsy listings from your terminal\n\nCommands:\n` +
  GROUPS.map(([name, commands]) =>
    `\n  ${name}\n` +
    Object.entries(commands).map(([command, [summary]]) => `    ${command.padEnd(11)}${summary}\n`).join(""),
  ).join("") +
  '\nStart here:\n  seerxo login\n  seerxo generate --product "ceramic mug, speckled cream glaze, 12oz"\n' +
  "\nOptions of one command:  seerxo <command> --help\n" +
  "Interactive mode:        seerxo\n" +
  "MCP server:              seerxo-mcp\n" +
  "Docs:                    https://www.seerxo.com/docs\n";

/** Help for one command, or null when there is no such command. */
export const commandHelp = (command) => {
  const entry = Object.hasOwn(COMMANDS, ALIASES[command] || command) && COMMANDS[ALIASES[command] || command];
  if (!entry) return null;
  const [summary, usage, example] = entry;
  return `${summary}\n\nUsage:\n  ${usage}\n${example ? `\nExample:\n  ${example}\n` : ""}`;
};

const distance = (a, b) => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
};

/** The command that was probably meant, or null. */
export const closestCommand = (typed) => {
  const [best] = Object.keys(COMMANDS)
    .map((command) => ({ command, away: distance(typed, command) }))
    .sort((a, b) => a.away - b.away);
  return best.away <= 2 && best.away < typed.length ? best.command : null;
};

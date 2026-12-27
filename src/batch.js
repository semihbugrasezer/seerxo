// `seerxo batch`: listings for a whole file of products, written to one CSV. No network code here, so it can be tested.

const COLUMNS = ["product", "category", "title", "description", "tags", "alternative_titles"];

const CUT_OFF = "ends in the middle of a listing. Delete that last, incomplete row, then run the command again.";

/** Rows of a CSV file: quotes, quoted line breaks, comma or semicolon (spreadsheets in many countries use it). */
export function parseCsv(text, { strict = false } = {}) {
  const source = String(text).replace(/^\uFEFF/, "");
  const firstLine = source.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, "");
  const separator = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      rows.push([...row, cell.replace(/\r$/, "")]);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (quoted && strict) throw new Error(CUT_OFF);
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((cells) => cells.some((value) => value.trim()));
}

/**
 * Products of a file: a CSV with a "product" column (and "category" if you like), or plain text with one per line.
 * The same product twice is written once.
 */
export function readProducts(text, defaultCategory = "") {
  const rows = parseCsv(text);
  const header = (rows[0] || []).map((name) => name.trim().toLowerCase());
  const productColumn = header.indexOf("product");
  const categoryColumn = header.indexOf("category");
  const products =
    productColumn === -1
      ? String(text)
          .replace(/^\uFEFF/, "")
          .split(/\r?\n/)
          .map((line) => ({ product: line, category: "" }))
      : rows.slice(1).map((cells) => ({
          product: cells[productColumn] || "",
          category: categoryColumn === -1 ? "" : cells[categoryColumn] || "",
        }));
  const seen = new Set();
  return products
    .map(({ product, category }) => ({
      product: product.trim().replace(/\s+/g, " "),
      category: category.trim() || defaultCategory,
    }))
    .filter(({ product }) => product && !seen.has(product) && seen.add(product));
}

const csvLine = (values) =>
  `${values.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")}\n`;

export const CSV_HEADER = csvLine(COLUMNS);

export const listingLine = ({ product, category }, listing) =>
  csvLine([
    product,
    category,
    listing.title,
    listing.description,
    (listing.tags || []).join(","),
    (listing.title_alternatives || []).join(" | "),
  ]);

/** Products that an earlier run already wrote. Throws when the file is something else, so that it is not added to. */
export function writtenProducts(text) {
  if (!String(text).trim()) return new Set();
  const [header, ...rows] = parseCsv(text, { strict: true });
  if (header.join() !== COLUMNS.join()) throw new Error("is not a file that seerxo batch wrote. Choose another name with --out.");
  if (rows.some((cells) => cells.length !== COLUMNS.length)) throw new Error(CUT_OFF);
  return new Set(rows.map((cells) => cells[0]));
}

// Every other product would fail the same way: no credits or too many requests, signed out, or no access.
const stopsAll = (error) => [401, 403, 429].includes(error.status);

/**
 * One product after the other; each listing is saved before the next one starts, because it has been paid for.
 * A product that cannot be written is skipped. Two unexpected failures in a row end the run.
 */
export async function runBatch(products, { generate, save, report }) {
  let written = 0;
  let failed = 0;
  let inARow = 0;
  for (const [index, item] of products.entries()) {
    let listing;
    try {
      listing = await generate(item);
    } catch (error) {
      failed += 1;
      report({ index, item, error });
      inARow = error.status === 400 ? 0 : inARow + 1;
      if (stopsAll(error) || inARow === 2) return { written, failed, stopped: true };
      continue;
    }
    inARow = 0;
    await save(listingLine(item, listing));
    written += 1;
    report({ index, item, listing });
  }
  return { written, failed, stopped: false };
}

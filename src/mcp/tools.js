const LISTING_INPUT_PROPERTIES = {
  title: { type: 'string', description: 'The listing title, exactly as it appears on Etsy.' },
  description: { type: 'string', description: 'The listing description.' },
  tags: {
    type: 'array',
    items: { type: 'string' },
    description: 'The listing tags (up to 13).',
  },
  product_name: {
    type: 'string',
    description: 'What the product is (e.g. "handmade ceramic coffee mug"). Improves keyword-coverage checks.',
  },
  url: {
    type: 'string',
    description:
      'Optional Etsy listing URL. A URL alone is NOT enough — Etsy blocks server-side fetching, so always pass the listing fields you can see. The URL adds the product name from its slug.',
  },
};

const STRING_ARRAY_SCHEMA = {
  type: 'array',
  items: { type: 'string' },
};

const SUB_SCORES_SCHEMA = {
  type: 'object',
  description: 'Listing Readiness scores from 0 to 100 for each supported listing area.',
  properties: {
    title: { type: 'number', description: 'Title readiness from 0 to 100.' },
    tags: { type: 'number', description: 'Tag readiness from 0 to 100.' },
    description: { type: 'number', description: 'Description readiness from 0 to 100.' },
    completeness: { type: 'number', description: 'Listing completeness score from 0 to 100.' },
  },
  required: ['title', 'tags', 'description', 'completeness'],
};

const SOURCE_EVIDENCE_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    source: { type: 'string' },
    title: { type: 'string' },
    url: { type: 'string', format: 'uri' },
  },
  required: ['id', 'source', 'title', 'url'],
};

const WEAK_POINT_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Stable identifier for the failed readiness check.' },
    ruleId: { type: 'string', description: 'Versioned deterministic rule identifier.' },
    field: { type: 'string', description: 'Listing field that needs improvement.' },
    severity: { type: 'string', enum: ['high', 'medium', 'low'], description: 'Priority of the finding.' },
    reason: { type: 'string', description: 'Human-readable explanation of the finding.' },
    explanation: { type: 'string', description: 'Why the deterministic check failed.' },
    fix: { type: 'string', description: 'Concrete action that resolves the finding.' },
    source: SOURCE_EVIDENCE_SCHEMA,
  },
  required: ['id', 'ruleId', 'field', 'severity', 'reason', 'explanation', 'fix', 'source'],
};

const AUDIT_OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    scoringVersion: { type: 'string', description: 'Version of the readiness rubric.' },
    scoreType: { type: 'string', const: 'listing_readiness' },
    overallScore: { type: 'number', description: 'Deterministic Listing Readiness score from 0 to 100; not a rank or sales prediction.' },
    evaluatedAt: { type: 'string', format: 'date-time' },
    evidence: { type: 'array', items: SOURCE_EVIDENCE_SCHEMA },
    limitations: { ...STRING_ARRAY_SCHEMA, description: 'What the submitted-field audit cannot measure or predict.' },
    seoScore: { type: 'number', deprecated: true, description: 'Compatibility alias for overallScore.' },
    subScores: SUB_SCORES_SCHEMA,
    weakPoints: { type: 'array', items: WEAK_POINT_SCHEMA, description: 'Ranked, sourced readiness findings and fixes.' },
    missingKeywords: { ...STRING_ARRAY_SCHEMA, description: 'Product keywords missing from the listing.' },
    tagUtilization: {
      type: 'object',
      description: 'How effectively the 13 Etsy tag slots are used.',
      properties: {
        used: { type: 'number', description: 'Number of tag slots currently used.' },
        max: { type: 'number', description: 'Maximum Etsy tag slots available.' },
        duplicates: { ...STRING_ARRAY_SCHEMA, description: 'Duplicate tags.' },
        tooBroad: { ...STRING_ARRAY_SCHEMA, description: 'Single-word tags that are too broad.' },
        overLong: { ...STRING_ARRAY_SCHEMA, description: 'Tags longer than Etsy allows.' },
      },
      required: ['used', 'max', 'duplicates', 'tooBroad', 'overLong'],
    },
  },
  required: ['scoringVersion', 'scoreType', 'overallScore', 'evaluatedAt', 'evidence', 'limitations', 'seoScore', 'subScores', 'weakPoints', 'missingKeywords', 'tagUtilization'],
};

const LISTING_OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Etsy listing title draft.' },
    description: { type: 'string', description: 'Etsy listing description draft.' },
    tags: { ...STRING_ARRAY_SCHEMA, description: 'Etsy listing tag drafts.' },
  },
  required: ['title', 'description', 'tags'],
};

const GENERATED_LISTING_SCHEMA = {
  ...LISTING_OUTPUT_SCHEMA,
  properties: {
    ...LISTING_OUTPUT_SCHEMA.properties,
    title_alternatives: { ...STRING_ARRAY_SCHEMA, description: 'Other titles to try.' },
    features: { ...STRING_ARRAY_SCHEMA, description: 'Short selling points.' },
    target_keywords: { ...STRING_ARRAY_SCHEMA, description: 'Searches the listing is written for.' },
    suggested_attributes: { type: ['object', 'null'], description: 'Values for the Etsy attributes. Empty when the product text does not say.' },
    cross_sell: { type: 'string', description: 'A product that goes well with it.' },
    shipping_tip: { type: 'string', description: 'Shipping advice.' },
    missing_details: { ...STRING_ARRAY_SCHEMA, description: 'Questions for the seller about facts buyers need that product_name did not give. Not part of the listing.' },
  },
};

const GENERATE_TOOL = {
  name: 'generate_etsy_seo',
  title: 'Generate Etsy SEO Listing',
  description: 'Write a complete Etsy listing: title, other titles to try, description, 13 tags, selling points and Etsy attributes. Uses 1 AI action. Only facts in product_name are used, so ask the seller for material, size, color or style, and who it is for when they are missing.',
  inputSchema: {
    type: 'object',
    properties: {
      product_name: {
        type: 'string',
        description: 'What the product is, with every detail the seller gave, e.g. "ceramic coffee mug, stoneware, speckled cream glaze, 12oz, for tea lovers". At most 500 characters.',
      },
      category: {
        type: 'string',
        description: 'Optional Etsy category (for example, "Home & Living").',
      },
    },
    required: ['product_name'],
  },
  outputSchema: GENERATED_LISTING_SCHEMA,
  annotations: {
    title: 'Generate Etsy SEO Listing',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
  },
};

const QUOTA_TOOL = {
  name: 'seerxo_quota',
  title: 'Check Seerxo Quota',
  description: 'Use this when the user asks how many Seerxo credits remain. Returns the authenticated account\'s monthly usage and remaining quota without consuming a credit.',
  inputSchema: { type: 'object', properties: {}, required: [] },
  outputSchema: {
    type: 'object',
    properties: {
      current: { type: 'number', description: 'Generations used this month.' },
      limit: { type: 'number', description: 'Monthly generation limit.' },
      remaining: { type: 'number', description: 'AI actions left: this month plus purchased credits.' },
      purchased: { type: 'number', description: 'Purchased credits left, when there are any.' },
      tier: { type: 'string', description: 'Seerxo account tier.' },
      usageByChannel: { type: 'object', description: 'Usage grouped by MCP and web.' },
    },
    required: ['current', 'limit', 'remaining', 'tier', 'usageByChannel'],
  },
  annotations: {
    title: 'Check Seerxo Quota',
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
};

export const LISTING_TOOLS = [
  {
    name: 'seerxo_suggest_keywords',
    title: 'Suggest Etsy Keywords',
    description:
      'Get ranked Etsy keyword suggestions for a product or seed phrase, sampled from Etsy\'s own search autocomplete (relative demand rank, never fabricated volumes). Each keyword comes with a placement recommendation (title / tags / description) and whether the listing already uses it. Pass the listing fields too when you have them for better placement advice.',
    inputSchema: {
      type: 'object',
      properties: {
        seed: { type: 'string', description: 'Seed phrase to expand (e.g. "ceramic mug"). Falls back to product_name or title.' },
        ...LISTING_INPUT_PROPERTIES,
      },
      required: [],
    },
    outputSchema: {
      type: 'object',
      properties: {
        seed: { type: 'string', description: 'Normalized seed phrase used for suggestions.' },
        confidence: { type: 'string', enum: ['medium', 'low'], description: 'Confidence in the available suggestions.' },
        keywords: {
          type: 'array',
          description: 'Keyword suggestions in Etsy autosuggest demand order.',
          items: {
            type: 'object',
            properties: {
              keyword: { type: 'string', description: 'Suggested keyword phrase.' },
              demandRank: { type: 'number', description: 'Relative rank from Etsy autosuggest.' },
              placement: { type: 'string', enum: ['title', 'tags', 'description'], description: 'Recommended listing placement.' },
              inListing: { type: 'boolean', description: 'Whether the listing already contains the keyword.' },
            },
            required: ['keyword', 'demandRank', 'placement', 'inListing'],
          },
        },
        source: { type: 'string', description: 'Source used for keyword suggestions.' },
      },
      required: ['seed', 'confidence', 'keywords', 'source'],
    },
    annotations: {
      title: 'Suggest Etsy Keywords',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  {
    name: 'seerxo_analyze_listing',
    title: 'Check Etsy Listing Readiness',
    description:
      'Check an existing Etsy listing against a versioned deterministic readiness rubric. Returns sourced findings, per-field readiness scores, explicit limitations, missing product terms, and tag-slot utilization. It does not predict rank, traffic, conversion, or sales. Call it with whatever listing fields are available; at least one is required.',
    inputSchema: { type: 'object', properties: LISTING_INPUT_PROPERTIES, required: [] },
    outputSchema: AUDIT_OUTPUT_SCHEMA,
    annotations: {
      title: 'Check Etsy Listing Readiness',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  {
    name: 'seerxo_optimize_listing',
    title: 'Apply Guided Listing Fixes',
    description:
      'Rewrite an Etsy listing to address sourced readiness findings, with complete before/after audits. Etsy limits (140-char title, 13 tags, 20 chars per tag) are enforced server-side and a rewrite that lowers the deterministic readiness score is rejected. Provide the current listing fields.',
    inputSchema: {
      type: 'object',
      properties: {
        ...LISTING_INPUT_PROPERTIES,
        mode: {
          type: 'string',
          enum: ['full', 'title_only', 'description_only', 'tags_only'],
          description: 'Which field(s) to rewrite. Defaults to "full" (title + description + tags). Use a single-field mode to rewrite just that field and leave the rest untouched.',
        },
      },
      required: [],
    },
    outputSchema: {
      type: 'object',
      properties: {
        before: AUDIT_OUTPUT_SCHEMA,
        optimized: LISTING_OUTPUT_SCHEMA,
        after: AUDIT_OUTPUT_SCHEMA,
        resolved: { ...STRING_ARRAY_SCHEMA, description: 'Finding IDs resolved by the rewrite.' },
        unresolved: { ...STRING_ARRAY_SCHEMA, description: 'Finding IDs still present after the rewrite.' },
        diff: { type: 'object', description: 'Before and after values for each listing field.' },
        fallback: { type: 'boolean', description: 'Whether the original listing was kept to prevent a score regression.' },
        mode: { type: 'string', enum: ['full', 'title_only', 'description_only', 'tags_only'], description: 'Optimization mode that was applied.' },
      },
      required: ['before', 'optimized', 'after', 'resolved', 'unresolved', 'diff', 'fallback', 'mode'],
    },
    annotations: {
      title: 'Apply Guided Listing Fixes',
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
];

export const MCP_TOOLS = [GENERATE_TOOL, ...LISTING_TOOLS, QUOTA_TOOL];

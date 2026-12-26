export const REPO = "https://github.com/rifatbond007/second-brain";

export const TABS = [
  ["/how-it-works", "How it works"],
  ["/platforms", "Platforms"],
  ["/pricing", "Pricing"],
  ["/blog", "Blog"],
  ["/developers", "Developers"],
] as const;

export const DOCS = [
  ["Get started", [["/docs", "Introduction"], ["/docs/install", "Install"], ["/docs/quickstart", "API quickstart"]]],
  ["Reference", [["/docs/api", "API reference"], ["/docs/agents", "Agents and scoring"], ["/docs/errors", "Errors and retries"]]],
] as const;

/** Planned prices in Bangladeshi taka. Change them here; every page reads this list.
 *  `quarterly` is the price per month when three months are paid together. */
export const PLANS = [
  { name: "Free", monthly: 0, quarterly: 0, text: "Enough to see where you stand.", cvs: 2, reports: 5 },
  { name: "Plus", monthly: 299, quarterly: 249, text: "For an active job search.", cvs: 10, reports: 40 },
  { name: "Pro", monthly: 699, quarterly: 599, text: "For applying to many different roles.", cvs: 40, reports: 150 },
];

export const taka = (amount: number) => `৳${amount.toLocaleString("en-IN")}`;

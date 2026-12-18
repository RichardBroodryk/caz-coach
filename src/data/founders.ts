/**
 * The founders' wall. Add a founder only if they opted in at checkout.
 * First name + club only — never children's details.
 * Example: { name: "Sam", club: "Bath RFC U10s", country: "England" },
 */
export type Founder = { name: string; club?: string; country?: string };

export const FOUNDERS: Founder[] = [];

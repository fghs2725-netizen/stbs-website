/**
 * The client list the invoice editor offers while the owner types a company name.
 *
 * Saved clients are only part of the story: most bills were typed straight onto an invoice and were
 * never saved as a client. So the list is built from past invoices too (newest first, since the
 * latest bill holds the current address and GSTIN), then saved clients, then quotations. Two records
 * are the same client when their names match after case and spacing are ignored; a later record only
 * fills fields the earlier one left blank.
 */
import { emptyParty, type InvoiceParty } from "./invoice-model";

export type ClientSuggestion = InvoiceParty & { key: string };

const FIELDS: (keyof InvoiceParty)[] = ["companyName", "contactPerson", "addressLine1", "addressLine2", "city", "state", "pinCode", "phone", "email", "gstin"];

export const clientKey = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

/** Merges the sources in the order given: the first source to name a client sets its details. */
export function mergeClientSuggestions(...sources: Partial<InvoiceParty>[][]): ClientSuggestion[] {
  const out = new Map<string, ClientSuggestion>();
  for (const source of sources) {
    for (const row of source) {
      const key = clientKey(row.companyName ?? "");
      if (!key) continue;
      const have = out.get(key);
      if (!have) {
        const next = { ...emptyParty(), key } as ClientSuggestion;
        for (const f of FIELDS) next[f] = (row[f] ?? "").trim();
        next.companyName = (row.companyName ?? "").trim().replace(/\s+/g, " ");
        out.set(key, next);
        continue;
      }
      for (const f of FIELDS) if (!have[f] && row[f]?.trim()) have[f] = row[f]!.trim();
    }
  }
  return [...out.values()];
}

/**
 * The clients to show for what has been typed: names that start with it first, then names with a
 * word starting with it ("elec" finds "Jain Electroplast"), then any other match on the name, the
 * contact person, phone or GSTIN. An empty box shows the most recent clients.
 */
export function matchClients(list: ClientSuggestion[], typed: string, limit = 8): ClientSuggestion[] {
  const t = clientKey(typed);
  if (!t) return list.slice(0, limit);
  const rank = (c: ClientSuggestion) => {
    const name = c.key;
    if (name.startsWith(t)) return 0;
    if (name.split(" ").some((w) => w.startsWith(t))) return 1;
    if (name.includes(t)) return 2;
    const digits = t.replace(/\D/g, "");
    if (c.contactPerson.toLowerCase().includes(t) || c.gstin.toLowerCase().includes(t) || (digits.length >= 4 && c.phone.replace(/\D/g, "").includes(digits))) return 3;
    return -1;
  };
  return list
    .map((c, i) => ({ c, i, r: rank(c) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.c);
}

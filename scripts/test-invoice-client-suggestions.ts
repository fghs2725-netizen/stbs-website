import assert from "node:assert/strict";
import { matchClients, mergeClientSuggestions } from "../components/invoice/client-suggestions";

let passed = 0;
const check = (label: string, fn: () => void) => { fn(); passed++; console.log(`  ok  ${label}`); };

const list = mergeClientSuggestions(
  // past invoices, newest first
  [
    { companyName: "Jain Electroplast Pvt Ltd", city: "Sonipat", state: "Haryana", gstin: "06AABCJ1234K1Z5" },
    { companyName: "  jain   electroplast pvt ltd ", city: "Old City", phone: "9812345678" },
    { companyName: "Kundli Industries", state: "Haryana" },
    { companyName: "" },
  ],
  // saved clients
  [{ companyName: "Rai Farms", contactPerson: "Sunil Jain", phone: "98111 22233" }],
);

check("one entry per client, spacing and case ignored", () => assert.equal(list.length, 3));
check("newest bill sets the details", () => assert.equal(list[0].city, "Sonipat"));
check("an older bill fills only blank fields", () => assert.equal(list[0].phone, "9812345678"));
check("typing 'jain' offers Jain Electroplast first", () => assert.equal(matchClients(list, "jain")[0].companyName, "Jain Electroplast Pvt Ltd"));
check("a word in the middle matches ('elec')", () => assert.equal(matchClients(list, "elec")[0].companyName, "Jain Electroplast Pvt Ltd"));
check("contact person matches after names", () => assert.deepEqual(matchClients(list, "jain").map((c) => c.companyName), ["Jain Electroplast Pvt Ltd", "Rai Farms"]));
check("phone digits match", () => assert.equal(matchClients(list, "1122233")[0].companyName, "Rai Farms"));
check("no match gives nothing", () => assert.equal(matchClients(list, "zzz").length, 0));
check("empty box shows recent clients", () => assert.equal(matchClients(list, "").length, 3));
console.log(`\n${passed} checks passed`);

"use client";
/**
 * The company-name box of the invoice editor. As the owner types, earlier clients are offered;
 * picking one fills the whole client block (address, state, phone, GSTIN) in one go. Typing a name
 * that is not on the list is still fine: it is a new client.
 */
import { useId, useMemo, useState } from "react";
import { matchClients, type ClientSuggestion } from "../client-suggestions";
import "./client-picker.css";

export function ClientNameField({ value, clients, onChange, onPick }: {
  value: string;
  clients: ClientSuggestion[];
  onChange: (value: string) => void;
  onPick: (client: ClientSuggestion) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const matches = useMemo(() => matchClients(clients, value), [clients, value]);
  // Nothing to offer once the box already holds exactly the one client it would suggest.
  const settled = matches.length === 1 && matches[0].companyName.toLowerCase() === value.trim().toLowerCase();
  const showList = open && matches.length > 0 && !settled;

  const pick = (c: ClientSuggestion) => { onPick(c); setOpen(false); };

  return (
    <div className="inv-combo mt-1">
      <input
        className="a-input"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={clients.length ? "Type to find a past client" : undefined}
        value={value}
        onFocus={() => { setOpen(true); setActive(0); }}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0); }}
        onKeyDown={(e) => {
          if (!showList) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % matches.length); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + matches.length) % matches.length); }
          else if (e.key === "Enter") { e.preventDefault(); pick(matches[active]); }
          else if (e.key === "Escape") { e.stopPropagation(); setOpen(false); }
        }}
      />
      {showList && (
        <ul id={listId} role="listbox" aria-label="Past clients" className="inv-suggest">
          {matches.map((c, i) => (
            <li
              key={c.key}
              role="option"
              aria-selected={i === active}
              data-active={i === active || undefined}
              onMouseDown={(e) => { e.preventDefault(); pick(c); }}
              onMouseEnter={() => setActive(i)}
            >
              <b>{c.companyName}</b>
              <small>{[c.city, c.state, c.gstin && `GSTIN ${c.gstin}`].filter(Boolean).join(" · ") || "Past client"}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

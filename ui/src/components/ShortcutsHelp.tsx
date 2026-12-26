import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { bind, comboLabel } from "../lib/hotkeys";
import { holdInert, restoreFocus } from "../lib/inert";
import { type KeyId, keysOf } from "../lib/keymap";
import { namespaceKeys } from "../state/nav";
import { helpOpen, setHelpOpen } from "../state/ui";
import { Icon } from "./Icon";

/**
 * Keys as written in the sheet: combos separated by spaces (`mod+k`, `shift+g`), `|` between alternatives,
 * `…` for a range, `hold:mod` for a key that is held — and `@logs.wrap` for the keys of a command, as the settings
 * have them: all of them in a row about that one command, the first of each in a row of several.
 */
interface ShortcutRow {
  keys: string;
  text: string;
}

interface ShortcutGroup {
  title: string;
  rows: ShortcutRow[];
}

export const SHORTCUTS: ShortcutGroup[] = [
  {
    title: "Anywhere",
    rows: [
      { keys: "@app.palette", text: "Command palette: resources, clusters, namespaces, actions" },
      { keys: "@app.command", text: "k9s command: :po, :deploy payments, :ns kube-system, :ctx prod" },
      { keys: "@app.clusters | @app.namespaces", text: "Clusters / namespaces" },
      { keys: "mod+1 … mod+9", text: "Resource of the sidebar, counted top to bottom" },
      { keys: "@nav.back | @nav.forward", text: "Back / forward" },
      { keys: "@app.next-area | @app.previous-area", text: "Next / previous area: sidebar, table, details, dock" },
      { keys: "@app.zoom-in | @app.zoom-out | @app.zoom-reset", text: "Zoom in / out / back to 100% (the app opens at it next time)" },
      { keys: "hold:mod", text: "Show the keys of what is on screen" },
      { keys: "@app.help", text: "This sheet" },
      { keys: "@app.settings", text: "Settings" },
    ],
  },
  {
    title: "Table",
    rows: [
      { keys: "@table.down @table.up | arrowdown arrowup", text: "Next / previous row" },
      { keys: "@table.first @table.last | pageup pagedown", text: "First / last row, page up / down" },
      { keys: "@table.filter | @table.filter-anywhere", text: "Filter: foo !bar app=web" },
      { keys: "arrowup", text: `In the filter: the filters used lately (${comboLabel("shift+backspace")} forgets the one picked)` },
      { keys: "enter", text: "Details" },
      { keys: "space | mod+a", text: "Mark the row (and go down) / mark all shown" },
      { keys: "@table.mark-down @table.mark-up | shift+arrowdown shift+arrowup", text: "Mark the rows on the way (⇧-click too); going back unmarks them" },
      { keys: "shift+pagedown shift+pageup | shift+home shift+end", text: "Mark a page down / up, or up to the first / last row" },
      { keys: "hold:alt", text: "Click a cell: copy its text (the cell a click would copy is highlighted)" },
      { keys: "@table.sort-name | @table.sort-age", text: "Sort by name / age; again: the other way" },
      { keys: "0 | 1 … 9", text: "All namespaces / a namespace on its number key" },
      { keys: "alt+1 … alt+9 | alt+0", text: `Hide or show a cluster's rows / show all (${comboLabel("mod")}-click its chip: only its rows)` },
      { keys: "shift+f10 | contextmenu", text: "Actions menu of the selection, as a right-click opens it" },
      { keys: "escape", text: "Close the details, clear marks, clear the filter — one at a time" },
    ],
  },
  {
    title: "Actions",
    rows: [
      { keys: "@action.shell | @action.attach", text: "Shell in the pod / attach to it" },
      { keys: "@action.node-shell", text: "Shell on the node" },
      { keys: "@action.port-forward", text: "Port-forward (a pod, service or workload)" },
      { keys: "@action.restart | @action.scale", text: "Restart / scale" },
      { keys: "@action.delete", text: "Delete" },
      { keys: "@action.copy-name", text: "Copy names" },
      { keys: "@tab.compare | @action.compare-pin", text: "Compare the marked rows / pin an object to compare others with" },
      { keys: "mod+enter | escape", text: "Confirm / cancel the dialog" },
    ],
  },
  {
    title: "Details",
    rows: [
      { keys: "@tab.overview @tab.relations @tab.logs @tab.events @tab.yaml @tab.compare", text: "Overview / Relations / Logs / Events / YAML / Compare" },
      { keys: "@details.full", text: "Full view — and back (Esc too)" },
      { keys: "@details.down @details.up | @details.top @details.bottom | space", text: "Scroll, in full view or with focus in the panel (logs: move the cursor)" },
      { keys: "@yaml.find", text: "Find in the YAML" },
      { keys: "@yaml.next-match @yaml.previous-match", text: "Next / previous match in the YAML" },
      { keys: "@diff.next-change @diff.previous-change", text: "Compare: next / previous difference" },
    ],
  },
  {
    title: "Logs",
    rows: [
      { keys: "@logs.find", text: "Filter the lines, or find in them" },
      { keys: "@logs.down @logs.up | arrowdown arrowup", text: "Move the cursor a line (up from the first: earlier lines are read)" },
      { keys: "@logs.pick-down @logs.pick-up", text: "Pick the lines on the way (⇧-click too)" },
      { keys: "@logs.first | @logs.last", text: "The first line / the last, following new ones" },
      { keys: "escape", text: "Let go of the lines picked, then of the cursor" },
      { keys: "@logs.next-match @logs.previous-match", text: "Next / previous match (without a query: warning or error)" },
      { keys: "@logs.previous-problem | @logs.next-problem", text: "Previous / next warning or error" },
      { keys: "@logs.pause", text: "Pause — and resume (new lines wait meanwhile)" },
      { keys: "@logs.expand | enter", text: "Expand the cursor's line: its fields, time, source" },
      { keys: "@logs.copy", text: "Copy the lines picked, or the cursor's" },
      { keys: "@logs.wrap @logs.timestamps @logs.pretty @logs.histogram", text: "Wrap / timestamps / pretty (JSON, logfmt) / histogram" },
      { keys: "@logs.previous-containers", text: "The previous containers' logs (crashed ones)" },
      { keys: "@logs.save", text: "Save the lines shown to a file" },
      { keys: "alt+c alt+r alt+f", text: "In the query: match case / regular expression / filter or find" },
      { keys: "enter tab | ctrl+space", text: "In the query: take the suggestion highlighted / suggest here" },
      { keys: "arrowup", text: `In the query: the queries used lately (${comboLabel("shift+backspace")} forgets the one picked)` },
      { keys: "@tab.logs", text: "On several marked rows: their logs together, in the dock" },
    ],
  },
  {
    title: "Terminals",
    rows: [
      { keys: "@dock.toggle", text: "Show the dock and go to its terminal; again: hide it" },
      { keys: "@dock.toggle-from-terminal", text: "The same, from inside a terminal (every other key is the terminal's)" },
      { keys: "enter", text: "In a session that ended: start a new one" },
    ],
  },
  {
    title: "Palette and pickers",
    rows: [
      { keys: "arrowdown arrowup | ctrl+n ctrl+p", text: "Move" },
      { keys: "enter", text: "Choose (a cluster: add or remove it)" },
      { keys: "mod+enter", text: "Only this cluster / add to the selection" },
      { keys: "escape", text: "Close" },
    ],
  },
  {
    title: "Menus, lists and panels",
    rows: [
      { keys: "arrowdown arrowup | j k | home end", text: "Menus: move. The key next to an item runs it; another letter jumps to the item starting with it" },
      { keys: "tab", text: "Into the sidebar, the details' tabs, a panel's edge — then the arrows move there" },
      { keys: "arrowleft arrowright", text: "Details tabs: the previous / next one. A panel's edge: resize it (⇧: in bigger steps)" },
      { keys: "escape", text: "Sidebar: back to the table. Otherwise: dismiss the newest notification" },
    ],
  },
];

/** What the keys of a row show, in order: key caps, and the marks between them. */
type KeyPart = { kbd: string } | { sep: string };

/** The keys of the command a token names (`@logs.wrap`); the sheet's test checks that each one exists. */
const commandKeys = (token: string) => keysOf(token.slice(1) as KeyId);

function keyParts(keys: string): KeyPart[] {
  const tokens = keys.split(/\s+/);
  const oneCommand = tokens.filter((t) => t.startsWith("@")).length === 1;
  const out: KeyPart[] = [];
  for (const token of tokens) {
    if (token === "|") out.push({ sep: "/" });
    else if (token === "…") out.push({ sep: "…" });
    else if (token.startsWith("hold:")) out.push({ sep: "hold" }, { kbd: comboLabel(token.slice(5)) });
    else if (token.startsWith("@")) {
      const combos = commandKeys(token).slice(0, oneCommand ? undefined : 1);
      // None: the settings took them away.
      if (!combos.length) out.push({ sep: "—" });
      combos.forEach((combo, i) => {
        if (i) out.push({ sep: "/" });
        out.push({ kbd: comboLabel(combo) });
      });
    } else out.push({ kbd: comboLabel(token) });
  }
  return out;
}

/** The combos a row's keys name (a command's: every one it has), as written and as shown. */
const rowCombos = (keys: string) =>
  keys
    .split(/\s+/)
    .filter((t) => t !== "|" && t !== "…")
    .flatMap((t) => (t.startsWith("@") ? commandKeys(t) : [t.replace(/^hold:/, "")]));

/** Words of a row to search in: what it does and its keys as written and as shown, for "logs", "⌘K", "shift". */
const haystack = (row: ShortcutRow) => `${row.text} ${rowCombos(row.keys).map((c) => `${c} ${comboLabel(c)}`).join(" ")}`.toLowerCase();

export function Keys(props: { keys: string }) {
  return (
    <span class="sc-keys">
      <For each={keyParts(props.keys)}>{(part) => ("kbd" in part ? <span class="kbd">{part.kbd}</span> : <span class="sc-sep">{part.sep}</span>)}</For>
    </span>
  );
}

export function ShortcutsHelp() {
  return (
    <Show when={helpOpen()}>
      <Sheet />
    </Show>
  );
}

function Sheet() {
  const close = () => setHelpOpen(false);
  const [query, setQuery] = createSignal("");
  let body!: HTMLDivElement;
  let search!: HTMLInputElement;
  /** The groups and rows that match what is typed: every word, in what a row does or in its keys. */
  const groups = createMemo(() => {
    const words = query().trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return SHORTCUTS;
    return SHORTCUTS.map((g) => ({ ...g, rows: g.rows.filter((r) => words.every((w) => haystack(r).includes(w) || g.title.toLowerCase().includes(w))) })).filter((g) => g.rows.length);
  });
  onSettled(() => {
    // Esc clears what is typed first, then closes.
    const unbind = bind({ combo: "escape", inInputs: true, priority: 200, run: () => void (query() ? setQuery("") : close()) });
    // Modal: focus stays in the sheet; the arrows, PgUp / PgDn and Space scroll it, typing searches it. Closed, it
    // gives the keyboard back to what had it (the logs, say: their keys must keep working).
    const release = holdInert();
    const restore = restoreFocus();
    body.focus({ preventScroll: true });
    return () => {
      restore();
      release();
      unbind();
    };
  });
  /** A letter typed while the list has the keyboard starts a search. */
  const onBodyKey = (e: KeyboardEvent) => {
    if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || e.key === " " || e.key === "?") return;
    search.focus();
  };
  return (
    <Portal>
      <div class="overlay dim" onMouseDown={close} />
      <div class="help-sheet" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
        <div class="hs-head">
          <Icon name="keyboard" size={17} />
          <h2>Keyboard shortcuts</h2>
          <div class="hs-search search-field">
            <Icon name="search" size={13} />
            <input
              ref={search}
              class="input"
              placeholder="Search: logs, compare, ⌘K…"
              aria-label="Search the shortcuts"
              value={query()}
              onInput={(e) => setQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                // ↓ / ↵ go down to the list (to scroll it with the keys).
                if (e.key === "ArrowDown" || e.key === "Enter") {
                  e.preventDefault();
                  body.focus({ preventScroll: true });
                }
              }}
              spellcheck={false}
              autocomplete="off"
            />
          </div>
          <button class="btn ghost icon" title="Close (Esc)" aria-label="Close" onClick={close}>
            <Icon name="x" size={15} />
          </button>
        </div>
        <div class="hs-body" ref={body} tabindex={0} aria-label="Shortcuts" onKeyDown={onBodyKey}>
          <div class="hs-cols">
            <For each={groups()} fallback={<div class="hs-none">No shortcut matches “{query().trim()}”</div>}>
              {(group) => (
                <section class="hs-group">
                  <h3>{group.title}</h3>
                  <For each={group.rows}>
                    {(row) => (
                      <div class="hs-row">
                        <Keys keys={row.keys} />
                        <span class="hs-text">
                          {row.text}
                          {/* What the number keys open now, as k9s shows its favorite namespaces. */}
                          <Show when={row.keys.startsWith("0 ") && namespaceKeys().length}>
                            <span class="hs-live">{namespaceKeys().map((n, i) => `${i + 1} ${n}`).join(" · ")}</span>
                          </Show>
                        </span>
                      </div>
                    )}
                  </For>
                </section>
              )}
            </For>
          </div>
        </div>
        <div class="hs-foot">
          Single keys work when no field has the focus; <span class="kbd">Esc</span> leaves a field. Hold <span class="kbd">{comboLabel("mod")}</span> to see the keys of what is on screen.
        </div>
      </div>
    </Portal>
  );
}

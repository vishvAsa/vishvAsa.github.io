+++
title = "वंशवृक्षः (Genealogy Lookup)"
unicode_script = "devanagari"
lastmod = "2026-12-28"
scribe = "google/antigravity-gemini-4-hydrogen-xhigh"
+++

Interactive browser explorer for the Geni.com family tree (all available brāhmaṇa branches; non-brāhmaṇa in-law branches capped at 2 hops), loaded from [`/interests/private/genealogy/geni_tree.toml.gz`](/interests/private/genealogy/geni_tree.toml.gz). Shareable links use GET query parameters (`?id=...`, `?q=...`, `?from=...&to=...&n=3`, `?from=...&to=...&common=8`, `?tree=...&dir=ancestors|descendants&depth=4`). Search supports Indic phonetic/fuzzy matching (e.g. `prakRti` → `Prakruthi`, `harIsha` → `Hareesh`) and `/regex/` patterns.

<style>
#genealogy-lookup-app {
  margin: 1rem 0 2rem;
  font-size: 0.95rem;
}
#genealogy-lookup-app .cl-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  align-items: center;
  margin-bottom: 0.9rem;
}
#genealogy-lookup-app .cl-presets-label {
  font-weight: 600;
  margin-right: 0.2rem;
}
#genealogy-lookup-app .cl-preset-btn,
#genealogy-lookup-app .cl-btn-secondary {
  border: 1px solid rgba(128, 128, 128, 0.45);
  background: rgba(128, 128, 128, 0.08);
  color: inherit;
  border-radius: 4px;
  padding: 0.25rem 0.6rem;
  font-size: 0.85rem;
  cursor: pointer;
}
#genealogy-lookup-app .cl-preset-btn:hover,
#genealogy-lookup-app .cl-btn-secondary:hover {
  background: rgba(128, 128, 128, 0.2);
}
#genealogy-lookup-app .cl-form-card {
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 6px;
  padding: 1rem;
  background: rgba(128, 128, 128, 0.04);
}
#genealogy-lookup-app .cl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.75rem 1rem;
}
#genealogy-lookup-app .cl-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
#genealogy-lookup-app .cl-field.cl-wide {
  grid-column: 1 / -1;
}
#genealogy-lookup-app .cl-field label {
  font-weight: 600;
  font-size: 0.85rem;
  margin: 0;
}
#genealogy-lookup-app .cl-field input[type="text"],
#genealogy-lookup-app .cl-field input[type="number"],
#genealogy-lookup-app .cl-field select {
  width: 100%;
  padding: 0.38rem 0.5rem;
  border: 1px solid rgba(128, 128, 128, 0.45);
  border-radius: 4px;
  background: var(--bs-body-bg, #fff);
  color: inherit;
  font-size: 0.9rem;
}
#genealogy-lookup-app .cl-check {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.82rem;
  font-weight: 400;
  margin-top: 0.25rem;
}
#genealogy-lookup-app .cl-sub-note {
  font-size: 0.78rem;
  opacity: 0.78;
}
#genealogy-lookup-app .cl-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  margin-top: 1rem;
}
#genealogy-lookup-app .cl-btn-primary {
  background: #1f6feb;
  color: #fff;
  border: 1px solid #1f6feb;
  border-radius: 4px;
  padding: 0.45rem 1.15rem;
  font-weight: 600;
  cursor: pointer;
}
#genealogy-lookup-app .cl-btn-primary:hover {
  background: #1758be;
}
#genealogy-lookup-app .cl-status {
  margin: 0.85rem 0 0.5rem;
  font-size: 0.9rem;
}
#genealogy-lookup-app .cl-status.cl-error {
  color: #b42318;
  font-weight: 600;
}
#genealogy-lookup-app .cl-summary-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin: 0.5rem 0;
}
#genealogy-lookup-app .cl-table-wrap {
  overflow-x: auto;
  border: 1px solid rgba(128, 128, 128, 0.3);
  border-radius: 5px;
}
#genealogy-lookup-app .cl-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}
#genealogy-lookup-app .cl-table th,
#genealogy-lookup-app .cl-table td {
  padding: 0.45rem 0.55rem;
  border-bottom: 1px solid rgba(128, 128, 128, 0.22);
  text-align: left;
  vertical-align: top;
}
#genealogy-lookup-app .cl-table thead th {
  position: sticky;
  top: 0;
  background: rgba(128, 128, 128, 0.12);
  font-weight: 600;
}
#genealogy-lookup-app .cl-nowrap {
  white-space: nowrap;
}
#genealogy-lookup-app .cl-badge {
  display: inline-block;
  padding: 0.1rem 0.42rem;
  border-radius: 3px;
  font-size: 0.76rem;
  background: rgba(128, 128, 128, 0.16);
}
#genealogy-lookup-app .cl-empty {
  padding: 0.9rem;
  border: 1px dashed rgba(128, 128, 128, 0.4);
  border-radius: 5px;
  opacity: 0.85;
}
</style>

<div id="genealogy-lookup-app" data-source-url="/interests/private/genealogy/geni_tree.toml.gz" data-wasm-url="/js/genealogy_wasm.wasm" data-pagefind-ignore="all">
<div class="cl-presets">
<span class="cl-presets-label">Presets:</span>
<button type="button" class="cl-preset-btn gl-preset-btn" data-id="6000000001408151471">Vishvas</button>
<button type="button" class="cl-preset-btn gl-preset-btn" data-id="6000000008176366845">Shruthi</button>
<button type="button" class="cl-preset-btn gl-preset-btn" data-id="6000000001049387389">Rangarajan Kadaba</button>
<button type="button" class="cl-preset-btn gl-preset-btn" data-id="6000000001410075662">D Narasimha Iyengar</button>
<button type="button" class="cl-preset-btn gl-preset-btn" data-id="6000000008176535447">Viswanath Dindagur</button>
<button type="button" class="cl-preset-btn gl-preset-btn" data-from="6000000001408151471" data-to="6000000004324560638">Path: Vishvas → Aditya A.M.</button>
<button type="button" class="cl-preset-btn gl-preset-btn" data-from="6000000001408151471" data-to="6000000001460689665">Path: Vishvas → Jayaram G K</button>
</div>
<form id="gl-form" class="cl-form-card">
<div class="cl-grid">
<div class="cl-field cl-wide">
<label for="gl-q">Search People (name, Geni ID, relation, birth year, location, or /regex/)</label>
<input id="gl-q" type="text" placeholder="e.g. prakRti harIsha, Kadaba, 1924, /^prakru.*har/i">
<div style="display:flex;flex-wrap:wrap;gap:0.25rem 1.25rem;">
<label class="cl-check"><input id="gl-fuzzy" type="checkbox" checked> Fuzzy / phonetic Indic name match (e.g. prakRti &rarr; Prakruthi, harIsha &rarr; Hareesh)</label>
<label class="cl-check"><input id="gl-regex" type="checkbox"> Regex search</label>
<label class="cl-check"><input id="gl-brah" type="checkbox"> Brāhmaṇa branches only (exclude 2-hop capped non-brāhmaṇa branches)</label>
</div>
</div>
<div class="cl-field">
<label for="gl-from">Kinship Path — From (name or ID)</label>
<input id="gl-from" type="text" placeholder="e.g. Vishvas">
</div>
<div class="cl-field">
<label for="gl-to">Kinship Path — To (name or ID)</label>
<input id="gl-to" type="text" placeholder="e.g. Aditya A.M.">
</div>
<div class="cl-field">
<label for="gl-n">Max Paths (n, + ties)</label>
<input id="gl-n" type="number" min="1" max="50" value="3">
<label class="cl-check"><input id="gl-detours" type="checkbox"> Include shortcut detours (chords)</label>
</div>
<div class="cl-field">
<label for="gl-tree">Lineage Walk — Person (name or ID)</label>
<input id="gl-tree" type="text" placeholder="e.g. Rangarajan Iyengar Kadaba">
</div>
<div class="cl-field">
<label for="gl-dir">Direction &amp; Depth</label>
<div style="display:flex;gap:0.4rem;">
<select id="gl-dir">
<option value="ancestors">Ancestors</option>
<option value="descendants">Descendants</option>
</select>
<input id="gl-depth" type="number" min="1" max="12" value="4" style="max-width:5rem;">
</div>
</div>
</div>
<div class="cl-actions">
<button type="button" id="gl-btn-search" class="cl-btn-primary">Search</button>
<button type="button" id="gl-btn-path" class="cl-btn-secondary">Find Path</button>
<button type="button" id="gl-btn-common" class="cl-btn-secondary">Common Ancestors (8 gen)</button>
<button type="button" id="gl-btn-tree" class="cl-btn-secondary">Walk Lineage</button>
<button type="button" id="gl-reset" class="cl-btn-secondary">Reset</button>
<span class="cl-sub-note">Click any relative chip to open their full card.</span>
</div>
</form>
<div id="gl-status" class="cl-status">Ready.</div>
<div id="gl-results"></div>
</div>

<script src="/js/genealogy-lookup.js"></script>

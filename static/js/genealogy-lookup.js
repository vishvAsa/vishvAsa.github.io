/* Browser genealogy lookup & kinship explorer backed by /interests/private/genealogy/geni_tree.toml.gz.
 *
 * Pure parsing/query helpers are exported via `module.exports` for Node unit tests.
 */
(function (root) {
  "use strict";

  const DATA_URL_DEFAULT = "/interests/private/genealogy/geni_tree.toml.gz";

  function unescapeBasicToml(s) {
    let out = "";
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "\\" && i + 1 < s.length) {
        const nxt = s[++i];
        if (nxt === "n") out += "\n";
        else if (nxt === "t") out += "\t";
        else if (nxt === "r") out += "\r";
        else if (nxt === '"') out += '"';
        else if (nxt === "\\") out += "\\";
        else if (nxt === "u" && i + 4 < s.length) {
          const hex = s.slice(i + 1, i + 5);
          if (/^[0-9a-fA-F]{4}$/.test(hex)) {
            out += String.fromCharCode(parseInt(hex, 16));
            i += 4;
          } else {
            out += "\\u";
          }
        } else {
          out += nxt;
        }
      } else {
        out += ch;
      }
    }
    return out;
  }

  function stripTomlComment(line) {
    let inBasic = false;
    let inLiteral = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (inBasic) {
        if (c === "\\") { i++; continue; }
        if (c === '"') inBasic = false;
      } else if (inLiteral) {
        if (c === "'") inLiteral = false;
      } else {
        if (c === '"') inBasic = true;
        else if (c === "'") inLiteral = true;
        else if (c === "#") return line.slice(0, i);
      }
    }
    return line;
  }

  function parseTomlValue(raw, lines, idxRef) {
    let v = raw.trim();
    if (v === "true") return true;
    if (v === "false") return false;
    if (/^-?\d+$/.test(v)) return parseInt(v, 10);

    // Multi-line triple basic string """..."""
    if (v.startsWith('"""')) {
      let rest = v.slice(3);
      if (rest.startsWith("\n")) rest = rest.slice(1);
      const closeIdx = rest.indexOf('"""');
      if (closeIdx !== -1 && !rest.slice(0, closeIdx).endsWith("\\")) {
        return unescapeBasicToml(rest.slice(0, closeIdx));
      }
      const buf = [rest];
      while (idxRef.i + 1 < lines.length) {
        idxRef.i++;
        const ln = lines[idxRef.i];
        const ci = ln.indexOf('"""');
        if (ci !== -1) {
          buf.push(ln.slice(0, ci));
          return unescapeBasicToml(buf.join("\n"));
        }
        buf.push(ln);
      }
      return unescapeBasicToml(buf.join("\n"));
    }

    // Multi-line triple literal string '''...'''
    if (v.startsWith("'''")) {
      let rest = v.slice(3);
      if (rest.startsWith("\n")) rest = rest.slice(1);
      const closeIdx = rest.indexOf("'''");
      if (closeIdx !== -1) return rest.slice(0, closeIdx);
      const buf = [rest];
      while (idxRef.i + 1 < lines.length) {
        idxRef.i++;
        const ln = lines[idxRef.i];
        const ci = ln.indexOf("'''");
        if (ci !== -1) {
          buf.push(ln.slice(0, ci));
          return buf.join("\n");
        }
        buf.push(ln);
      }
      return buf.join("\n");
    }

    // Single-line basic string "..."
    if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
      return unescapeBasicToml(v.slice(1, -1));
    }

    // Single-line literal string '...'
    if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) {
      return v.slice(1, -1);
    }

    // Array [ ... ] (single-line or multi-line)
    if (v.startsWith("[")) {
      let combined = v;
      while (!combined.trim().endsWith("]") && idxRef.i + 1 < lines.length) {
        idxRef.i++;
        combined += "\n" + stripTomlComment(lines[idxRef.i]);
      }
      const inner = combined.trim().slice(1, -1);
      const items = [];
      let cur = "";
      let inStr = null;
      for (let k = 0; k < inner.length; k++) {
        const ch = inner[k];
        if (inStr === '"') {
          if (ch === "\\" && k + 1 < inner.length) {
            cur += ch + inner[++k];
          } else if (ch === '"') {
            cur += ch;
            inStr = null;
          } else {
            cur += ch;
          }
        } else if (inStr === "'") {
          cur += ch;
          if (ch === "'") inStr = null;
        } else if (ch === '"' || ch === "'") {
          inStr = ch;
          cur += ch;
        } else if (ch === ",") {
          const tok = cur.trim();
          if (tok) items.push(parseTomlValue(tok, [], { i: 0 }));
          cur = "";
        } else {
          cur += ch;
        }
      }
      const last = cur.trim();
      if (last) items.push(parseTomlValue(last, [], { i: 0 }));
      return items;
    }

    return v;
  }

  function parseGenealogyToml(text) {
    const gen = {
      root_id: "",
      spouse_root_id: null,
      scraped_at: "",
      total_people: 0,
      people: Object.create(null),
      unions: [],
    };
    const lines = text.split(/\r?\n/);
    let sectionKind = "root";
    let currentObj = gen;

    for (const idxRef = { i: 0 }; idxRef.i < lines.length; idxRef.i++) {
      const rawLine = lines[idxRef.i];
      const line = stripTomlComment(rawLine).trim();
      if (!line) continue;

      if (line === "[[unions]]") {
        sectionKind = "union";
        const u = { union_id: "", status: null, partners: [], children: [] };
        gen.unions.push(u);
        currentObj = u;
        continue;
      }

      const mSec = line.match(/^\[people\.(.+)\]$/);
      if (mSec) {
        sectionKind = "person";
        let pid = mSec[1].trim();
        if ((pid.startsWith('"') && pid.endsWith('"')) || (pid.startsWith("'") && pid.endsWith("'"))) {
          pid = pid.slice(1, -1);
        }
        const p = {
          id: pid,
          name: "",
          url: "",
          gender: null,
          deceased: false,
          birth: null,
          birth_year: null,
          death: null,
          death_year: null,
          location: null,
          rel_to_root: null,
          rel_to_spouse: null,
          immediate_family_text: null,
          parents: [],
          spouses: [],
          children: [],
          siblings: [],
          managed_by: null,
          privacy: null,
          capped_branch_hop: null,
        };
        gen.people[pid] = p;
        currentObj = p;
        continue;
      }

      if (line.startsWith("[")) {
        sectionKind = "other";
        currentObj = null;
        continue;
      }

      const eq = line.indexOf("=");
      if (eq === -1 || !currentObj) continue;
      const key = line.slice(0, eq).trim();
      const valRaw = line.slice(eq + 1);
      const val = parseTomlValue(valRaw, lines, idxRef);
      currentObj[key] = val;
    }

    if (!gen.total_people) {
      gen.total_people = Object.keys(gen.people).length;
    }
    return gen;
  }

  function findPeople(gen, query, brahmanaOnly) {
    const q = String(query || "").trim();
    if (!q) return [];
    const exact = gen.people[q];
    if (exact && (!brahmanaOnly || exact.capped_branch_hop == null)) {
      return [exact];
    }
    const ql = q.toLowerCase();
    const tokens = ql.split(/\s+/).filter(Boolean);
    const hits = [];
    for (const pid of Object.keys(gen.people)) {
      const p = gen.people[pid];
      if (brahmanaOnly && p.capped_branch_hop != null) continue;
      const hay = [
        p.id,
        p.name,
        p.location || "",
        p.rel_to_root || "",
        p.rel_to_spouse || "",
        p.birth || "",
        p.death || "",
      ]
        .join(" ")
        .toLowerCase();
      if (tokens.every((t) => hay.includes(t))) {
        hits.push(p);
      }
    }
    hits.sort((a, b) => {
      const ra = (a.rel_to_root || a.rel_to_spouse || "").length || 999;
      const rb = (b.rel_to_root || b.rel_to_spouse || "").length || 999;
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name);
    });
    return hits;
  }

  function shortestKinshipPath(gen, fromId, toId) {
    if (!gen.people[fromId] || !gen.people[toId]) return null;
    if (fromId === toId) return [{ id: fromId, edge: "self" }];
    const visited = new Set([fromId]);
    const parent = Object.create(null);
    const queue = [fromId];
    let head = 0;

    while (head < queue.length) {
      const cur = queue[head++];
      const p = gen.people[cur];
      if (!p) continue;
      const edges = [];
      for (const par of p.parents || []) {
        const g = gen.people[par] && gen.people[par].gender;
        edges.push([par, g === "m" ? "father" : g === "f" ? "mother" : "parent"]);
      }
      for (const sp of p.spouses || []) {
        const g = gen.people[sp] && gen.people[sp].gender;
        edges.push([sp, g === "m" ? "husband" : g === "f" ? "wife" : "spouse"]);
      }
      for (const ch of p.children || []) {
        const g = gen.people[ch] && gen.people[ch].gender;
        edges.push([ch, g === "m" ? "son" : g === "f" ? "daughter" : "child"]);
      }
      for (const sib of p.siblings || []) {
        const g = gen.people[sib] && gen.people[sib].gender;
        edges.push([sib, g === "m" ? "brother" : g === "f" ? "sister" : "sibling"]);
      }
      for (const [nxt, lbl] of edges) {
        if (visited.has(nxt)) continue;
        visited.add(nxt);
        parent[nxt] = { prev: cur, edge: lbl };
        if (nxt === toId) {
          const steps = [];
          let trace = toId;
          while (parent[trace]) {
            steps.push({ id: trace, edge: parent[trace].edge });
            trace = parent[trace].prev;
          }
          steps.push({ id: fromId, edge: "start" });
          steps.reverse();
          return steps;
        }
        queue.push(nxt);
      }
    }
    return null;
  }

  function edgeGenerationDelta(edge) {
    if (edge === "father" || edge === "mother" || edge === "parent") return 1;
    if (edge === "son" || edge === "daughter" || edge === "child") return -1;
    return 0;
  }

  function annotatePathLevels(steps) {
    if (!steps || !steps.length) return [];
    let gen = 0;
    let minGen = 0;
    const raw = steps.map((s, idx) => {
      if (idx > 0) gen += edgeGenerationDelta(s.edge);
      if (gen < minGen) minGen = gen;
      return { ...s, _gen: gen };
    });
    return raw.map((s) => ({
      id: s.id,
      edge: s.edge,
      level: s._gen - minGen,
    }));
  }

  function walkLineage(gen, startId, ancestors, maxDepth) {
    if (!gen.people[startId]) return [];
    const out = [];
    const seen = new Set([startId]);
    const queue = [{ id: startId, depth: 0 }];
    let head = 0;
    while (head < queue.length) {
      const { id, depth } = queue[head++];
      if (depth >= maxDepth) continue;
      const p = gen.people[id];
      if (!p) continue;
      const nextIds = ancestors ? (p.parents || []) : (p.children || []);
      for (const nxt of nextIds) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          out.push({ depth: depth + 1, id: nxt, via: id });
          queue.push({ id: nxt, depth: depth + 1 });
        }
      }
    }
    return out;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function fetchGunzipText(url) {
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} fetching ${url}`);
    }
    const buf = await resp.arrayBuffer();
    const u8 = new Uint8Array(buf);
    if (u8.length >= 2 && u8[0] === 0x1f && u8[1] === 0x8b) {
      if (typeof DecompressionStream === "undefined") {
        throw new Error("Browser lacks DecompressionStream('gzip') support; download the .toml.gz file directly.");
      }
      const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
      return await new Response(stream).text();
    }
    return new TextDecoder("utf-8").decode(u8);
  }

  // Browser UI Controller
  if (typeof document !== "undefined") {
    let cachedGen = null;
    let loadingPromise = null;
    let wired = false;

    function getApp() {
      return document.getElementById("genealogy-lookup-app");
    }

    function getDataUrl() {
      const app = getApp();
      return (app && app.getAttribute("data-source-url")) || DATA_URL_DEFAULT;
    }

    function setStatus(msg, isErr) {
      const el = document.getElementById("gl-status");
      if (!el) return;
      el.textContent = msg;
      el.className = isErr ? "cl-status cl-error" : "cl-status";
    }

    async function ensureData() {
      if (cachedGen) return cachedGen;
      if (!loadingPromise) {
        const url = getDataUrl();
        setStatus(`Loading genealogy database (${url})...`, false);
        loadingPromise = fetchGunzipText(url)
          .then((txt) => {
            cachedGen = parseGenealogyToml(txt);
            const brahCount = Object.values(cachedGen.people).filter((p) => p.capped_branch_hop == null).length;
            setStatus(
              `Loaded ${cachedGen.total_people} people (${brahCount} brāhmaṇa-branch, ${cachedGen.unions.length} unions; scraped ${cachedGen.scraped_at || "?"}).`,
              false
            );
            return cachedGen;
          })
          .catch((err) => {
            loadingPromise = null;
            setStatus(`Failed loading genealogy data: ${err.message}`, true);
            throw err;
          });
      }
      return loadingPromise;
    }

    function personChipHtml(gen, pid, prefixLabel) {
      const p = gen.people[pid];
      if (!p) return `<span class="cl-badge">${escHtml(pid)}</span>`;
      const yr = p.birth_year ? ` (b.${escHtml(p.birth_year)})` : "";
      const prefix = prefixLabel ? `<span class="cl-sub-note">${escHtml(prefixLabel)}:</span> ` : "";
      return `${prefix}<a href="?id=${encodeURIComponent(pid)}" class="gl-person-link" data-person-id="${escHtml(pid)}">${escHtml(p.name)}${yr}</a>`;
    }

    function renderPersonCard(gen, p) {
      const relRoot = p.rel_to_root ? `<span class="cl-badge">${escHtml(p.rel_to_root)}</span>` : "";
      const relSpouse = p.rel_to_spouse ? `<span class="cl-badge">Spouse side: ${escHtml(p.rel_to_spouse)}</span>` : "";
      const capped = p.capped_branch_hop != null ? `<span class="cl-badge">Capped non-brāhmaṇa hop ${p.capped_branch_hop}</span>` : "";
      const deadBadge = p.deceased ? `<span class="cl-badge">Deceased</span>` : "";

      const listChips = (ids) =>
        ids && ids.length
          ? ids.map((id) => personChipHtml(gen, id)).join(" · ")
          : `<span class="cl-sub-note">—</span>`;

      const safeUrl = p.url && p.url.startsWith("https://") ? p.url : `https://www.geni.com/people/p/${encodeURIComponent(p.id)}`;

      return `
        <div class="cl-form-card" style="margin-top:0.85rem;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.5rem;">
            <h3 style="margin:0;">${escHtml(p.name)}</h3>
            <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${relRoot} ${relSpouse} ${deadBadge} ${capped}</div>
          </div>
          <p class="cl-sub-note" style="margin:0.35rem 0 0.7rem;">
            Geni ID: <code>${escHtml(p.id)}</code> ·
            <a href="${escHtml(safeUrl)}" target="_blank" rel="noopener">Open on Geni ↗</a>
          </p>
          <div class="cl-grid" style="margin-bottom:0.8rem;">
            <div><strong>Gender:</strong> ${escHtml(p.gender || "—")}</div>
            <div><strong>Location:</strong> ${escHtml(p.location || "—")}</div>
            <div><strong>Birth:</strong> ${escHtml(p.birth || p.birth_year || "—")}</div>
            <div><strong>Death:</strong> ${escHtml(p.death || p.death_year || "—")}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.45rem;">
            <div><strong>Parents:</strong> ${listChips(p.parents)}</div>
            <div><strong>Spouses:</strong> ${listChips(p.spouses)}</div>
            <div><strong>Children:</strong> ${listChips(p.children)}</div>
            <div><strong>Siblings:</strong> ${listChips(p.siblings)}</div>
          </div>
          <div class="cl-actions" style="margin-top:0.9rem;">
            <button type="button" class="cl-preset-btn gl-walk-btn" data-person-id="${escHtml(p.id)}" data-dir="ancestors">Ancestors (5 gen)</button>
            <button type="button" class="cl-preset-btn gl-walk-btn" data-person-id="${escHtml(p.id)}" data-dir="descendants">Descendants (5 gen)</button>
            <button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(gen.root_id)}" data-to="${escHtml(p.id)}">Path from Vishvas</button>
            ${gen.spouse_root_id ? `<button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(gen.spouse_root_id)}" data-to="${escHtml(p.id)}">Path from Shruthi</button>` : ""}
          </div>
        </div>`;
    }

    function renderSearchTable(gen, hits) {
      if (!hits.length) {
        return `<p class="cl-empty">No matching profiles found.</p>`;
      }
      const shown = hits.slice(0, 150);
      const rowsHtml = shown
        .map((p) => {
          const birth = p.birth_year || (p.birth ? p.birth.slice(0, 28) : "—");
          const death = p.death_year || (p.deceased ? "dec." : "—");
          const badge = p.capped_branch_hop != null ? `<span class="cl-badge">cap:${p.capped_branch_hop}</span>` : "";
          return `
            <tr>
              <td><a href="?id=${encodeURIComponent(p.id)}" class="gl-person-link" data-person-id="${escHtml(p.id)}">${escHtml(p.name)}</a> ${badge}</td>
              <td>${escHtml(p.rel_to_root || p.rel_to_spouse || "—")}</td>
              <td class="cl-nowrap">${escHtml(birth)} / ${escHtml(death)}</td>
              <td>${escHtml(p.location || "—")}</td>
              <td class="cl-nowrap">${(p.parents || []).length}P · ${(p.spouses || []).length}S · ${(p.children || []).length}C</td>
            </tr>`;
        })
        .join("");

      return `
        <div class="cl-summary-bar">
          <strong>${hits.length} match(es)</strong>
          ${hits.length > 150 ? `<span class="cl-sub-note">Showing first 150; refine query to narrow.</span>` : ""}
        </div>
        <div class="cl-table-wrap">
          <table class="cl-table">
            <thead>
              <tr><th>Name</th><th>Relationship</th><th>Birth / Death</th><th>Location</th><th>Links</th></tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    }

    function renderPath(gen, fromQ, toQ, brahOnly) {
      const aHits = findPeople(gen, fromQ, false);
      const bHits = findPeople(gen, toQ, false);
      if (!aHits.length) return `<p class="cl-empty">Could not find "${escHtml(fromQ)}".</p>`;
      if (!bHits.length) return `<p class="cl-empty">Could not find "${escHtml(toQ)}".</p>`;
      const steps = shortestKinshipPath(gen, aHits[0].id, bHits[0].id);
      if (!steps) {
        return `<p class="cl-empty">No kinship path found between ${escHtml(aHits[0].name)} and ${escHtml(bHits[0].name)}.</p>`;
      }
      const annotated = annotatePathLevels(steps);
      const listItems = annotated
        .map((s, idx) => {
          const indent = "--".repeat(s.level);
          const arrow =
            idx === 0
              ? `${indent ? `${indent} ` : ""}Start:`
              : `${indent}--[<strong>${escHtml(s.edge)}</strong>]--&gt;`;
          return `<li style="margin:0.3rem 0;"><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${arrow}</span> ${personChipHtml(gen, s.id)}</li>`;
        })
        .join("");
      return `
        <div class="cl-form-card" style="margin-top:0.85rem;">
          <h3 style="margin-top:0;">Kinship Path (${steps.length - 1} hop(s))</h3>
          <ol style="padding-left:1.3rem;margin:0.4rem 0;">${listItems}</ol>
        </div>`;
    }

    function renderTree(gen, startQ, dir, depth) {
      const hits = findPeople(gen, startQ, false);
      if (!hits.length) return `<p class="cl-empty">Could not find "${escHtml(startQ)}".</p>`;
      const start = hits[0];
      const isAnc = dir !== "descendants";
      const walked = walkLineage(gen, start.id, isAnc, Math.max(1, Math.min(12, depth || 4)));
      if (!walked.length) {
        return `<p class="cl-empty">No ${isAnc ? "ancestors" : "descendants"} recorded for ${escHtml(start.name)}.</p>`;
      }
      const rows = walked
        .map((w) => {
          const indent = (w.depth - 1) * 1.1;
          const p = gen.people[w.id];
          const yr = p && (p.birth_year || p.death_year) ? ` (${escHtml(p.birth_year || "?")}–${escHtml(p.death_year || "")})` : "";
          return `<div style="padding-left:${indent}rem;margin:0.25rem 0;">
            <span class="cl-badge">Gen ${w.depth}</span> ${personChipHtml(gen, w.id)} <span class="cl-sub-note">${yr}</span>
          </div>`;
        })
        .join("");
      return `
        <div class="cl-form-card" style="margin-top:0.85rem;">
          <h3 style="margin-top:0;">${isAnc ? "Ancestors" : "Descendants"} of ${personChipHtml(gen, start.id)} (${walked.length} people)</h3>
          ${rows}
        </div>`;
    }

    function updateUrl(paramsObj) {
      const url = new URL(window.location.href);
      url.search = "";
      for (const [k, v] of Object.entries(paramsObj)) {
        if (v !== undefined && v !== null && String(v).trim() !== "") {
          url.searchParams.set(k, String(v));
        }
      }
      window.history.replaceState({}, "", url.toString());
    }

    async function runView(paramsObj, pushUrl) {
      const outEl = document.getElementById("gl-results");
      if (!outEl) return;
      if (pushUrl) updateUrl(paramsObj);
      let gen;
      try {
        gen = await ensureData();
      } catch (_) {
        return;
      }

      if (paramsObj.id) {
        const p = gen.people[paramsObj.id] || findPeople(gen, paramsObj.id, false)[0];
        outEl.innerHTML = p ? renderPersonCard(gen, p) : `<p class="cl-empty">Profile ID ${escHtml(paramsObj.id)} not found.</p>`;
        return;
      }
      if (paramsObj.from && paramsObj.to) {
        outEl.innerHTML = renderPath(gen, paramsObj.from, paramsObj.to, paramsObj.brah !== "0");
        return;
      }
      if (paramsObj.tree) {
        outEl.innerHTML = renderTree(gen, paramsObj.tree, paramsObj.dir || "ancestors", parseInt(paramsObj.depth || "4", 10));
        return;
      }
      const q = (paramsObj.q || "").trim() || gen.root_id;
      const brahOnly = paramsObj.brah === "1";
      const hits = findPeople(gen, q, brahOnly);
      if (hits.length === 1) {
        outEl.innerHTML = renderPersonCard(gen, hits[0]);
      } else {
        outEl.innerHTML = renderSearchTable(gen, hits);
      }
    }

    function readInputsToParams() {
      const q = (document.getElementById("gl-q") || {}).value || "";
      const from = (document.getElementById("gl-from") || {}).value || "";
      const to = (document.getElementById("gl-to") || {}).value || "";
      const tree = (document.getElementById("gl-tree") || {}).value || "";
      const dir = (document.getElementById("gl-dir") || {}).value || "ancestors";
      const depth = (document.getElementById("gl-depth") || {}).value || "4";
      const brah = (document.getElementById("gl-brah") || {}).checked ? "1" : "0";
      if (from.trim() && to.trim()) return { from: from.trim(), to: to.trim(), brah };
      if (tree.trim()) return { tree: tree.trim(), dir, depth, brah };
      return { q: q.trim(), brah };
    }

    function applyParamsToInputs(params) {
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ""; };
      setVal("gl-q", params.q || "");
      setVal("gl-from", params.from || "");
      setVal("gl-to", params.to || "");
      setVal("gl-tree", params.tree || "");
      setVal("gl-dir", params.dir || "ancestors");
      setVal("gl-depth", params.depth || "4");
      const cb = document.getElementById("gl-brah");
      if (cb) cb.checked = params.brah === "1";
    }

    function wireDelegatedEvents() {
      if (wired) return;
      wired = true;

      document.addEventListener("input", (ev) => {
        const app = getApp();
        if (!app || !app.contains(ev.target)) return;
        const id = ev.target.id;
        if (id === "gl-q") {
          const f = document.getElementById("gl-from"); if (f) f.value = "";
          const t = document.getElementById("gl-to"); if (t) t.value = "";
          const tr = document.getElementById("gl-tree"); if (tr) tr.value = "";
        } else if (id === "gl-from" || id === "gl-to") {
          const q = document.getElementById("gl-q"); if (q) q.value = "";
          const tr = document.getElementById("gl-tree"); if (tr) tr.value = "";
        } else if (id === "gl-tree") {
          const q = document.getElementById("gl-q"); if (q) q.value = "";
          const f = document.getElementById("gl-from"); if (f) f.value = "";
          const t = document.getElementById("gl-to"); if (t) t.value = "";
        }
      });

      document.addEventListener("submit", (ev) => {
        if (ev.target && ev.target.id === "gl-form") {
          ev.preventDefault();
          runView(readInputsToParams(), true);
        }
      });

      document.addEventListener("click", (ev) => {
        const app = getApp();
        if (!app || !app.contains(ev.target)) return;

        if (ev.target && ev.target.id === "gl-btn-search") {
          const q = ((document.getElementById("gl-q") || {}).value || "").trim();
          const brah = (document.getElementById("gl-brah") || {}).checked ? "1" : "0";
          runView({ q, brah }, true);
          return;
        }
        if (ev.target && ev.target.id === "gl-btn-path") {
          const from = ((document.getElementById("gl-from") || {}).value || "").trim();
          const to = ((document.getElementById("gl-to") || {}).value || "").trim();
          runView({ from, to }, true);
          return;
        }
        if (ev.target && ev.target.id === "gl-btn-tree") {
          const tree = ((document.getElementById("gl-tree") || {}).value || "").trim();
          const dir = (document.getElementById("gl-dir") || {}).value || "ancestors";
          const depth = (document.getElementById("gl-depth") || {}).value || "4";
          runView({ tree, dir, depth }, true);
          return;
        }

        const personLink = ev.target.closest("a.gl-person-link");
        if (personLink) {
          ev.preventDefault();
          const pid = personLink.getAttribute("data-person-id");
          applyParamsToInputs({ id: pid });
          runView({ id: pid }, true);
          return;
        }

        const walkBtn = ev.target.closest(".gl-walk-btn");
        if (walkBtn) {
          const pid = walkBtn.getAttribute("data-person-id");
          const dir = walkBtn.getAttribute("data-dir") || "ancestors";
          const params = { tree: pid, dir, depth: "5" };
          applyParamsToInputs(params);
          runView(params, true);
          return;
        }

        const pathBtn = ev.target.closest(".gl-path-root-btn");
        if (pathBtn) {
          const params = {
            from: pathBtn.getAttribute("data-from"),
            to: pathBtn.getAttribute("data-to"),
          };
          applyParamsToInputs(params);
          runView(params, true);
          return;
        }

        const presetBtn = ev.target.closest(".gl-preset-btn");
        if (presetBtn) {
          const params = {};
          for (const k of ["id", "q", "from", "to", "tree", "dir", "depth", "brah"]) {
            const val = presetBtn.getAttribute(`data-${k}`);
            if (val !== null) params[k] = val;
          }
          applyParamsToInputs(params);
          runView(params, true);
          return;
        }

        if (ev.target && ev.target.id === "gl-reset") {
          applyParamsToInputs({ id: "6000000001408151471" });
          runView({ id: "6000000001408151471" }, true);
        }
      });
    }

    function hydrate() {
      const app = getApp();
      if (!app) return;
      wireDelegatedEvents();
      const sp = new URLSearchParams(window.location.search);
      const params = {};
      for (const [k, v] of sp.entries()) params[k] = v;
      if (!params.id && !params.q && !params.from && !params.tree) {
        params.id = "6000000001408151471";
      }
      applyParamsToInputs(params);
      runView(params, false);
    }

    document.addEventListener("DOMContentLoaded", hydrate);
    document.addEventListener("sdThemeDone", hydrate);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      parseGenealogyToml,
      findPeople,
      shortestKinshipPath,
      edgeGenerationDelta,
      annotatePathLevels,
      walkLineage,
    };
  }
})(typeof window !== "undefined" ? window : globalThis);

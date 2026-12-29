/* Thin JS/UI wrapper over the Rust WASM genealogy engine (`genealogy_wasm.wasm` -> `genealogy_core` -> `sanscript`).
 *
 * All TOML parsing, Indic phonetic normalization (`sanscript::normalize_indic_token`),
 * fuzzy/regex search, n-shortest-path graph search, common-ancestor discovery, and
 * lineage walking execute in Rust WASM; JS handles only WASM marshaling and DOM UI.
 *
 * Pure helpers are exported via `module.exports` for Node unit tests.
 */
(function (root) {
  "use strict";

  const DATA_URL_DEFAULT = "/interests/private/genealogy/geni_tree.toml.gz";
  const WASM_URL_DEFAULT = "/js/genealogy_wasm.wasm";
  const DEFAULT_PATH_COUNT = 3;

  function createWasmClient(instance) {
    const ex = instance.exports;
    let TextEncoderCtor = typeof TextEncoder !== "undefined" ? TextEncoder : null;
    let TextDecoderCtor = typeof TextDecoder !== "undefined" ? TextDecoder : null;
    if ((!TextEncoderCtor || !TextDecoderCtor) && typeof require === "function") {
      const util = require("util");
      TextEncoderCtor = TextEncoderCtor || util.TextEncoder;
      TextDecoderCtor = TextDecoderCtor || util.TextDecoder;
    }
    const enc = new TextEncoderCtor();
    const dec = new TextDecoderCtor("utf-8");
    const outLenPtr = ex.geni_alloc(8);

    function allocStr(str) {
      const bytes = enc.encode(String(str == null ? "" : str));
      const ptr = ex.geni_alloc(bytes.length);
      if (bytes.length > 0) {
        new Uint8Array(ex.memory.buffer).set(bytes, ptr);
      }
      return { ptr, len: bytes.length };
    }

    function readOut(ptr) {
      const len = new DataView(ex.memory.buffer).getUint32(outLenPtr, true);
      const txt = dec.decode(new Uint8Array(ex.memory.buffer, ptr, len));
      ex.geni_dealloc(ptr);
      return txt;
    }

    function withStr1(s1, fn) {
      const a = allocStr(s1);
      try {
        return readOut(fn(a.ptr, a.len));
      } finally {
        ex.geni_dealloc(a.ptr);
      }
    }

    function withStr2(s1, s2, fn) {
      const a = allocStr(s1);
      const b = allocStr(s2);
      try {
        return readOut(fn(a.ptr, a.len, b.ptr, b.len));
      } finally {
        ex.geni_dealloc(a.ptr);
        ex.geni_dealloc(b.ptr);
      }
    }

    return {
      loadToml(tomlText) {
        const res = JSON.parse(withStr1(tomlText, (p, l) => ex.geni_load_toml(p, l, outLenPtr)));
        if (res.error) throw new Error(res.error);
        return res;
      },
      loadJson(jsonText) {
        const res = JSON.parse(withStr1(jsonText, (p, l) => ex.geni_load_json(p, l, outLenPtr)));
        if (res.error) throw new Error(res.error);
        return res;
      },
      getPerson(idOrQuery) {
        return JSON.parse(withStr1(idOrQuery, (p, l) => ex.geni_get_person(p, l, outLenPtr)));
      },
      findPeople(query, brahOnly, fuzzy, regex, limit) {
        return JSON.parse(
          withStr1(query, (p, l) =>
            ex.geni_find_people(p, l, brahOnly ? 1 : 0, fuzzy ? 1 : 0, regex ? 1 : 0, limit || 150, outLenPtr)
          )
        );
      },
      shortestPaths(fromQ, toQ, n, chordless, fuzzy, regex) {
        return JSON.parse(
          withStr2(fromQ, toQ, (p1, l1, p2, l2) =>
            ex.geni_shortest_paths(p1, l1, p2, l2, n, chordless ? 1 : 0, fuzzy ? 1 : 0, regex ? 1 : 0, outLenPtr)
          )
        );
      },
      commonAncestors(fromQ, toQ, maxGen, fuzzy, regex) {
        return JSON.parse(
          withStr2(fromQ, toQ, (p1, l1, p2, l2) =>
            ex.geni_common_ancestors(p1, l1, p2, l2, maxGen, fuzzy ? 1 : 0, regex ? 1 : 0, outLenPtr)
          )
        );
      },
      walkLineage(startQ, ancestors, maxDepth, fuzzy, regex) {
        return JSON.parse(
          withStr1(startQ, (p, l) =>
            ex.geni_walk_lineage(p, l, ancestors ? 1 : 0, maxDepth, fuzzy ? 1 : 0, regex ? 1 : 0, outLenPtr)
          )
        );
      },
      normalizeIndicToken(raw) {
        return withStr1(raw, (p, l) => ex.geni_normalize_indic_token(p, l, outLenPtr));
      },
      annotatePathLevels(steps) {
        const res = JSON.parse(
          withStr1(JSON.stringify(steps || []), (p, l) => ex.geni_annotate_path_levels(p, l, outLenPtr))
        );
        if (res.error) throw new Error(res.error);
        return res;
      },
    };
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fetchBytesWithXhrFallback(url) {
    if (typeof window !== "undefined" && window.location && window.location.protocol === "file:") {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", url, true);
        xhr.responseType = "arraybuffer";
        xhr.onload = () => {
          if (xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300)) {
            resolve(xhr.response);
          } else {
            reject(new Error(`HTTP ${xhr.status} fetching ${url}`));
          }
        };
        xhr.onerror = () => reject(new Error(`Network error fetching ${url}`));
        xhr.send();
      });
    }
    return fetch(url).then((resp) => {
      if (!resp.ok) throw new Error(`HTTP ${resp.status} fetching ${url}`);
      return resp.arrayBuffer();
    });
  }

  async function fetchGunzipText(url) {
    const buf = await fetchBytesWithXhrFallback(url);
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

  async function loadWasmBrowser(wasmUrl) {
    if (
      typeof WebAssembly.instantiateStreaming === "function" &&
      (!window.location || window.location.protocol !== "file:")
    ) {
      try {
        const resp = await fetch(wasmUrl);
        if (!resp.ok) throw new Error(`HTTP ${resp.status} fetching ${wasmUrl}`);
        const ct = (resp.headers.get("content-type") || "").toLowerCase();
        if (ct.includes("wasm")) {
          const { instance } = await WebAssembly.instantiateStreaming(resp, {});
          return createWasmClient(instance);
        }
        const buf = await resp.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(buf, {});
        return createWasmClient(instance);
      } catch (err) {
        // Fallback if server MIME is not application/wasm
        const buf = await fetchBytesWithXhrFallback(wasmUrl);
        const { instance } = await WebAssembly.instantiate(buf, {});
        return createWasmClient(instance);
      }
    }
    const buf = await fetchBytesWithXhrFallback(wasmUrl);
    const { instance } = await WebAssembly.instantiate(buf, {});
    return createWasmClient(instance);
  }

  // Browser UI Controller
  if (typeof document !== "undefined") {
    let wasmClient = null;
    let cachedSummary = null;
    let loadingPromise = null;
    let wired = false;

    function getApp() {
      return document.getElementById("genealogy-lookup-app");
    }

    function getDataUrl() {
      const app = getApp();
      return (app && app.getAttribute("data-source-url")) || DATA_URL_DEFAULT;
    }

    function getWasmUrl() {
      const app = getApp();
      return (app && app.getAttribute("data-wasm-url")) || WASM_URL_DEFAULT;
    }

    function setStatus(msg, isErr) {
      const el = document.getElementById("gl-status");
      if (!el) return;
      el.textContent = msg;
      el.className = isErr ? "cl-status cl-error" : "cl-status";
    }

    async function ensureLoaded() {
      if (wasmClient && cachedSummary) return { wasm: wasmClient, summary: cachedSummary };
      if (!loadingPromise) {
        const dataUrl = getDataUrl();
        const wasmUrl = getWasmUrl();
        setStatus(`Loading Rust WASM engine & genealogy database (${dataUrl})...`, false);
        loadingPromise = Promise.all([loadWasmBrowser(wasmUrl), fetchGunzipText(dataUrl)])
          .then(([client, txt]) => {
            wasmClient = client;
            cachedSummary = client.loadToml(txt);
            setStatus(
              `Loaded ${cachedSummary.total_people} people (${cachedSummary.brahmana_count} brāhmaṇa-branch, ${cachedSummary.union_count} unions; scraped ${cachedSummary.scraped_at || "?"}).`,
              false
            );
            return { wasm: wasmClient, summary: cachedSummary };
          })
          .catch((err) => {
            loadingPromise = null;
            setStatus(`Failed loading genealogy data: ${err.message}`, true);
            throw err;
          });
      }
      return loadingPromise;
    }

    function chipHtml(c, prefixLabel) {
      if (!c) return "";
      const yr = c.birth_year ? ` (b.${escHtml(c.birth_year)})` : "";
      const prefix = prefixLabel ? `<span class="cl-sub-note">${escHtml(prefixLabel)}:</span> ` : "";
      return `${prefix}<a href="?id=${encodeURIComponent(c.id)}" class="gl-person-link" data-person-id="${escHtml(c.id)}">${escHtml(c.name || c.id)}${yr}</a>`;
    }

    function renderPersonCard(p) {
      const relRoot = p.rel_to_root ? `<span class="cl-badge">${escHtml(p.rel_to_root)}</span>` : "";
      const relSpouse = p.rel_to_spouse ? `<span class="cl-badge">Spouse side: ${escHtml(p.rel_to_spouse)}</span>` : "";
      const capped = p.capped_branch_hop != null ? `<span class="cl-badge">Capped non-brāhmaṇa hop ${p.capped_branch_hop}</span>` : "";
      const deadBadge = p.deceased ? `<span class="cl-badge">Deceased</span>` : "";

      const listChips = (chips) =>
        chips && chips.length ? chips.map((c) => chipHtml(c)).join(" · ") : `<span class="cl-sub-note">—</span>`;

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
            <button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(p.root_id)}" data-to="${escHtml(p.id)}">Path from Vishvas</button>
            <button type="button" class="cl-preset-btn gl-common-btn" data-from="${escHtml(p.root_id)}" data-to="${escHtml(p.id)}" data-common="8">Common Ancestors w/ Vishvas (8 gen)</button>
            ${p.spouse_root_id ? `<button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(p.spouse_root_id)}" data-to="${escHtml(p.id)}">Path from Shruthi</button>` : ""}
            ${p.spouse_root_id ? `<button type="button" class="cl-preset-btn gl-common-btn" data-from="${escHtml(p.spouse_root_id)}" data-to="${escHtml(p.id)}" data-common="8">Common Ancestors w/ Shruthi (8 gen)</button>` : ""}
          </div>
        </div>`;
    }

    function renderSearchTable(res) {
      if (!res.total) {
        return `<p class="cl-empty">No matching profiles found.</p>`;
      }
      const rowsHtml = res.hits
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
              <td class="cl-nowrap">${p.parents_count}P · ${p.spouses_count}S · ${p.children_count}C</td>
            </tr>`;
        })
        .join("");

      return `
        <div class="cl-summary-bar">
          <strong>${res.total} match(es)</strong>
          ${res.total > res.hits.length ? `<span class="cl-sub-note">Showing first ${res.hits.length}; refine query to narrow.</span>` : ""}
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

    function renderPath(wasm, fromQ, toQ, opts) {
      const pathOpts = opts || {};
      const targetN = Math.max(1, parseInt(pathOpts.n || pathOpts.paths || DEFAULT_PATH_COUNT, 10) || DEFAULT_PATH_COUNT);
      const includeDetours = pathOpts.detours === "1" || pathOpts.detours === true || pathOpts.chordless === false;
      const fuzzy = pathOpts.fuzzy !== "0";
      const regex = pathOpts.regex === "1";

      const res = wasm.shortestPaths(fromQ, toQ, targetN, !includeDetours, fuzzy, regex);
      if (res.error) {
        return `<p class="cl-empty${res.error.includes("Invalid regular expression") ? " cl-status cl-error" : ""}">${escHtml(res.error)}</p>`;
      }
      const paths = res.paths || [];
      if (!paths.length) {
        return `<p class="cl-empty">No kinship path found between ${escHtml(res.from.name)} and ${escHtml(res.to.name)}.</p>`;
      }

      const lenCounts = new Map();
      for (const steps of paths) {
        const hops = steps.length - 1;
        lenCounts.set(hops, (lenCounts.get(hops) || 0) + 1);
      }
      const breakdown = [...lenCounts.entries()]
        .map(([hops, count]) => `${count} &times; ${hops} hop${hops === 1 ? "" : "s"}`)
        .join(", ");

      const expandLimit = Math.max(targetN, 6);
      const pathCards = paths
        .map((steps, pIdx) => {
          const hops = steps.length - 1;
          const listItems = steps
            .map((s, idx) => {
              const indent = "--".repeat(s.level);
              const arrow =
                idx === 0
                  ? `${indent ? `${indent} ` : ""}Start:`
                  : `${indent}[<strong>${escHtml(s.edge)}</strong>]--&gt;`;
              return `<li style="margin:0.3rem 0;"><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${arrow}</span> ${chipHtml(s)}</li>`;
            })
            .join("");
          const chainSummary = steps.map((s) => escHtml(s.name || s.id)).join(" &rarr; ");
          const isOpen = paths.length <= 8 || pIdx < expandLimit || (hops === res.min_hops && pIdx < 12);
          return `
            <details class="cl-form-card" style="margin-top:0.65rem;"${isOpen ? " open" : ""}>
              <summary style="cursor:pointer;font-weight:600;">
                Path ${pIdx + 1} (${hops} hop${hops === 1 ? "" : "s"})
                <span class="cl-sub-note" style="font-weight:400;margin-left:0.35rem;">${chainSummary}</span>
              </summary>
              <ol style="padding-left:1.3rem;margin:0.6rem 0 0.2rem;">${listItems}</ol>
            </details>`;
        })
        .join("");

      const modeNote = includeDetours ? "including shortcut detours" : "chordless (shortcut detours hidden)";
      const truncNote = res.truncated
        ? `<p class="cl-status cl-error" style="margin-top:0.5rem;">Search limit reached at ${res.searched_up_to_hops} hop(s); showing the ${paths.length} path(s) found so far.</p>`
        : paths.length < targetN
          ? `<p class="cl-sub-note" style="margin-top:0.4rem;">Fewer than ${targetN} ${includeDetours ? "simple" : "chordless"} path(s) found within ${res.searched_up_to_hops} hops.${!includeDetours ? ' Try checking "Include shortcut detours" if you want nuclear-family triangle variants.' : ""}</p>`
          : "";

      return `
        <div class="cl-summary-bar" style="margin-top:0.85rem;">
          <div>
            <strong>${paths.length} path${paths.length === 1 ? "" : "s"}</strong>
            (${breakdown}; requested <code>n=${targetN}</code> + ties, ${escHtml(modeNote)})
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <span class="cl-sub-note">${chipHtml(res.from)} &rarr; ${chipHtml(res.to)}</span>
            <button type="button" class="cl-preset-btn gl-common-btn" data-from="${escHtml(res.from.id)}" data-to="${escHtml(res.to.id)}" data-common="8">Common Ancestors (8 gen)</button>
          </div>
        </div>
        ${truncNote}
        ${pathCards}`;
    }

    function generationLabel(d) {
      if (d === 0) return "0 (self)";
      if (d === 1) return "1 (parent)";
      if (d === 2) return "2 (grandparent)";
      if (d === 3) return "3 (great-grandparent)";
      return `${d} (${d - 2}&times;great-grandparent)`;
    }

    function renderCommonAncestors(wasm, fromQ, toQ, maxGenerations, searchOpts) {
      const fuzzy = !searchOpts || searchOpts.fuzzy !== false;
      const regex = Boolean(searchOpts && searchOpts.regex);
      const maxGen = Math.max(1, Math.min(20, parseInt(maxGenerations, 10) || 8));
      const res = wasm.commonAncestors(fromQ, toQ, maxGen, fuzzy, regex);
      if (res.error) {
        return `<p class="cl-empty${res.error.includes("Invalid regular expression") ? " cl-status cl-error" : ""}">${escHtml(res.error)}</p>`;
      }
      const pA = res.from;
      const pB = res.to;

      const headerBar = `
        <div class="cl-summary-bar" style="margin-top:0.85rem;">
          <div>
            <strong>${res.common.length} common ancestor${res.common.length === 1 ? "" : "s"}</strong> within ${res.max_generations} generations
            <span class="cl-sub-note">(${res.common.filter((c) => c.is_lowest).length} nearest / MRCA; searched ${res.ancestors_a} ancestors of ${escHtml(pA.name)} &amp; ${res.ancestors_b} of ${escHtml(pB.name)})</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <span class="cl-sub-note">${chipHtml(pA)} &amp; ${chipHtml(pB)}</span>
            <button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(pA.id)}" data-to="${escHtml(pB.id)}">Find Kinship Path</button>
          </div>
        </div>`;

      if (!res.common.length) {
        return `${headerBar}<p class="cl-empty">No common blood ancestors found within ${res.max_generations} generations. Try "Find Kinship Path" for marriage or in-law connections.</p>`;
      }

      const formatChain = (chips) =>
        chips
          .slice()
          .reverse()
          .map((c) => chipHtml(c))
          .join(" &rarr; ");

      const rowsHtml = res.common
        .map((c) => {
          const yr =
            c.birth_year || c.death_year
              ? `${c.birth_year || "?"}–${c.death_year || ""}`
              : c.deceased
                ? "dec."
                : "—";
          const mrcaBadge = c.is_lowest ? ` <span class="cl-badge">Nearest (MRCA)</span>` : "";
          return `
            <tr>
              <td>${chipHtml(c)}${mrcaBadge}</td>
              <td class="cl-nowrap">Gen ${generationLabel(c.gen_a)}</td>
              <td class="cl-nowrap">Gen ${generationLabel(c.gen_b)}</td>
              <td class="cl-nowrap">${escHtml(yr)}</td>
              <td>
                <div><strong>${escHtml(pA.name)}:</strong> ${formatChain(c.lineage_a)}</div>
                <div style="margin-top:0.25rem;"><strong>${escHtml(pB.name)}:</strong> ${formatChain(c.lineage_b)}</div>
              </td>
            </tr>`;
        })
        .join("");

      return `
        ${headerBar}
        <div class="cl-table-wrap">
          <table class="cl-table">
            <thead>
              <tr>
                <th>Common Ancestor</th>
                <th>From ${escHtml(pA.name)}</th>
                <th>From ${escHtml(pB.name)}</th>
                <th>Years</th>
                <th>Descent Lineages</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>`;
    }

    function renderTree(wasm, startQ, dir, depth, searchOpts) {
      const isAnc = dir !== "descendants";
      const fuzzy = !searchOpts || searchOpts.fuzzy !== false;
      const regex = Boolean(searchOpts && searchOpts.regex);
      const res = wasm.walkLineage(startQ, isAnc, Math.max(1, Math.min(12, depth || 4)), fuzzy, regex);
      if (res.error) {
        return `<p class="cl-empty${res.error.includes("Invalid regular expression") ? " cl-status cl-error" : ""}">${escHtml(res.error)}</p>`;
      }
      const items = res.items || [];
      if (!items.length) {
        return `<p class="cl-empty">No ${isAnc ? "ancestors" : "descendants"} recorded for ${escHtml(res.start.name)}.</p>`;
      }
      const rows = items
        .map((w) => {
          const indent = (w.depth - 1) * 1.1;
          const yr = w.birth_year || w.death_year ? ` (${escHtml(w.birth_year || "?")}–${escHtml(w.death_year || "")})` : "";
          return `<div style="padding-left:${indent}rem;margin:0.25rem 0;">
            <span class="cl-badge">Gen ${w.depth}</span> ${chipHtml(w)} <span class="cl-sub-note">${yr}</span>
          </div>`;
        })
        .join("");
      return `
        <div class="cl-form-card" style="margin-top:0.85rem;">
          <h3 style="margin-top:0;">${isAnc ? "Ancestors" : "Descendants"} of ${chipHtml(res.start)} (${items.length} people)</h3>
          ${rows}
        </div>`;
    }

    let activeViewSeq = 0;

    function readUrlParams() {
      const sp = new URLSearchParams(window.location.search);
      const params = {};
      for (const [k, v] of sp.entries()) params[k] = v;
      if (!params.id && !params.q && !params.from && !params.tree) {
        params.id = "6000000001408151471";
      }
      return params;
    }

    function updateUrl(paramsObj) {
      const url = new URL(window.location.href);
      url.search = "";
      for (const [k, v] of Object.entries(paramsObj)) {
        if (v !== undefined && v !== null && String(v).trim() !== "") {
          url.searchParams.set(k, String(v));
        }
      }
      const nextUrl = url.toString();
      if (nextUrl !== window.location.href) {
        window.history.pushState(paramsObj, "", nextUrl);
      }
    }

    async function runView(paramsObj, pushUrl) {
      const outEl = document.getElementById("gl-results");
      if (!outEl) return;
      const seq = ++activeViewSeq;
      if (pushUrl) updateUrl(paramsObj);
      let loaded;
      try {
        loaded = await ensureLoaded();
      } catch (_) {
        return;
      }
      if (seq !== activeViewSeq) return;
      const { wasm, summary } = loaded;
      const searchOpts = { fuzzy: paramsObj.fuzzy !== "0", regex: paramsObj.regex === "1" };

      if (paramsObj.id) {
        const p = wasm.getPerson(paramsObj.id);
        outEl.innerHTML = p && !p.error ? renderPersonCard(p) : `<p class="cl-empty">${escHtml((p && p.error) || `Profile ID ${paramsObj.id} not found.`)}</p>`;
        return;
      }
      if (paramsObj.from && paramsObj.to && paramsObj.common) {
        outEl.innerHTML = renderCommonAncestors(wasm, paramsObj.from, paramsObj.to, parseInt(paramsObj.common, 10) || 8, searchOpts);
        return;
      }
      if (paramsObj.from && paramsObj.to) {
        outEl.innerHTML = renderPath(wasm, paramsObj.from, paramsObj.to, paramsObj);
        return;
      }
      if (paramsObj.tree) {
        outEl.innerHTML = renderTree(wasm, paramsObj.tree, paramsObj.dir || "ancestors", parseInt(paramsObj.depth || "4", 10), searchOpts);
        return;
      }
      const q = (paramsObj.q || "").trim() || summary.root_id;
      const brahOnly = paramsObj.brah === "1";
      const sRes = wasm.findPeople(q, brahOnly, searchOpts.fuzzy, searchOpts.regex, 150);
      if (sRes.error) {
        setStatus(sRes.error, true);
        outEl.innerHTML = `<p class="cl-empty cl-status cl-error">${escHtml(sRes.error)}</p>`;
        return;
      }
      if (sRes.single_card) {
        outEl.innerHTML = renderPersonCard(sRes.single_card);
      } else {
        outEl.innerHTML = renderSearchTable(sRes);
      }
    }

    function readInputsToParams() {
      const q = (document.getElementById("gl-q") || {}).value || "";
      const from = (document.getElementById("gl-from") || {}).value || "";
      const to = (document.getElementById("gl-to") || {}).value || "";
      const n = (document.getElementById("gl-n") || {}).value || String(DEFAULT_PATH_COUNT);
      const detours = (document.getElementById("gl-detours") || {}).checked ? "1" : "0";
      const tree = (document.getElementById("gl-tree") || {}).value || "";
      const dir = (document.getElementById("gl-dir") || {}).value || "ancestors";
      const depth = (document.getElementById("gl-depth") || {}).value || "4";
      const brah = (document.getElementById("gl-brah") || {}).checked ? "1" : "0";
      const fuzzyEl = document.getElementById("gl-fuzzy");
      const fuzzy = !fuzzyEl || fuzzyEl.checked ? "1" : "0";
      const regex = (document.getElementById("gl-regex") || {}).checked ? "1" : "0";
      if (from.trim() && to.trim()) {
        const res = { from: from.trim(), to: to.trim(), n: String(Math.max(1, parseInt(n, 10) || DEFAULT_PATH_COUNT)) };
        if (detours === "1") res.detours = "1";
        if (fuzzy === "0") res.fuzzy = "0";
        if (regex === "1") res.regex = "1";
        return res;
      }
      if (tree.trim()) {
        const res = { tree: tree.trim(), dir, depth, brah };
        if (fuzzy === "0") res.fuzzy = "0";
        if (regex === "1") res.regex = "1";
        return res;
      }
      const res = { q: q.trim(), brah };
      if (fuzzy === "0") res.fuzzy = "0";
      if (regex === "1") res.regex = "1";
      return res;
    }

    function applyParamsToInputs(params) {
      const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ""; };
      setVal("gl-q", params.q || "");
      setVal("gl-from", params.from || "");
      setVal("gl-to", params.to || "");
      setVal("gl-n", params.n || params.paths || String(DEFAULT_PATH_COUNT));
      const detCb = document.getElementById("gl-detours");
      if (detCb) detCb.checked = params.detours === "1";
      setVal("gl-tree", params.tree || "");
      setVal("gl-dir", params.dir || "ancestors");
      setVal("gl-depth", params.depth || "4");
      const cb = document.getElementById("gl-brah");
      if (cb) cb.checked = params.brah === "1";
      const fzCb = document.getElementById("gl-fuzzy");
      if (fzCb) fzCb.checked = params.fuzzy !== "0";
      const rxCb = document.getElementById("gl-regex");
      if (rxCb) rxCb.checked = params.regex === "1";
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
        } else if (id === "gl-from" || id === "gl-to" || id === "gl-n") {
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
          const fuzzyEl = document.getElementById("gl-fuzzy");
          const fuzzy = !fuzzyEl || fuzzyEl.checked ? "1" : "0";
          const regex = (document.getElementById("gl-regex") || {}).checked ? "1" : "0";
          const params = { q, brah };
          if (fuzzy === "0") params.fuzzy = "0";
          if (regex === "1") params.regex = "1";
          runView(params, true);
          return;
        }
        if (ev.target && ev.target.id === "gl-btn-path") {
          const from = ((document.getElementById("gl-from") || {}).value || "").trim();
          const to = ((document.getElementById("gl-to") || {}).value || "").trim();
          if (!from || !to) {
            const outEl = document.getElementById("gl-results");
            if (outEl) outEl.innerHTML = `<p class="cl-empty">Enter both "From" and "To" people to find kinship paths.</p>`;
            return;
          }
          const n = String(Math.max(1, parseInt((document.getElementById("gl-n") || {}).value || DEFAULT_PATH_COUNT, 10) || DEFAULT_PATH_COUNT));
          const detours = (document.getElementById("gl-detours") || {}).checked ? "1" : undefined;
          const params = { from, to, n };
          if (detours) params.detours = detours;
          runView(params, true);
          return;
        }
        if (ev.target && ev.target.id === "gl-btn-common") {
          const from = ((document.getElementById("gl-from") || {}).value || "").trim();
          const to = ((document.getElementById("gl-to") || {}).value || "").trim();
          if (!from || !to) {
            const outEl = document.getElementById("gl-results");
            if (outEl) outEl.innerHTML = `<p class="cl-empty">Enter both "From" and "To" people to find common ancestors within 8 generations.</p>`;
            return;
          }
          runView({ from, to, common: "8" }, true);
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
          const n = String(Math.max(1, parseInt((document.getElementById("gl-n") || {}).value || DEFAULT_PATH_COUNT, 10) || DEFAULT_PATH_COUNT));
          const detours = (document.getElementById("gl-detours") || {}).checked ? "1" : undefined;
          const params = {
            from: pathBtn.getAttribute("data-from"),
            to: pathBtn.getAttribute("data-to"),
            n,
          };
          if (detours) params.detours = detours;
          applyParamsToInputs(params);
          runView(params, true);
          return;
        }

        const commonBtn = ev.target.closest(".gl-common-btn");
        if (commonBtn) {
          const params = {
            from: commonBtn.getAttribute("data-from"),
            to: commonBtn.getAttribute("data-to"),
            common: commonBtn.getAttribute("data-common") || "8",
          };
          applyParamsToInputs(params);
          runView(params, true);
          return;
        }

        const presetBtn = ev.target.closest(".gl-preset-btn");
        if (presetBtn) {
          const params = {};
          for (const k of ["id", "q", "from", "to", "n", "detours", "common", "tree", "dir", "depth", "brah", "fuzzy", "regex"]) {
            const val = presetBtn.getAttribute(`data-${k}`);
            if (val !== null) params[k] = val;
          }
          if (params.from && params.to && !params.n && !params.common) {
            params.n = (document.getElementById("gl-n") || {}).value || String(DEFAULT_PATH_COUNT);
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
      window.addEventListener("popstate", () => {
        const app = getApp();
        if (!app) return;
        const params = readUrlParams();
        applyParamsToInputs(params);
        runView(params, false);
      });
    }

    function hydrate() {
      const app = getApp();
      if (!app) return;
      wireDelegatedEvents();
      const params = readUrlParams();
      applyParamsToInputs(params);
      runView(params, false);
    }

    document.addEventListener("DOMContentLoaded", hydrate);
    document.addEventListener("sdThemeDone", hydrate);
  }

  // Node CommonJS wrapper backed by Rust WASM for unit tests
  if (typeof module !== "undefined" && module.exports) {
    const fs = require("fs");
    const path = require("path");
    const wasmBytes = fs.readFileSync(path.join(__dirname, "genealogy_wasm.wasm"));
    const wasmInst = new WebAssembly.Instance(new WebAssembly.Module(wasmBytes), {});
    const client = createWasmClient(wasmInst);
    let lastGenToken = null;

    function ensureGenLoaded(gen) {
      if (gen && gen._wasmToken && gen._wasmToken === lastGenToken) return;
      if (gen && gen._wasmToken && gen._rawToml) {
        client.loadToml(gen._rawToml);
        lastGenToken = gen._wasmToken;
        return;
      }
      const token = Symbol("gen");
      client.loadJson(
        JSON.stringify({
          root_id: (gen && gen.root_id) || "",
          spouse_root_id: (gen && gen.spouse_root_id) || null,
          scraped_at: (gen && gen.scraped_at) || "",
          total_people: (gen && gen.total_people) || 0,
          people: (gen && gen.people) || {},
          unions: (gen && gen.unions) || [],
        })
      );
      lastGenToken = token;
      if (gen && typeof gen === "object") gen._wasmToken = token;
    }

    module.exports = {
      normalizeIndicToken(raw) {
        return client.normalizeIndicToken(raw);
      },
      parseGenealogyToml(text) {
        const summary = client.loadToml(text);
        const token = Symbol("gen");
        lastGenToken = token;
        return {
          ...summary,
          _wasmToken: token,
          _rawToml: text,
        };
      },
      findPeople(gen, query, brahmanaOnly, options) {
        ensureGenLoaded(gen);
        const opts = options || {};
        const res = client.findPeople(
          query,
          Boolean(brahmanaOnly),
          opts.fuzzy !== false,
          Boolean(opts.regex),
          100000
        );
        if (res.error) throw new Error(res.error);
        return res.hits;
      },
      findKinshipPathsDetailed(gen, fromId, toId, n, options) {
        ensureGenLoaded(gen);
        const opts = options || {};
        const res = client.shortestPaths(
          fromId,
          toId,
          Math.max(1, parseInt(n, 10) || DEFAULT_PATH_COUNT),
          opts.chordless !== false,
          true,
          false
        );
        if (res.error) {
          return { paths: [], minHops: null, truncated: false, searchedUpToHops: 0 };
        }
        return {
          paths: (res.paths || []).map((steps) => steps.map((s) => ({ id: s.id, edge: s.edge }))),
          minHops: res.min_hops,
          truncated: res.truncated,
          searchedUpToHops: res.searched_up_to_hops,
        };
      },
      shortestKinshipPaths(gen, fromId, toId, n, options) {
        return module.exports.findKinshipPathsDetailed(gen, fromId, toId, n, options).paths;
      },
      shortestKinshipPath(gen, fromId, toId) {
        const paths = module.exports.shortestKinshipPaths(gen, fromId, toId, 1, { chordless: false });
        return paths.length ? paths[0] : null;
      },
      annotatePathLevels(steps) {
        return client.annotatePathLevels(steps);
      },
      walkLineage(gen, startId, ancestors, maxDepth) {
        ensureGenLoaded(gen);
        const res = client.walkLineage(startId, ancestors !== false, maxDepth || 4, false, false);
        if (res.error) return [];
        return (res.items || []).map((w) => ({ depth: w.depth, id: w.id }));
      },
      findCommonAncestors(gen, idA, idB, maxGenerations) {
        ensureGenLoaded(gen);
        const res = client.commonAncestors(idA, idB, maxGenerations || 8, false, false);
        if (res.error) {
          return { maxGenerations: maxGenerations || 8, ancestorsA: 0, ancestorsB: 0, common: [] };
        }
        return {
          maxGenerations: res.max_generations,
          ancestorsA: res.ancestors_a,
          ancestorsB: res.ancestors_b,
          common: (res.common || []).map((c) => ({
            id: c.id,
            genA: c.gen_a,
            genB: c.gen_b,
            isLowest: c.is_lowest,
            lineageA: (c.lineage_a || []).map((x) => x.id),
            lineageB: (c.lineage_b || []).map((x) => x.id),
          })),
        };
      },
    };
  }
})(typeof window !== "undefined" ? window : globalThis);

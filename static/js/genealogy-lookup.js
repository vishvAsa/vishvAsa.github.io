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

  function devanagariToPhonetic(str) {
    const consonants = {
      क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "G",
      च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "J",
      ट: "T", ठ: "Th", ड: "D", ढ: "Dh", ण: "N",
      त: "t", थ: "th", द: "d", ध: "dh", न: "n",
      प: "p", फ: "ph", ब: "b", भ: "bh", म: "m",
      य: "y", र: "r", ल: "l", ळ: "L", व: "v",
      श: "sh", ष: "Sh", स: "s", ह: "h",
      क़: "k", ख़: "kh", ग़: "g", ज़: "j", ड़: "D", ढ़: "Dh", फ़: "f",
    };
    const matras = {
      "ा": "a", "ि": "i", "ी": "I", "ु": "u", "ू": "U", "ृ": "R", "ॄ": "R",
      "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "्": "",
    };
    const vowels = {
      अ: "a", आ: "a", इ: "i", ई: "I", उ: "u", ऊ: "U", ऋ: "R", ॠ: "R",
      ए: "e", ऐ: "ai", ओ: "o", औ: "au",
    };
    let out = "";
    const chars = Array.from(str);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (consonants[ch] !== undefined) {
        out += consonants[ch];
        const nxt = chars[i + 1];
        if (nxt && matras[nxt] !== undefined) {
          out += matras[nxt];
          i++;
        } else {
          out += "a";
        }
      } else if (vowels[ch] !== undefined) {
        out += vowels[ch];
      } else if (ch === "ं" || ch === "ँ") {
        out += "n";
      } else if (ch === "ः") {
        out += "h";
      } else {
        out += ch;
      }
    }
    return out;
  }

  function normalizeIndicToken(raw) {
    let s = String(raw || "").trim();
    if (!s) return "";
    if (/[\u0900-\u097F]/.test(s)) {
      s = devanagariToPhonetic(s);
    }
    s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    // Apply case-sensitive Optitrans/HK markers only when the token has lowercase letters
    // (avoid mangling ALL-CAPS names like KRISHNASWAMY or initial capitals like Manjunath).
    const hasLower = /[a-z]/.test(s);
    if (hasLower) {
      s = s.replace(/([bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ])R(?![aeiouAEIOU])/g, "$1ri");
      s = s.replace(/^R(?=[bcdfghjklmnpqrstvwxyz])/, "ri");
      s = s.replace(/([aeiouAEIOU])M(?=[pPbBmM])/g, "$1m").replace(/([aeiouAEIOU])M/g, "$1n");
      s = s.replace(/jJ/g, "gn").replace(/([aeiouAEIOU])J/g, "$1ny").replace(/([aeiouAEIOU])G/g, "$1n");
    }

    s = s
      .toLowerCase()
      .replace(/x/g, "ks")
      .replace(/jn|gn|gy/g, "gn")
      .replace(/ph|f/g, "p")
      .replace(/bh/g, "b")
      .replace(/dh/g, "d")
      .replace(/th/g, "t")
      .replace(/kh/g, "k")
      .replace(/gh/g, "g")
      .replace(/jh/g, "j")
      .replace(/chh|ch/g, "c")
      .replace(/sh/g, "s")
      .replace(/w/g, "v")
      .replace(/([bcdfghjklmnpqrstvwxyz])ru/g, "$1ri")
      .replace(/ee|ii|ea|ie/g, "i")
      .replace(/oo|uu/g, "u")
      .replace(/aa/g, "a")
      .replace(/aiy|aye/g, "ai")
      .replace(/^iy/g, "ai")
      .replace(/ay/g, "ai")
      .replace(/ou|ow/g, "au")
      .replace(/y\b/g, "i")
      .replace(/([a-z])\1+/g, "$1")
      .replace(/[^a-z0-9]/g, "");

    if (s.length >= 4 && s.endsWith("a")) {
      s = s.slice(0, -1);
    }
    return s;
  }

  function consonantSkeleton(normTok) {
    if (!normTok) return "";
    return normTok[0] + normTok.slice(1).replace(/[aeiou]/g, "");
  }

  function damerauLevenshteinMax(a, b, maxDist) {
    const la = a.length;
    const lb = b.length;
    if (Math.abs(la - lb) > maxDist) return maxDist + 1;
    if (a === b) return 0;
    const dp = new Array(la + 1);
    for (let i = 0; i <= la; i++) {
      dp[i] = new Int16Array(lb + 1);
      dp[i][0] = i;
    }
    for (let j = 0; j <= lb; j++) dp[0][j] = j;
    for (let i = 1; i <= la; i++) {
      let rowMin = maxDist + 1;
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, dp[i - 2][j - 2] + cost);
        }
        dp[i][j] = val;
        if (val < rowMin) rowMin = val;
      }
      if (rowMin > maxDist) return maxDist + 1;
    }
    return dp[la][lb];
  }

  function foldSearchText(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function splitSearchTokens(s) {
    return String(s || "")
      .split(/[^a-zA-Z0-9\u00C0-\u024F\u1E00-\u1EFF\u0900-\u097F]+/)
      .filter(Boolean);
  }

  function parseRegexQuery(q, forceRegex) {
    const m = q.match(/^\/(.+)\/([dgimsuvy]*)$/);
    if (m) {
      const flags = m[2] || "i";
      return new RegExp(m[1], flags);
    }
    if (forceRegex) {
      return new RegExp(q, "i");
    }
    return null;
  }

  function getSearchIndex(gen) {
    const keys = Object.keys(gen.people);
    if (gen._searchIdx && gen._searchIdxCount === keys.length) {
      return gen._searchIdx;
    }
    const normCache = new Map();
    const getNorm = (raw) => {
      let v = normCache.get(raw);
      if (v === undefined) {
        v = normalizeIndicToken(raw);
        normCache.set(raw, v);
      }
      return v;
    };
    const entries = new Array(keys.length);
    for (let i = 0; i < keys.length; i++) {
      const p = gen.people[keys[i]];
      const nameFolded = foldSearchText(p.name);
      const otherRaw = [p.id, p.location || "", p.rel_to_root || "", p.rel_to_spouse || "", p.birth || "", p.death || ""].join(" ");
      const hayFolded = nameFolded + " " + foldSearchText(otherRaw);
      const nameNorms = [];
      const nameSkels = [];
      const rawNameToks = splitSearchTokens(p.name);
      for (let j = 0; j < rawNameToks.length; j++) {
        const nt = getNorm(rawNameToks[j]);
        if (nt) {
          nameNorms.push(nt);
          nameSkels.push(consonantSkeleton(nt));
        }
      }
      const otherNorms = [];
      const rawOtherToks = splitSearchTokens([p.location || "", p.rel_to_root || "", p.rel_to_spouse || ""].join(" "));
      for (let j = 0; j < rawOtherToks.length; j++) {
        const ot = getNorm(rawOtherToks[j]);
        if (ot) otherNorms.push(ot);
      }
      entries[i] = {
        p,
        nameFolded,
        hayFolded,
        nameNorms,
        nameSkels,
        otherNorms,
        relLen: (p.rel_to_root || p.rel_to_spouse || "").length || 999,
      };
    }
    if (keys.length > 1000) {
      gen._searchIdx = entries;
      gen._searchIdxCount = keys.length;
    }
    return entries;
  }

  function findPeople(gen, query, brahmanaOnly, options) {
    const q = String(query || "").trim();
    if (!q || !gen || !gen.people) return [];
    const exact = gen.people[q];
    if (exact && (!brahmanaOnly || exact.capped_branch_hop == null)) {
      return [exact];
    }
    const opts = options || {};
    const useFuzzy = opts.fuzzy !== false;
    const regex = parseRegexQuery(q, opts.regex === true);
    const entries = getSearchIndex(gen);

    if (regex) {
      const hits = [];
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        const p = e.p;
        if (brahmanaOnly && p.capped_branch_hop != null) continue;
        const nameHit = regex.test(p.name) || regex.test(e.nameFolded);
        const otherHit =
          !nameHit &&
          (regex.test(p.id) ||
            regex.test(p.location || "") ||
            regex.test(p.rel_to_root || "") ||
            regex.test(p.rel_to_spouse || "") ||
            regex.test(p.birth || "") ||
            regex.test(p.death || ""));
        if (nameHit || otherHit) {
          hits.push({ p, tier: nameHit ? 0 : 1, relLen: e.relLen });
        }
      }
      hits.sort((a, b) => {
        if (a.tier !== b.tier) return a.tier - b.tier;
        if (a.relLen !== b.relLen) return a.relLen - b.relLen;
        return a.p.name.localeCompare(b.p.name);
      });
      return hits.map((h) => h.p);
    }

    const rawTokens = q.split(/\s+/).filter(Boolean);
    const qSpecs = rawTokens.map((raw) => {
      const folded = foldSearchText(raw);
      const norm = useFuzzy ? normalizeIndicToken(raw) : "";
      const skel = useFuzzy && norm ? consonantSkeleton(norm) : "";
      const isDigits = /^\d+$/.test(folded);
      const maxEdit = !useFuzzy || isDigits ? 0 : norm.length >= 7 ? 2 : norm.length >= 4 ? 1 : 0;
      return { folded, norm, skel, isDigits, maxEdit, editCache: new Map() };
    });

    const tokenEditMatches = (spec, candidateNorm) => {
      let cached = spec.editCache.get(candidateNorm);
      if (cached === undefined) {
        cached = damerauLevenshteinMax(candidateNorm, spec.norm, spec.maxEdit) <= spec.maxEdit;
        spec.editCache.set(candidateNorm, cached);
      }
      return cached;
    };

    const scored = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (brahmanaOnly && e.p.capped_branch_hop != null) continue;

      let worstTier = 0;
      let matchedAll = true;
      for (let ti = 0; ti < qSpecs.length; ti++) {
        const sp = qSpecs[ti];
        let tokTier = 99;
        if (e.nameFolded.includes(sp.folded)) {
          tokTier = 0;
        } else if (e.hayFolded.includes(sp.folded)) {
          tokTier = 1;
        } else if (useFuzzy && !sp.isDigits && sp.norm) {
          if (e.nameNorms.some((nt) => nt === sp.norm || nt.startsWith(sp.norm))) {
            tokTier = 2;
          } else if (sp.norm.length >= 3 && e.nameNorms.some((nt) => nt.includes(sp.norm))) {
            tokTier = 3;
          } else if (e.otherNorms.some((ot) => ot === sp.norm || ot.startsWith(sp.norm) || (sp.norm.length >= 3 && ot.includes(sp.norm)))) {
            tokTier = 4;
          } else if (sp.skel.length >= 4 && e.nameSkels.some((sk) => sk === sp.skel)) {
            tokTier = 5;
          } else if (sp.maxEdit > 0 && e.nameNorms.some((nt) => tokenEditMatches(sp, nt))) {
            tokTier = 6;
          }
        }
        if (tokTier === 99) {
          matchedAll = false;
          break;
        }
        if (tokTier > worstTier) worstTier = tokTier;
      }

      if (matchedAll) {
        scored.push({ p: e.p, tier: worstTier, relLen: e.relLen });
      }
    }

    scored.sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.relLen !== b.relLen) return a.relLen - b.relLen;
      return a.p.name.localeCompare(b.p.name);
    });
    return scored.map((h) => h.p);
  }

  const DEFAULT_PATH_COUNT = 3;

  function getPersonNeighborIds(p) {
    if (!p) return [];
    const seen = new Set();
    const out = [];
    const lists = [p.parents, p.spouses, p.children, p.siblings];
    for (let li = 0; li < lists.length; li++) {
      const arr = lists[li];
      if (!arr) continue;
      for (let i = 0; i < arr.length; i++) {
        const nid = arr[i];
        if (!seen.has(nid)) {
          seen.add(nid);
          out.push(nid);
        }
      }
    }
    return out;
  }

  function getEdgeLabel(gen, fromId, toId) {
    const p = gen.people[fromId];
    if (!p) return "relative";
    const target = gen.people[toId];
    const g = target && target.gender;
    if (p.parents && p.parents.includes(toId)) return g === "m" ? "father" : g === "f" ? "mother" : "parent";
    if (p.spouses && p.spouses.includes(toId)) return g === "m" ? "husband" : g === "f" ? "wife" : "spouse";
    if (p.children && p.children.includes(toId)) return g === "m" ? "son" : g === "f" ? "daughter" : "child";
    if (p.siblings && p.siblings.includes(toId)) return g === "m" ? "brother" : g === "f" ? "sister" : "sibling";
    return "relative";
  }

  function getReverseAdj(gen) {
    const keys = Object.keys(gen.people);
    if (gen._revAdj && gen._revAdjCount === keys.length) {
      return gen._revAdj;
    }
    const rev = Object.create(null);
    for (let ki = 0; ki < keys.length; ki++) {
      const pid = keys[ki];
      const p = gen.people[pid];
      if (!p) continue;
      const lists = [p.parents, p.spouses, p.children, p.siblings];
      for (let li = 0; li < 4; li++) {
        const arr = lists[li];
        if (!arr) continue;
        for (let i = 0; i < arr.length; i++) {
          const nxt = arr[i];
          if (!rev[nxt]) rev[nxt] = [pid];
          else rev[nxt].push(pid);
        }
      }
    }
    if (keys.length > 1000) {
      gen._revAdj = rev;
      gen._revAdjCount = keys.length;
    }
    return rev;
  }

  function findKinshipPathsDetailed(gen, fromId, toId, n, options) {
    const opts = options || {};
    const targetCount = Math.max(1, parseInt(n, 10) || DEFAULT_PATH_COUNT);
    const chordless = opts.chordless !== false;
    const maxExtraHops = opts.maxExtraHops != null ? opts.maxExtraHops : 10;
    const maxVisits = opts.maxVisits != null ? opts.maxVisits : 200000;
    const maxPathsHard = opts.maxPathsHard != null ? opts.maxPathsHard : 500;

    if (!gen || !gen.people || !gen.people[fromId] || !gen.people[toId]) {
      return { paths: [], minHops: null, truncated: false, searchedUpToHops: 0 };
    }
    if (fromId === toId) {
      return { paths: [[{ id: fromId, edge: "self" }]], minHops: 0, truncated: false, searchedUpToHops: 0 };
    }

    const dStart = Object.create(null);
    dStart[fromId] = 0;
    const q = [fromId];
    let minDist = Infinity;
    for (let h = 0; h < q.length; h++) {
      const u = q[h];
      const du = dStart[u];
      if (du >= minDist) break;
      const nbrs = getPersonNeighborIds(gen.people[u]);
      for (let i = 0; i < nbrs.length; i++) {
        const v = nbrs[i];
        if (!gen.people[v]) continue;
        if (dStart[v] === undefined) {
          dStart[v] = du + 1;
          if (v === toId) minDist = du + 1;
          q.push(v);
        }
      }
    }
    if (!isFinite(minDist)) {
      return { paths: [], minHops: null, truncated: false, searchedUpToHops: 0 };
    }

    const maxLen = minDist + maxExtraHops;
    const revAdj = getReverseAdj(gen);
    const dTarget = Object.create(null);
    dTarget[toId] = 0;
    const rq = [toId];
    for (let h = 0; h < rq.length; h++) {
      const u = rq[h];
      const du = dTarget[u];
      if (du >= maxLen) break;
      const prevs = revAdj[u];
      if (!prevs) continue;
      for (let i = 0; i < prevs.length; i++) {
        const prev = prevs[i];
        if (prev === fromId) continue;
        if (dTarget[prev] === undefined) {
          dTarget[prev] = du + 1;
          rq.push(prev);
        }
      }
    }

    const nbrCache = new Map();
    const getNbrsCached = (pid) => {
      let entry = nbrCache.get(pid);
      if (!entry) {
        const ids = getPersonNeighborIds(gen.people[pid]);
        entry = { ids, set: new Set(ids) };
        nbrCache.set(pid, entry);
      }
      return entry;
    };

    const allIdPaths = [];
    let visits = 0;
    let truncated = false;
    let searchedUpToHops = minDist;

    for (let targetLen = minDist; targetLen <= maxLen; targetLen++) {
      searchedUpToHops = targetLen;
      const levelPaths = [];
      const path = [fromId];
      const onPath = new Set([fromId]);

      function dfs(cur, hops) {
        if (truncated) return;
        visits++;
        if (visits > maxVisits) {
          truncated = true;
          return;
        }
        if (cur === toId) {
          if (hops === targetLen) {
            levelPaths.push(path.slice());
            if (allIdPaths.length + levelPaths.length >= maxPathsHard) {
              truncated = true;
            }
          }
          return;
        }
        if (hops >= targetLen) return;
        const rem = targetLen - hops;
        const nbrs = getNbrsCached(cur).ids;
        for (let i = 0; i < nbrs.length; i++) {
          if (truncated) return;
          const nxt = nbrs[i];
          if (!gen.people[nxt]) continue;
          if (onPath.has(nxt)) continue;
          if (nxt !== toId) {
            const dt = dTarget[nxt];
            if (dt === undefined || dt > rem - 1) continue;
          } else if (hops + 1 !== targetLen) {
            continue;
          }
          if (chordless) {
            let hasChord = false;
            for (let k = 0; k < path.length - 1; k++) {
              if (k === 0 && nxt === toId && hops >= 2) continue;
              if (getNbrsCached(path[k]).set.has(nxt)) {
                hasChord = true;
                break;
              }
            }
            if (hasChord) continue;
          }
          onPath.add(nxt);
          path.push(nxt);
          dfs(nxt, hops + 1);
          path.pop();
          onPath.delete(nxt);
        }
      }

      dfs(fromId, 0);
      for (let i = 0; i < levelPaths.length; i++) {
        allIdPaths.push(levelPaths[i]);
      }
      if (allIdPaths.length >= targetCount || truncated) {
        break;
      }
    }

    const paths = allIdPaths.map((idPath) =>
      idPath.map((id, idx) => ({
        id,
        edge: idx === 0 ? "start" : getEdgeLabel(gen, idPath[idx - 1], id),
      }))
    );

    return { paths, minHops: minDist, truncated, searchedUpToHops };
  }

  function shortestKinshipPaths(gen, fromId, toId, n, options) {
    return findKinshipPathsDetailed(gen, fromId, toId, n, options).paths;
  }

  function shortestKinshipPath(gen, fromId, toId) {
    const paths = shortestKinshipPaths(gen, fromId, toId, 1, { chordless: false });
    return paths.length ? paths[0] : null;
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

  function collectAncestorsWithDepth(gen, startId, maxGenerations) {
    const info = new Map();
    if (!gen || !gen.people || !gen.people[startId]) return info;
    const maxGen = Math.max(0, maxGenerations);
    info.set(startId, { depth: 0, via: null });
    const queue = [startId];
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head];
      const curDepth = info.get(cur).depth;
      if (curDepth >= maxGen) continue;
      const p = gen.people[cur];
      if (!p || !p.parents) continue;
      for (const par of p.parents) {
        if (!gen.people[par]) continue;
        if (!info.has(par)) {
          info.set(par, { depth: curDepth + 1, via: cur });
          queue.push(par);
        }
      }
    }
    return info;
  }

  function traceAncestorLineage(infoMap, ancestorId) {
    const chain = [];
    let cur = ancestorId;
    const guard = new Set();
    while (cur != null && !guard.has(cur)) {
      guard.add(cur);
      chain.push(cur);
      const entry = infoMap.get(cur);
      cur = entry ? entry.via : null;
    }
    chain.reverse();
    return chain;
  }

  function findCommonAncestors(gen, idA, idB, maxGenerations) {
    const maxGen = Math.max(1, Math.min(20, parseInt(maxGenerations, 10) || 8));
    if (!gen || !gen.people || !gen.people[idA] || !gen.people[idB]) {
      return { maxGenerations: maxGen, ancestorsA: 0, ancestorsB: 0, common: [] };
    }
    const mapA = collectAncestorsWithDepth(gen, idA, maxGen);
    const mapB = collectAncestorsWithDepth(gen, idB, maxGen);
    const commonIds = new Set();
    for (const aid of mapA.keys()) {
      if (mapB.has(aid)) commonIds.add(aid);
    }
    const common = [];
    for (const aid of commonIds) {
      const p = gen.people[aid];
      const isLowest = !(p && p.children ? p.children : []).some((cid) => commonIds.has(cid));
      common.push({
        id: aid,
        genA: mapA.get(aid).depth,
        genB: mapB.get(aid).depth,
        isLowest,
        lineageA: traceAncestorLineage(mapA, aid),
        lineageB: traceAncestorLineage(mapB, aid),
      });
    }
    common.sort((a, b) => {
      if (a.isLowest !== b.isLowest) return a.isLowest ? -1 : 1;
      const sumA = a.genA + a.genB;
      const sumB = b.genA + b.genB;
      if (sumA !== sumB) return sumA - sumB;
      const maxA = Math.max(a.genA, a.genB);
      const maxB = Math.max(b.genA, b.genB);
      if (maxA !== maxB) return maxA - maxB;
      const na = (gen.people[a.id] && gen.people[a.id].name) || "";
      const nb = (gen.people[b.id] && gen.people[b.id].name) || "";
      return na.localeCompare(nb);
    });
    return {
      maxGenerations: maxGen,
      ancestorsA: Math.max(0, mapA.size - 1),
      ancestorsB: Math.max(0, mapB.size - 1),
      common,
    };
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
            <button type="button" class="cl-preset-btn gl-common-btn" data-from="${escHtml(gen.root_id)}" data-to="${escHtml(p.id)}" data-common="8">Common Ancestors w/ Vishvas (8 gen)</button>
            ${gen.spouse_root_id ? `<button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(gen.spouse_root_id)}" data-to="${escHtml(p.id)}">Path from Shruthi</button>` : ""}
            ${gen.spouse_root_id ? `<button type="button" class="cl-preset-btn gl-common-btn" data-from="${escHtml(gen.spouse_root_id)}" data-to="${escHtml(p.id)}" data-common="8">Common Ancestors w/ Shruthi (8 gen)</button>` : ""}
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

    function safeFindPeople(gen, query, brahmanaOnly, options) {
      try {
        return { hits: findPeople(gen, query, brahmanaOnly, options), error: null };
      } catch (err) {
        return { hits: [], error: err && err.message ? err.message : String(err) };
      }
    }

    function renderPath(gen, fromQ, toQ, opts) {
      const pathOpts = opts || {};
      const searchOpts = { fuzzy: pathOpts.fuzzy !== "0", regex: pathOpts.regex === "1" };
      const aRes = safeFindPeople(gen, fromQ, false, searchOpts);
      if (aRes.error) return `<p class="cl-empty cl-status cl-error">Invalid regex in From: ${escHtml(aRes.error)}</p>`;
      const bRes = safeFindPeople(gen, toQ, false, searchOpts);
      if (bRes.error) return `<p class="cl-empty cl-status cl-error">Invalid regex in To: ${escHtml(bRes.error)}</p>`;
      const aHits = aRes.hits;
      const bHits = bRes.hits;
      if (!aHits.length) return `<p class="cl-empty">Could not find "${escHtml(fromQ)}".</p>`;
      if (!bHits.length) return `<p class="cl-empty">Could not find "${escHtml(toQ)}".</p>`;
      const targetN = Math.max(1, parseInt(pathOpts.n || pathOpts.paths || DEFAULT_PATH_COUNT, 10) || DEFAULT_PATH_COUNT);
      const includeDetours = pathOpts.detours === "1" || pathOpts.detours === true || pathOpts.chordless === false;
      const res = findKinshipPathsDetailed(gen, aHits[0].id, bHits[0].id, targetN, { chordless: !includeDetours });
      const paths = res.paths;
      if (!paths.length) {
        return `<p class="cl-empty">No kinship path found between ${escHtml(aHits[0].name)} and ${escHtml(bHits[0].name)}.</p>`;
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
          const annotated = annotatePathLevels(steps);
          const listItems = annotated
            .map((s, idx) => {
              const indent = "--".repeat(s.level);
              const arrow =
                idx === 0
                  ? `${indent ? `${indent} ` : ""}Start:`
                  : `${indent}[<strong>${escHtml(s.edge)}</strong>]--&gt;`;
              return `<li style="margin:0.3rem 0;"><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${arrow}</span> ${personChipHtml(gen, s.id)}</li>`;
            })
            .join("");
          const chainSummary = steps
            .map((s) => escHtml((gen.people[s.id] && gen.people[s.id].name) || s.id))
            .join(" &rarr; ");
          const isOpen = paths.length <= 8 || pIdx < expandLimit || (hops === res.minHops && pIdx < 12);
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
        ? `<p class="cl-status cl-error" style="margin-top:0.5rem;">Search limit reached at ${res.searchedUpToHops} hop(s); showing the ${paths.length} path(s) found so far.</p>`
        : paths.length < targetN
          ? `<p class="cl-sub-note" style="margin-top:0.4rem;">Fewer than ${targetN} ${includeDetours ? "simple" : "chordless"} path(s) found within ${res.searchedUpToHops} hops.${!includeDetours ? " Try checking \"Include shortcut detours\" if you want nuclear-family triangle variants." : ""}</p>`
          : "";

      return `
        <div class="cl-summary-bar" style="margin-top:0.85rem;">
          <div>
            <strong>${paths.length} path${paths.length === 1 ? "" : "s"}</strong>
            (${breakdown}; requested <code>n=${targetN}</code> + ties, ${escHtml(modeNote)})
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <span class="cl-sub-note">${personChipHtml(gen, aHits[0].id)} &rarr; ${personChipHtml(gen, bHits[0].id)}</span>
            <button type="button" class="cl-preset-btn gl-common-btn" data-from="${escHtml(aHits[0].id)}" data-to="${escHtml(bHits[0].id)}" data-common="8">Common Ancestors (8 gen)</button>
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

    function renderCommonAncestors(gen, fromQ, toQ, maxGenerations, searchOpts) {
      const aRes = safeFindPeople(gen, fromQ, false, searchOpts);
      if (aRes.error) return `<p class="cl-empty cl-status cl-error">Invalid regex in From: ${escHtml(aRes.error)}</p>`;
      const bRes = safeFindPeople(gen, toQ, false, searchOpts);
      if (bRes.error) return `<p class="cl-empty cl-status cl-error">Invalid regex in To: ${escHtml(bRes.error)}</p>`;
      const aHits = aRes.hits;
      const bHits = bRes.hits;
      if (!aHits.length) return `<p class="cl-empty">Could not find "${escHtml(fromQ)}".</p>`;
      if (!bHits.length) return `<p class="cl-empty">Could not find "${escHtml(toQ)}".</p>`;
      const pA = aHits[0];
      const pB = bHits[0];
      const maxGen = Math.max(1, Math.min(20, parseInt(maxGenerations, 10) || 8));
      const res = findCommonAncestors(gen, pA.id, pB.id, maxGen);

      const headerBar = `
        <div class="cl-summary-bar" style="margin-top:0.85rem;">
          <div>
            <strong>${res.common.length} common ancestor${res.common.length === 1 ? "" : "s"}</strong> within ${res.maxGenerations} generations
            <span class="cl-sub-note">(${res.common.filter((c) => c.isLowest).length} nearest / MRCA; searched ${res.ancestorsA} ancestors of ${escHtml(pA.name)} &amp; ${res.ancestorsB} of ${escHtml(pB.name)})</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <span class="cl-sub-note">${personChipHtml(gen, pA.id)} &amp; ${personChipHtml(gen, pB.id)}</span>
            <button type="button" class="cl-preset-btn gl-path-root-btn" data-from="${escHtml(pA.id)}" data-to="${escHtml(pB.id)}">Find Kinship Path</button>
          </div>
        </div>`;

      if (!res.common.length) {
        return `${headerBar}<p class="cl-empty">No common blood ancestors found within ${res.maxGenerations} generations. Try "Find Kinship Path" for marriage or in-law connections.</p>`;
      }

      const formatChain = (ids) =>
        ids
          .slice()
          .reverse()
          .map((id) => personChipHtml(gen, id))
          .join(" &rarr; ");

      const rowsHtml = res.common
        .map((c) => {
          const anc = gen.people[c.id];
          const yr = anc && (anc.birth_year || anc.death_year)
            ? `${anc.birth_year || "?"}–${anc.death_year || ""}`
            : (anc && anc.deceased ? "dec." : "—");
          const mrcaBadge = c.isLowest ? ` <span class="cl-badge">Nearest (MRCA)</span>` : "";
          return `
            <tr>
              <td>${personChipHtml(gen, c.id)}${mrcaBadge}</td>
              <td class="cl-nowrap">Gen ${generationLabel(c.genA)}</td>
              <td class="cl-nowrap">Gen ${generationLabel(c.genB)}</td>
              <td class="cl-nowrap">${escHtml(yr)}</td>
              <td>
                <div><strong>${escHtml(pA.name)}:</strong> ${formatChain(c.lineageA)}</div>
                <div style="margin-top:0.25rem;"><strong>${escHtml(pB.name)}:</strong> ${formatChain(c.lineageB)}</div>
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

    function renderTree(gen, startQ, dir, depth, searchOpts) {
      const tRes = safeFindPeople(gen, startQ, false, searchOpts);
      if (tRes.error) return `<p class="cl-empty cl-status cl-error">Invalid regex: ${escHtml(tRes.error)}</p>`;
      const hits = tRes.hits;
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

      const searchOpts = { fuzzy: paramsObj.fuzzy !== "0", regex: paramsObj.regex === "1" };

      if (paramsObj.id) {
        const p = gen.people[paramsObj.id] || safeFindPeople(gen, paramsObj.id, false, { fuzzy: false }).hits[0];
        outEl.innerHTML = p ? renderPersonCard(gen, p) : `<p class="cl-empty">Profile ID ${escHtml(paramsObj.id)} not found.</p>`;
        return;
      }
      if (paramsObj.from && paramsObj.to && paramsObj.common) {
        outEl.innerHTML = renderCommonAncestors(gen, paramsObj.from, paramsObj.to, parseInt(paramsObj.common, 10) || 8, searchOpts);
        return;
      }
      if (paramsObj.from && paramsObj.to) {
        outEl.innerHTML = renderPath(gen, paramsObj.from, paramsObj.to, paramsObj);
        return;
      }
      if (paramsObj.tree) {
        outEl.innerHTML = renderTree(gen, paramsObj.tree, paramsObj.dir || "ancestors", parseInt(paramsObj.depth || "4", 10), searchOpts);
        return;
      }
      const q = (paramsObj.q || "").trim() || gen.root_id;
      const brahOnly = paramsObj.brah === "1";
      const sRes = safeFindPeople(gen, q, brahOnly, searchOpts);
      if (sRes.error) {
        setStatus(sRes.error, true);
        outEl.innerHTML = `<p class="cl-empty cl-status cl-error">${escHtml(sRes.error)}</p>`;
        return;
      }
      const hits = sRes.hits;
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
          if (params.from && params.to && !params.n) {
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
      normalizeIndicToken,
      findPeople,
      shortestKinshipPath,
      shortestKinshipPaths,
      findKinshipPathsDetailed,
      edgeGenerationDelta,
      annotatePathLevels,
      walkLineage,
      findCommonAncestors,
    };
  }
})(typeof window !== "undefined" ? window : globalThis);

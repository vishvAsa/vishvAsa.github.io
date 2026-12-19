const COLS = ['source_path','archive_urls','site_path','map_source','Pending'];
const DEFAULT_TSV_CANDIDATES = [
  '/interests/private/pdf-lib/map.tsv',
  '../map.tsv',
  'map.tsv',
];
let rows = [], filtered = [], pageNum = 0, currentEditIdx = null;
const $ = id => document.getElementById(id);

// --- user id (dropdown with locally remembered default) ---
const LS_UID = 'pdfLibUserId', LS_UIDS = 'pdfLibUserIds', LS_TSV = 'pdfLibTsvUrl';
function rememberUid(uid){
  if(!uid) return;
  localStorage.setItem(LS_UID, uid);
  let ids = JSON.parse(localStorage.getItem(LS_UIDS)||'[]');
  ids = [uid, ...ids.filter(x=>x!==uid)];
  localStorage.setItem(LS_UIDS, JSON.stringify(ids.slice(0,20)));
  refreshUidList();
}
function refreshUidList(){
  let ids = JSON.parse(localStorage.getItem(LS_UIDS)||'[]');
  $('uidlist').innerHTML = ids.map(x=>`<option value="${x.replace(/"/g,'&quot;')}">`).join('');
}
function restoreSettings(){
  refreshUidList();
  const u = localStorage.getItem(LS_UID); if(u) $('uidsel').value = u;
  const tParam = new URLSearchParams(location.search).get('tsv');
  const savedTsv = localStorage.getItem(LS_TSV);
  if(tParam) $('tsvUrl').value = tParam;
  else if(savedTsv) $('tsvUrl').value = savedTsv;
  const q = getQFromUrl(); if(q) $('q').value = q;
}

const Q_ALIASES = ['filter','regex','search'];
function getQFromUrl(){
  try{
    const p = new URLSearchParams(location.search);
    for(const k of ['q', ...Q_ALIASES]){
      const v = p.get(k);
      if(v) return v;
    }
  }catch(e){}
  return '';
}
function setQInUrl(val){
  try{
    const p = new URLSearchParams(location.search);
    for(const k of Q_ALIASES) p.delete(k);
    if(val) p.set('q', val); else p.delete('q');
    const qs = p.toString();
    const newUrl = location.pathname + (qs ? '?'+qs : '') + location.hash;
    if(newUrl !== location.pathname + location.search + location.hash){
      history.replaceState(null, '', newUrl);
    }
  }catch(e){}
}
$('uidsel').addEventListener('change', e=>rememberUid(e.target.value.trim()));
$('tsvUrl').addEventListener('change', e=>localStorage.setItem(LS_TSV, e.target.value.trim()));

function parseTsv(txt){
  const lines = txt.split(/\r?\n/);
  if(!lines.length) throw new Error('empty TSV');
  const hdr = lines[0].split('\t').map(s=>s.trim());
  const need = ['source_path','archive_urls','site_path','map_source'];
  const missing = need.filter(c => !hdr.includes(c));
  if(missing.length){
    throw new Error(`TSV missing required headers [${missing.join(',')}], got [${hdr.join(',')}]`);
  }
  const idx = Object.fromEntries(hdr.map((c,i)=>[c,i]));
  const out = [];
  for(let i = 1; i < lines.length; i++){
    const line = lines[i];
    if(!line) continue;
    const cols = line.split('\t');
    const rec = {
      __row: i + 1,
      source_path: cols[idx.source_path] || '',
      archive_urls: cols[idx.archive_urls] || '',
      site_path: cols[idx.site_path] || '',
      map_source: cols[idx.map_source] || '',
      Pending: idx.Pending !== undefined ? (cols[idx.Pending] || '') : '',
    };
    if(rec.source_path.trim() || rec.archive_urls.trim() || rec.site_path.trim()){
      out.push(rec);
    }
  }
  if(!out.length) throw new Error('0 usable rows in map.tsv');
  return out;
}

async function fetchFirstWorkingTsv(preferredUrl){
  const candidates = [];
  if(preferredUrl) candidates.push(preferredUrl);
  for(const u of DEFAULT_TSV_CANDIDATES){
    if(!candidates.includes(u)) candidates.push(u);
  }
  let lastErr = null;
  for(const url of candidates){
    try{
      const r = await fetch(url, {cache:'no-cache'});
      if(!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      const txt = await r.text();
      const parsed = parseTsv(txt);
      return {url, rows: parsed};
    }catch(e){
      lastErr = e;
    }
  }
  throw lastErr || new Error('could not load map.tsv');
}

async function load(){
  const tsvUrl = $('tsvUrl').value.trim();
  const t0 = performance.now();
  try{
    setStatus('loading map.tsv …');
    const res = await fetchFirstWorkingTsv(tsvUrl);
    rows = res.rows;
    if($('tsvUrl').value.trim() !== res.url) $('tsvUrl').value = res.url;
    applyFilter();
    const ms = Math.round(performance.now() - t0);
    setStatus(`loaded ${rows.length} rows from ${res.url} (${ms} ms)`);
  }catch(e){
    setStatus('map.tsv load failed: '+e.message);
  }
}

function applyFilter(){
  const pat = $('q').value.trim();
  setQInUrl(pat);
  let re = null;
  if(pat){
    try{ re = new RegExp(pat,'i'); }
    catch(e){ setStatus('invalid regex: '+e.message); return; }
  }
  filtered = re ? rows.filter(r=>{
    return re.test([r.source_path,r.archive_urls,r.site_path,r.map_source,r.Pending].join(' '));
  }) : rows.slice();
  pageNum = 0;
  render();
}

function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function escAttr(s){ return esc(s).replace(/"/g,'&quot;'); }
function isSafeUrl(u){ return /^https?:\/\/[^\/\s"'<>]+/i.test(String(u||'').trim()); }

function shortenArchiveUrl(u){
  const s = String(u||'').trim();
  let m = s.match(/^https?:\/\/(?:www\.)?archive\.org\/details\/(.*)$/i);
  if(m) return m[1];
  m = s.match(/^https?:\/\/web\.archive\.org\/web\/\d+(?:im_)?\/(.*)$/i);
  if(m) return m[1];
  m = s.match(/\/items\/(.*)$/);
  if(m) return m[1];
  if(/^https?:\/\/(?:[^\/]+\.)?archive\.org\//i.test(s)){
    return s.replace(/^https?:\/\/(?:[^\/]+\.)?archive\.org\//i, '');
  }
  m = s.match(/^https?:\/\/indike\.org\/pramana\/(.*)$/i);
  if(m) return 'pramana:' + m[1];
  return s.replace(/^https?:\/\//i, '');
}

function shortenSiteUrl(u){
  const s = String(u||'').trim();
  const t = s.replace(/^https?:\/\/vishvAsa\.github\.io\/?/i, '').replace(/\/+$/,'');
  if(!t) return '/';
  const parts = t.split('/').filter(Boolean);
  return parts.length ? parts[parts.length-1] : s;
}

function linkCell(text, shortener){
  const lines = String(text||'').split(/[\r\n\s]+/).map(s=>s.trim()).filter(Boolean);
  if(!lines.length) return '';
  return lines.map(u=>{
    if(!isSafeUrl(u)) return esc(u);
    const label = shortener(u) || u;
    return `<a href="${escAttr(u)}" title="${escAttr(u)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  }).join('<br>');
}

function render(){
  const per = +$('perPage').value || 200;
  const maxPage = Math.max(0, Math.floor((filtered.length-1)/per));
  pageNum = Math.min(pageNum, maxPage);
  const start = pageNum * per;
  const slice = filtered.slice(start, start + per);
  $('tbl').querySelector('tbody').innerHTML = slice.map((r,i)=> {
    const gi = start + i;
    const pendCls = r.Pending==='add' ? 'pend-add' : r.Pending==='replace' ? 'pend-replace' : '';
    return `<tr class="${pendCls}">
      <td class="path">${esc(r.source_path)}</td>
      <td>${linkCell(r.archive_urls, shortenArchiveUrl)}</td>
      <td>${linkCell(r.site_path, shortenSiteUrl)}</td>
      <td>${esc(r.map_source)}</td>
      <td><strong>${esc(r.Pending)}</strong></td>
      <td><button onclick="openEdit(${gi})">Copy TSV</button></td>
    </tr>`;
  }).join('');
  $('pinfo').textContent = filtered.length ? `page ${pageNum+1}/${maxPage+1} · showing ${slice.length} of ${filtered.length} (total ${rows.length})` : 'no matches';
  $('count').textContent = filtered.length + ' matches';
}
function page(d){ pageNum += d; render(); }

function setStatus(m){ $('status').textContent = m; }

function formatTsvLine(){
  const cleanUrlCell = s => String(s||'').split(/[\r\n\s]+/).map(x=>x.trim()).filter(Boolean).join(' ');
  const uid = $('uidsel').value.trim() || (filtered[currentEditIdx]?.map_source || '');
  return [
    $('f_path').value.trim().replace(/\t/g,' '),
    cleanUrlCell($('f_arch').value),
    cleanUrlCell($('f_site').value),
    uid.replace(/\t/g,' '),
    '',
  ].join('\t');
}

function updatePreview(){
  $('f_preview').value = formatTsvLine();
}

function openEdit(gi){
  const r = filtered[gi];
  currentEditIdx = gi;
  $('f_path').value = r.source_path;
  $('f_arch').value = r.archive_urls.split(/\s+/).filter(Boolean).join('\n');
  $('f_site').value = r.site_path.split(/\s+/).filter(Boolean).join('\n');
  updatePreview();
  $('editDlg').showModal();
}
function closeDlg(){ $('editDlg').close(); }

for(const id of ['f_path','f_arch','f_site']){
  $(id).addEventListener('input', updatePreview);
}

async function copyTsvRow(){
  const uid = $('uidsel').value.trim();
  if(uid) rememberUid(uid);
  const line = formatTsvLine();
  try{
    await navigator.clipboard.writeText(line);
    setStatus(`copied TSV line for ${$('f_path').value.trim()} to clipboard`);
  }catch(e){
    $('f_preview').select();
    document.execCommand('copy');
    setStatus(`copied TSV line for ${$('f_path').value.trim()}`);
  }
  closeDlg();
}

restoreSettings();
window.addEventListener('popstate', ()=>{
  const q = getQFromUrl();
  if($('q').value !== q){ $('q').value = q; applyFilter(); }
});
load();

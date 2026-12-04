/**
 * LiteReach - Live scholarly literature search.
 * Sources: Crossref, Europe PMC, PubMed and DOAJ public endpoints.
 * Search results are live metadata, not fabricated full-text records.
 */
let searchDebounceTimer = null;
let activeSearchController = null;
window.lastLiveSearchResults = [];
window.currentLiteraturePage = 1;
const LITERATURE_PAGE_SIZE = 10;

function handleLiveSearchInput() {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => executeLiteratureSearch(false), 650);
}
function setQuickTag(tag, element) {
  document.querySelectorAll('.tag-chip').forEach(c => c.classList.remove('active'));
  if (element) element.classList.add('active');
  const input = document.getElementById('searchKeyword');
  if (tag === 'all') input.value = ''; else input.value = tag;
  if (tag === 'all') renderInitialSearchState(); else executeLiteratureSearch(false);
}
function escapeHtml(value='') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function normalizeApiQuery(query) {
  return query.replace(/[()]/g, ' ').replace(/\b(AND|OR|NOT)\b/gi, ' ').replace(/["']/g, ' ').replace(/\s+/g, ' ').trim();
}
function evaluateBooleanQuery(text, query) {
  if (!query || !query.trim()) return true;
  const target = (text || '').toLowerCase();
  const q = query.trim();
  // Apply simple Boolean expressions to returned metadata. Complex nested expressions
  // are sent as broad searches to providers; this local pass handles common patterns.
  if (/\s+NOT\s+/i.test(q)) {
    const [inc, ...exc] = q.split(/\s+NOT\s+/i);
    if (exc.join(' NOT ').replace(/[()\"]+/g,'').split(/\s+OR\s+|\s+AND\s+/i).some(t => t.trim() && target.includes(t.trim().toLowerCase()))) return false;
    return evaluateBooleanQuery(target, inc);
  }
  if (/\s+AND\s+/i.test(q)) return q.split(/\s+AND\s+/i).every(part => evaluateBooleanQuery(target, part.replace(/[()]/g,'')));
  if (/\s+OR\s+/i.test(q)) return q.split(/\s+OR\s+/i).some(part => evaluateBooleanQuery(target, part.replace(/[()]/g,'')));
  const term = q.replace(/[()\"]+/g,'').trim().toLowerCase();
  return !term || term.split(/\s+/).every(word => target.includes(word));
}
function countKeywordOccurrences(text, keyword) {
  if (!text || !keyword) return 0;
  const terms = keyword
    .replace(/\b(AND|OR|NOT)\b/gi, ' ')
    .replace(/[()"']/g, ' ')
    .split(/\s+/)
    .map(t => t.trim().toLowerCase())
    .filter(t => t.length > 1);
  if (!terms.length) return 0;
  const target = text.toLowerCase();
  let count = 0;
  terms.forEach(term => {
    let pos = 0;
    while ((pos = target.indexOf(term, pos)) !== -1) {
      count++;
      pos += term.length;
    }
  });
  return count;
}

function highlightKeyword(text, keyword) {
  const safe = escapeHtml(text || '');
  if (!keyword) return safe;
  const terms = keyword.replace(/AND|OR|NOT/gi,' ').replace(/[()"']/g,' ').split(/\s+/).filter(t => t.length > 2).slice(0,8);
  if (!terms.length) return safe;
  try { const re = new RegExp(`(${terms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})`,'gi'); return safe.replace(re,'<mark>$1</mark>'); }
  catch { return safe; }
}
function renderInitialSearchState() {
  const label = document.getElementById('resultCountLabel');
  const list = document.getElementById('searchResultsList');
  const status = document.getElementById('searchProviderStatus');
  if (label) label.textContent = 'Siap menelusuri literatur';
  if (status) status.innerHTML = '';
  if (list) list.innerHTML = `<div class="card-box" style="padding:28px;text-align:center"><div style="font-size:2rem"></div><strong>Mulai pencarian literatur</strong><p style="color:var(--text-muted);margin-top:6px">Masukkan topik apa pun, misalnya hukum perlindungan konsumen, hukum pidana, ekonomi digital, atau literasi informasi.</p></div>`;
}
async function executeLiteratureSearch(saveToHistory = false) {
  const input = document.getElementById('searchKeyword');
  const keyword = input?.value.trim() || '';
  const year = document.getElementById('filterYear')?.value || 'all';
  const db = document.getElementById('filterDatabase')?.value || 'all';
  const type = document.getElementById('filterDocType')?.value || 'all';
  if (!keyword) { renderInitialSearchState(); return; }
  window.currentLiteraturePage = 1;
  if (activeSearchController) activeSearchController.abort();
  activeSearchController = new AbortController();
  const signal = activeSearchController.signal;
  const list = document.getElementById('searchResultsList');
  const label = document.getElementById('resultCountLabel');
  const status = document.getElementById('searchProviderStatus');
  if (label) label.textContent = 'Sedang menelusuri sumber ilmiah…';
  if (status) status.innerHTML = `<div class="card-box" style="padding:12px;color:var(--text-muted)">Menghubungi Crossref, Europe PMC, PubMed, dan DOAJ. Pencarian membutuhkan koneksi internet.</div>`;
  if (list) list.innerHTML = '<div class="card-box" style="padding:24px;text-align:center"> Mengambil metadata publikasi…</div>';
  const q = normalizeApiQuery(keyword);
  if (!q) { if(list) list.innerHTML='<div class="card-box">Masukkan kata kunci yang lebih spesifik.</div>'; return; }
  const enc = encodeURIComponent(q);
  const tasks = [
    ['Crossref', async () => {
      const u = `https://api.crossref.org/works?query.title=${enc}&rows=50&select=DOI,title,author,published,container-title,abstract,type,URL,publisher`;
      const r = await fetch(u,{signal,headers:{'Accept':'application/json'}}); if(!r.ok) throw new Error('HTTP '+r.status);
      const j = await r.json(); return (j.message?.items||[]).map(x=>({id:'cr-'+(x.DOI||Math.random()),title:x.title?.[0]||'Tanpa judul',authors:(x.author||[]).slice(0,5).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join(', ')||'Penulis tidak tercantum',year:x.published?.['date-parts']?.[0]?.[0]||'',journal:x['container-title']?.[0]||x.publisher||'Crossref',database:'Crossref',doi:x.DOI||'',url:x.URL||(x.DOI?'https://doi.org/'+x.DOI:''),abstract:(x.abstract||'Abstrak tidak tersedia pada metadata sumber.').replace(/<[^>]*>/g,' '),docType:/proceedings/i.test(x.type||'')?'Prosiding':'Artikel Jurnal'}));
    }],
    ['Europe PMC', async () => {
      const u = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${enc}&format=json&pageSize=50&resultType=core`;
      const r=await fetch(u,{signal}); if(!r.ok) throw new Error('HTTP '+r.status); const j=await r.json();
      return (j.resultList?.result||[]).map(x=>({id:'epmc-'+(x.id||Math.random()),title:x.title||'Tanpa judul',authors:x.authorString||'Penulis tidak tercantum',year:x.firstPublicationDate?.slice(0,4)||x.pubYear||'',journal:x.journalTitle||'Europe PMC',database:'Europe PMC',doi:x.doi||'',url:x.doi?'https://doi.org/'+x.doi:(x.fullTextUrlList?.fullTextUrl?.[0]?.url||`https://europepmc.org/article/MED/${x.pmid||x.id}`),abstract:x.abstractText||'Abstrak tidak tersedia pada metadata sumber.',docType:'Artikel Jurnal'}));
    }],
    ['PubMed', async () => {
      const sr=await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${enc}&retmode=json&retmax=50`,{signal}); if(!sr.ok) throw new Error('HTTP '+sr.status); const sj=await sr.json(); const ids=sj.esearchresult?.idlist||[]; if(!ids.length) return [];
      const dr=await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json`,{signal}); if(!dr.ok) throw new Error('HTTP '+dr.status); const dj=await dr.json();
      return ids.map(id=>{const x=dj.result?.[id]||{}; return {id:'pm-'+id,title:x.title||'Tanpa judul',authors:(x.authors||[]).slice(0,5).map(a=>a.name).join(', ')||'Penulis tidak tercantum',year:x.pubdate?.match(/\d{4}/)?.[0]||'',journal:x.fulljournalname||x.source||'PubMed',database:'PubMed',doi:(x.articleids||[]).find(a=>a.idtype==='doi')?.value||'',url:`https://pubmed.ncbi.nlm.nih.gov/${id}/`,abstract:'Buka rekaman PubMed untuk melihat abstrak dan metadata lengkap.',docType:'Artikel Jurnal'};});
    }],
    ['DOAJ', async () => {
      const r=await fetch(`https://doaj.org/api/search/articles/${enc}?page=1&pageSize=50`,{signal,headers:{'Accept':'application/json'}}); if(!r.ok) throw new Error('HTTP '+r.status); const j=await r.json();
      return (j.results||[]).map(x=>{const b=x.bibjson||{};const links=b.link||[];return {id:'doaj-'+(x.id||Math.random()),title:b.title||'Tanpa judul',authors:(b.author||[]).map(a=>a.name).join(', ')||'Penulis tidak tercantum',year:b.year||'',journal:b.journal?.title||'DOAJ',database:'DOAJ',doi:b.identifier?.find(i=>i.type==='doi')?.id||'',url:links.find(l=>l.type==='fulltext')?.url||`https://doaj.org/article/${x.id}`,abstract:b.abstract||'Abstrak tidak tersedia pada metadata sumber.',docType:'Artikel Jurnal'};});
    }]
  ];
  const settled=await Promise.allSettled(tasks.map(async ([name,fn])=>({name,items:await fn()})));
  if(signal.aborted) return;
  let providers=[], all=[];
  settled.forEach((result,i)=>{const name=tasks[i][0]; if(result.status==='fulfilled'){providers.push({name,ok:true,count:result.value.items.length});all.push(...result.value.items);}else{providers.push({name,ok:false,error:result.reason?.message||'Tidak dapat diakses'});}});
  const seen=new Set();
  all=all.filter(a=>{const key=(a.doi||a.title).toLowerCase().trim();if(!key||seen.has(key))return false;seen.add(key);return true;});
  all=all.filter(a=>evaluateBooleanQuery(a.title,keyword));
  if(year!=='all') all=all.filter(a=>String(a.year)===year);
  if(type!=='all') all=all.filter(a=>a.docType===type);

  // Calculate per-database matched items & total keyword occurrences before filtering by selected database
  const dbStats = {};
  all.forEach(a => {
    const hits = countKeywordOccurrences(`${a.title} ${a.authors}`, keyword);
    a.keywordHits = hits;
    if (!dbStats[a.database]) dbStats[a.database] = { matched: 0, keywordHits: 0 };
    dbStats[a.database].matched += 1;
    dbStats[a.database].keywordHits += hits;
  });

  if(db!=='all') all=all.filter(a=>a.database===db);
  all.sort((a,b)=>Number(b.year||0)-Number(a.year||0));
  window.lastLiveSearchResults=all;
  if(status) status.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${providers.map(p=>{
    const st = dbStats[p.name] || { matched: 0 };
    return `<span class="badge" style="background:${p.ok?'#E6F7F4':'#FDECEC'};color:${p.ok?'#087F72':'#A33'}">${p.ok?'✓':'!'} ${p.name}${p.ok ? ` · ${st.matched} hasil` : ' · tidak tersedia'}</span>`;
  }).join('')}</div><p style="font-size:.78rem;color:var(--text-muted)">Hasil berasal dari metadata sumber eksternal. Ketersediaan full-text mengikuti lisensi penerbit dan database.</p>`;
  if(label) label.textContent=`${all.length} hasil metadata ditemukan`;
  renderArticleResults(all,keyword);
  if(saveToHistory){addServiceHistory('Penelusuran Literatur',`Pencarian: "${keyword}" (${all.length} hasil metadata)`,'Selesai');showToast('Pencarian dicatat ke riwayat layanan.','success');}
}
function renderArticleResults(articles,keyword='') {
  const container=document.getElementById('searchResultsList');
  if(!container)return;
  if(!articles.length){
    container.innerHTML=`<div class="card-box" style="text-align:center;padding:28px"><div style="font-size:2rem"></div><strong>Tidak ada metadata yang cocok dengan kata kunci dan filter.</strong><p style="color:var(--text-muted);margin:8px 0">Coba gunakan sinonim atau kurangi filter pencarian.</p></div>`;
    return;
  }

  const totalPages = Math.ceil(articles.length / LITERATURE_PAGE_SIZE);
  window.currentLiteraturePage = Math.min(Math.max(1, window.currentLiteraturePage || 1), totalPages);
  const startIndex = (window.currentLiteraturePage - 1) * LITERATURE_PAGE_SIZE;
  const visibleArticles = articles.slice(startIndex, startIndex + LITERATURE_PAGE_SIZE);

  const cards = visibleArticles.map(a=>`<article class="card-box" style="margin-bottom:14px"><div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:8px"><span class="badge" style="background:#E6F7F4;color:#087F72">DB: ${escapeHtml(a.database)}</span><span class="badge">${escapeHtml(a.docType)}</span>${a.year?`<span class="badge">${escapeHtml(a.year)}</span>`:''}</div><h3 style="font-size:1rem;color:var(--navy);line-height:1.4;margin-bottom:6px">${highlightKeyword(a.title,keyword)}</h3><p style="font-size:.84rem;color:var(--blue);font-weight:600;margin-bottom:7px">${highlightKeyword(a.authors,keyword)} · <em>${escapeHtml(a.journal)}</em></p><p style="font-size:.85rem;color:var(--text-muted);line-height:1.55;margin-bottom:12px">${escapeHtml(a.abstract).slice(0,520)}${(a.abstract||'').length>520?'…':''}</p><p style="font-size:.75rem;color:var(--text-muted);margin-bottom:10px">${a.doi?'DOI: '+escapeHtml(a.doi):'DOI tidak tersedia pada metadata'}</p><div style="display:flex;gap:7px;flex-wrap:wrap"><button class="btn btn-outline btn-sm" onclick="saveLiveArticleToWorkspace('${encodeURIComponent(a.id)}')"> Simpan ke Workspace</button><a class="btn btn-outline btn-sm" href="consultation.html?topic=${encodeURIComponent(a.title)}&question=${encodeURIComponent(a.title)}&keywords=${encodeURIComponent(keyword)}">Konsultasikan</a><a class="btn btn-primary btn-sm" href="document-request.html?title=${encodeURIComponent(a.title)}&author=${encodeURIComponent(a.authors)}&doi=${encodeURIComponent(a.doi)}">Permintaan Dokumen</a><a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="${escapeHtml(a.url||'#')}">Buka sumber ↗</a></div></article>`).join('');

  let pagination = '';
  if (totalPages > 1) {
    const pageButtons = [];
    const addPageButton = (page, label = page, active = false) => {
      pageButtons.push(`<button type="button" class="btn ${active?'btn-primary':'btn-outline'} btn-sm" ${active?'disabled':''} onclick="goToLiteraturePage(${page})" aria-label="Halaman ${page}" ${active?'aria-current="page"':''}>${label}</button>`);
    };
    addPageButton(Math.max(1, window.currentLiteraturePage - 1), '‹ Sebelumnya');
    const first = Math.max(1, window.currentLiteraturePage - 2);
    const last = Math.min(totalPages, window.currentLiteraturePage + 2);
    if (first > 1) {
      addPageButton(1, 1, window.currentLiteraturePage === 1);
      if (first > 2) pageButtons.push('<span style="padding:6px;color:var(--text-muted)">…</span>');
    }
    for (let page = first; page <= last; page++) addPageButton(page, page, page === window.currentLiteraturePage);
    if (last < totalPages) {
      if (last < totalPages - 1) pageButtons.push('<span style="padding:6px;color:var(--text-muted)">…</span>');
      addPageButton(totalPages, totalPages, window.currentLiteraturePage === totalPages);
    }
    addPageButton(Math.min(totalPages, window.currentLiteraturePage + 1), 'Berikutnya ›');
    pagination = `<div class="card-box" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 14px;margin-top:4px"><span style="font-size:.82rem;color:var(--text-muted)">Menampilkan ${startIndex+1}–${Math.min(startIndex+LITERATURE_PAGE_SIZE,articles.length)} dari ${articles.length} hasil</span><div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">${pageButtons.join('')}</div></div>`;
  } else {
    pagination = `<p style="font-size:.8rem;color:var(--text-muted);text-align:right;margin:8px 2px">Menampilkan ${articles.length} hasil</p>`;
  }
  container.innerHTML = cards + pagination;
}

function goToLiteraturePage(page) {
  window.currentLiteraturePage = page;
  const keyword = document.getElementById('searchKeyword')?.value.trim() || '';
  renderArticleResults(window.lastLiveSearchResults || [], keyword);
  document.getElementById('searchResultsList')?.scrollIntoView({behavior:'smooth',block:'start'});
}

function saveLiveArticleToWorkspace(encodedId){
  const id=decodeURIComponent(encodedId);const art=(window.lastLiveSearchResults||[]).find(x=>x.id===id);if(!art)return;
  const user=JSON.parse(localStorage.getItem('lr_current_user')||'null');const saved=JSON.parse(localStorage.getItem('lr_workspace')||'[]');
  if(saved.some(x=>x.userId===(user?.id||'guest')&&x.type==='article'&&(x.doi&&x.doi===art.doi||x.title===art.title))){showToast('Artikel sudah tersimpan di Workspace.');return;}
  saved.unshift({id:'WS-'+Date.now(),userId:user?.id||'guest',type:'article',title:art.title,authors:art.authors,year:art.year,database:art.database,url:art.url,doi:art.doi,abstract:art.abstract,createdAt:new Date().toLocaleString('id-ID')});localStorage.setItem('lr_workspace',JSON.stringify(saved));showToast('Metadata artikel disimpan ke Research Workspace.','success');
}

function openStrategyModal() {
  document.getElementById('strategyModal')?.classList.add('active');
}
function closeStrategyModal() {
  document.getElementById('strategyModal')?.classList.remove('active');
}

function buildSearchStrategy() {
  const c1 = document.getElementById('strategyConcept1')?.value.trim();
  const s1 = document.getElementById('strategySynonyms1')?.value.trim();
  const c2 = document.getElementById('strategyConcept2')?.value.trim();
  const s2 = document.getElementById('strategySynonyms2')?.value.trim();
  if (!c1 || !c2) { showToast('Isi minimal dua konsep utama terlebih dahulu.', 'warning'); return; }
  const group = (main, synonyms) => [main, ...(synonyms ? synonyms.split(';').map(x => x.trim()).filter(Boolean) : [])].map(x => `"${x.replace(/"/g, '')}"`).join(' OR ');
  const query = `(${group(c1,s1)}) AND (${group(c2,s2)})`;
  document.getElementById('strategyQuery').textContent = query;
  document.getElementById('strategyOutput').style.display = 'block';
  window.currentBuiltStrategy = query;
}
function useSearchStrategy() {
  const q = window.currentBuiltStrategy;
  if (!q) return;
  document.getElementById('searchKeyword').value = q;
  executeLiteratureSearch(false);
  document.getElementById('searchKeyword').scrollIntoView({behavior:'smooth',block:'center'});
}
function saveSearchStrategy() {
  const q = window.currentBuiltStrategy;
  if (!q) { showToast('Buat strategi pencarian terlebih dahulu.', 'warning'); return; }
  const user = JSON.parse(localStorage.getItem('lr_current_user') || 'null');
  const saved = JSON.parse(localStorage.getItem('lr_workspace') || '[]');
  saved.unshift({id:'STR-'+Date.now(),userId:user?.id || 'guest',type:'strategy',title:'Strategi Boolean',query:q,createdAt:new Date().toLocaleString('id-ID')});
  localStorage.setItem('lr_workspace',JSON.stringify(saved));
  showToast('Strategi berhasil disimpan ke Research Workspace.','success');
}
function searchExternalDatabase(database) {
  const q = document.getElementById('externalSearchQuery')?.value.trim() || document.getElementById('searchKeyword')?.value.trim();
  if (!q) { showToast('Masukkan kata kunci terlebih dahulu.','warning'); return; }
  const term = encodeURIComponent(q);
  const urls = {
    'DOAJ': `https://doaj.org/search/articles/${term}`,
    'GARUDA': `https://garuda.kemdikbud.go.id/documents?q=${term}`,
    'PubMed': `https://pubmed.ncbi.nlm.nih.gov/?term=${term}`,
    'Europe PMC': `https://europepmc.org/search?query=${term}`,
    'Crossref': `https://search.crossref.org/?q=${term}`,
    'Google Scholar': `https://scholar.google.com/scholar?q=${term}`,
    'ScienceDirect': `https://www.sciencedirect.com/search?qs=${term}`,
    'Scopus': `https://www.scopus.com/results/results.uri?query=${term}`,
    'ProQuest': `https://www.proquest.com/search/${term}`,
    'IEEE Xplore': `https://ieeexplore.ieee.org/search/searchresult.jsp?queryText=${term}`
  };
  const url = urls[database];
  if (!url) return;
  window.open(url,'_blank','noopener');
  addServiceHistory('Penelusuran Eksternal',`Membuka ${database} untuk kata kunci: ${q}`,'Dibuka');
}

function getDatabaseSearchUrl(database, query) {
  const term = encodeURIComponent(query || '');
  const urls = {
    'DOAJ': `https://doaj.org/search/articles/${term}`,
    'GARUDA': `https://garuda.kemdikbud.go.id/documents?q=${term}`,
    'PubMed': `https://pubmed.ncbi.nlm.nih.gov/?term=${term}`,
    'Europe PMC': `https://europepmc.org/search?query=${term}`,
    'Crossref': `https://search.crossref.org/?q=${term}`,
    'Google Scholar': `https://scholar.google.com/scholar?q=${term}`,
    'ScienceDirect': `https://www.sciencedirect.com/search?qs=${term}`,
    'Scopus': `https://www.scopus.com/results/results.uri?query=${term}`,
    'ProQuest': `https://www.proquest.com/search/${term}`,
    'IEEE': `https://ieeexplore.ieee.org/search/searchresult.jsp?queryText=${term}`
  };
  return urls[database] || (LITEREACH_DATA.databases.find(d => d.name === database)?.url || '#');
}

document.addEventListener('click', event => {
  const modal = document.getElementById('strategyModal');
  if (modal && event.target === modal) closeStrategyModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeStrategyModal();
});

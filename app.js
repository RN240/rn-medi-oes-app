(() => {
  'use strict';

  const BUILD = 'v12';
  const KEY = 'rn_medicoes_state_v12';
  const LANG_KEY = 'rn_medicoes_lang_v12';

  const i18n = {
    pt: {
      hApt: 'Informações do apartamento',
      hRooms: 'Divisões (cartões)',
      btnAddRoom: '+ Adicionar divisão',
      btnSave: 'Guardar',
      btnPrint: 'Exportar PDF (Imprimir)',
      btnNew: 'Novo apartamento',
      btnReset: 'Apagar tudo',
      lblDate: 'Data',
      lblPrice: 'Preço (CHF/m²) — opcional',
      lblChantier: 'Chantier Nº / Nome',
      lblAptNo: 'Apartamento Nº',
      lblEtage: 'Étage Nº',
      lblCrepi: 'Tipo de crépi',
      lblImmeuble: 'Nome do imóvel / apartamento',
      lblBidons: 'Bidons — opcional',
      lblHeight: 'Altura do apartamento (m) *',
      lblHideEmpty: 'Esconder divisões vazias',
      lblDoorW: 'Porta interior padrão — Largura (m)',
      lblDoorH: 'Porta interior padrão — Altura (m)',
      hintDoors: 'Regra: nas divisões só metes quantidade de portas interiores. A medida vem daqui. A porta de entrada é sempre manual. Janelas manuais.',
      totNetLabel: 'Área líquida total',
      totChfLabel: 'Total geral',
      footerHint: 'Guarda automaticamente no browser (offline).',
      open: 'Abrir',
      rename: 'Renomear',
      clear: 'Limpar',
      wallTotal: 'Comprimento total das paredes (m)',
      detailWalls: 'Detalhar paredes',
      addWall: '+ Parede',
      openings: 'Aberturas',
      insideDoors: 'Quantidade portas interiores',
      entryDoor: 'Porta de entrada (L × A) — opcional',
      windows: 'Janelas',
      addWindow: '+ Janela',
      result: 'Resultado',
      areaGross: 'Área bruta',
      discounts: 'Descontos',
      areaNet: 'Área líquida',
      total: 'Total',
      needHeight: 'Falta altura do apartamento.'
    },
    fr: {
      hApt: "Informations de l'appartement",
      hRooms: "Pièces (cartes)",
      btnAddRoom: "+ Ajouter une pièce",
      btnSave: 'Enregistrer',
      btnPrint: 'Exporter PDF (Imprimer)',
      btnNew: 'Nouveau appartement',
      btnReset: 'Tout effacer',
      lblDate: 'Date',
      lblPrice: 'Prix (CHF/m²) — optionnel',
      lblChantier: 'Chantier N° / Nom',
      lblAptNo: "Appartement N°",
      lblEtage: 'Étage N°',
      lblCrepi: 'Type de crépi',
      lblImmeuble: "Nom de l'immeuble / appartement",
      lblBidons: 'Bidons — optionnel',
      lblHeight: "Hauteur de l'appartement (m) *",
      lblHideEmpty: 'Masquer pièces vides',
      lblDoorW: 'Porte intérieure standard — Largeur (m)',
      lblDoorH: 'Porte intérieure standard — Hauteur (m)',
      hintDoors: "Règle : dans les pièces tu mets seulement la quantité de portes intérieures. La dimension vient d’ici. La porte d’entrée est manuelle. Fenêtres manuelles.",
      totNetLabel: 'Surface nette totale',
      totChfLabel: 'Total général',
      footerHint: 'Sauvegarde automatiquement dans le navigateur (offline).',
      open: 'Ouvrir',
      rename: 'Renommer',
      clear: 'Vider',
      wallTotal: 'Longueur totale des murs (m)',
      detailWalls: 'Détailler murs',
      addWall: '+ Mur',
      openings: 'Ouvertures',
      insideDoors: 'Quantité portes intérieures',
      entryDoor: "Porte d’entrée (L × H) — optionnel",
      windows: 'Fenêtres',
      addWindow: '+ Fenêtre',
      result: 'Résultat',
      areaGross: 'Surface brute',
      discounts: 'Déductions',
      areaNet: 'Surface nette',
      total: 'Total',
      needHeight: "Hauteur de l'appartement manquante."
    }
  };

  const $ = (id) => document.getElementById(id);

  const defaultRoomsPT = ['Salão', 'Cozinha', 'Quarto', 'Quarto 2', 'Casa de banho', 'WC', 'Corredor / Entrada', 'Outro'];
  const defaultRoomsFR = ['Salon', 'Cuisine', 'Chambre', 'Chambre 2', 'Salle de bain', 'WC', 'Couloir / Entrée', 'Autre'];

  function parseNum(v) {
    if (v == null) return 0;
    const s = String(v).trim().replace(/\s+/g,'').replace(',', '.');
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
  }

  function fmt(n) {
    const x = Number(n);
    if (!Number.isFinite(x)) return '0,00';
    return x.toFixed(2).replace('.', ',');
  }

  function uid() {
    return Math.random().toString(16).slice(2) + Date.now().toString(16);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function freshState(lang) {
    const rooms = (lang === 'fr' ? defaultRoomsFR : defaultRoomsPT).map(name => ({
      id: uid(),
      name,
      open: false,
      wallsTotal: '',
      walls: [],
      insideDoorsQty: 0,
      entryDoor: { w:'', h:'' },
      windows: []
    }));

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth()+1).padStart(2,'0');
    const dd = String(today.getDate()).padStart(2,'0');

    return {
      meta: {
        date: `${yyyy}-${mm}-${dd}`,
        priceChf: '',
        chantier: '',
        aptNo: '',
        etage: '',
        crepi: '',
        immeuble: '',
        bidons: '',
        height: '',
        doorW: '0,80',
        doorH: '2,00',
        hideEmpty: false
      },
      rooms
    };
  }

  let lang = localStorage.getItem(LANG_KEY) || 'pt';
  if (!i18n[lang]) lang = 'pt';

  let state = load() || freshState(lang);

  function t(k){ return (i18n[lang] && i18n[lang][k]) || i18n.pt[k] || k; }

  function applyLangUI() {
    document.documentElement.lang = lang;
    $('buildBadge').textContent = `Build ${BUILD}`;

    const pairs = [
      ['hApt','hApt'],['hRooms','hRooms'],['btnAddRoom','btnAddRoom'],['btnSave','btnSave'],['btnPrint','btnPrint'],['btnNew','btnNew'],['btnReset','btnReset'],
      ['lblDate','lblDate'],['lblPrice','lblPrice'],['lblChantier','lblChantier'],['lblAptNo','lblAptNo'],['lblEtage','lblEtage'],['lblCrepi','lblCrepi'],['lblImmeuble','lblImmeuble'],['lblBidons','lblBidons'],
      ['lblHeight','lblHeight'],['lblHideEmpty','lblHideEmpty'],['lblDoorW','lblDoorW'],['lblDoorH','lblDoorH'],['hintDoors','hintDoors'],
      ['totNetLabel','totNetLabel'],['totChfLabel','totChfLabel'],['footerHint','footerHint']
    ];
    for (const [id,key] of pairs) { const el=$(id); if(el) el.textContent = t(key); }

    $('btnPT').classList.toggle('active', lang==='pt');
    $('btnFR').classList.toggle('active', lang==='fr');
  }

  function metaBind() {
    const m = state.meta;
    $('aptDate').value = m.date || '';
    $('priceChf').value = m.priceChf || '';
    $('chantier').value = m.chantier || '';
    $('aptNo').value = m.aptNo || '';
    $('etage').value = m.etage || '';
    $('crepi').value = m.crepi || '';
    $('immeuble').value = m.immeuble || '';
    $('bidons').value = m.bidons || '';
    $('aptHeight').value = m.height || '';
    $('doorW').value = m.doorW || '';
    $('doorH').value = m.doorH || '';
    $('hideEmpty').checked = !!m.hideEmpty;
  }

  function readMeta() {
    state.meta.date = $('aptDate').value;
    state.meta.priceChf = $('priceChf').value;
    state.meta.chantier = $('chantier').value;
    state.meta.aptNo = $('aptNo').value;
    state.meta.etage = $('etage').value;
    state.meta.crepi = $('crepi').value;
    state.meta.immeuble = $('immeuble').value;
    state.meta.bidons = $('bidons').value;
    state.meta.height = $('aptHeight').value;
    state.meta.doorW = $('doorW').value;
    state.meta.doorH = $('doorH').value;
    state.meta.hideEmpty = $('hideEmpty').checked;
  }

  function roomArea(room) {
    const h = parseNum(state.meta.height);
    const wallsLen = parseNum(room.wallsTotal);
    const gross = wallsLen * h;

    // inside doors use standard size
    const dw = parseNum(state.meta.doorW);
    const dh = parseNum(state.meta.doorH);
    const insideDoors = Math.max(0, parseNum(room.insideDoorsQty));
    const insideDoorArea = insideDoors * (dw * dh);

    // entry door manual
    const edw = parseNum(room.entryDoor.w);
    const edh = parseNum(room.entryDoor.h);
    const entryArea = (edw > 0 && edh > 0) ? edw * edh : 0;

    // windows manual list
    let winArea = 0;
    for (const w of room.windows) {
      const a = parseNum(w.w) * parseNum(w.h);
      if (a>0) winArea += a;
    }

    const discounts = insideDoorArea + entryArea + winArea;
    const net = Math.max(0, gross - discounts);

    const price = parseNum(state.meta.priceChf);
    const totalChf = price>0 ? net*price : null;

    return { gross, discounts, net, totalChf };
  }

  function renderTotals() {
    const sum = state.rooms.reduce((acc,r)=>acc+roomArea(r).net,0);
    $('totNet').textContent = fmt(sum);

    const price = parseNum(state.meta.priceChf);
    if (price>0) $('totChf').textContent = fmt(sum*price) + ' CHF';
    else $('totChf').textContent = '—';
  }

  function render() {
    readMeta();
    const container = $('rooms');
    container.innerHTML = '';

    const hideEmpty = !!state.meta.hideEmpty;

    for (const room of state.rooms) {
      const calc = roomArea(room);
      const isEmpty = parseNum(room.wallsTotal) === 0 && parseNum(room.insideDoorsQty) === 0 && (!room.entryDoor.w || !room.entryDoor.h) && (room.windows.length===0);
      if (hideEmpty && isEmpty) continue;

      const card = document.createElement('div');
      card.className = 'roomCard';

      const top = document.createElement('div');
      top.className = 'roomTop';

      const left = document.createElement('div');
      left.innerHTML = `<div class="roomName">${escapeHtml(room.name)}</div><div class="muted">m² líquido ${fmt(calc.net)}${calc.totalChf!=null ? ` • ${fmt(calc.totalChf)} CHF` : ''}</div>`;

      const btns = document.createElement('div');
      btns.className = 'roomBtns';

      const btnOpen = mkBtn(t('open'), () => { room.open = !room.open; save(state); render(); }, 'small');
      const btnRename = mkBtn(t('rename'), () => {
        const n = prompt(lang==='fr' ? 'Nouveau nom :': 'Novo nome:', room.name);
        if (n && n.trim()) { room.name = n.trim(); save(state); render(); }
      }, 'small');
      const btnClear = mkBtn(t('clear'), () => {
        room.wallsTotal=''; room.walls=[]; room.insideDoorsQty=0; room.entryDoor={w:'',h:''}; room.windows=[];
        save(state); render();
      }, 'small');

      btns.append(btnOpen, btnRename, btnClear);
      top.append(left, btns);
      card.appendChild(top);

      if (room.open) {
        const sec = document.createElement('div');
        sec.className = 'section';

        // walls total
        sec.appendChild(sectionTitle('Paredes'));

        const rowTotal = document.createElement('div');
        rowTotal.className = 'row';
        rowTotal.appendChild(mkLabel(t('wallTotal')));
        const inTotal = mkInput(room.wallsTotal, 'ex: 16,00', v => { room.wallsTotal=v; save(state); renderTotals(); });
        rowTotal.appendChild(inTotal);
        sec.appendChild(rowTotal);

        // optional detailed walls
        const detailWrap = document.createElement('div');
        detailWrap.style.display = 'flex';
        detailWrap.style.justifyContent = 'flex-end';
        detailWrap.style.marginBottom = '8px';
        const btnDetail = mkBtn(t('detailWalls'), () => {
          // toggle detail list
          room._detail = !room._detail;
          save(state); render();
        }, 'small');
        detailWrap.appendChild(btnDetail);
        sec.appendChild(detailWrap);

        if (room._detail) {
          for (let i=0;i<room.walls.length;i++) {
            const w = room.walls[i];
            const row = document.createElement('div');
            row.className = 'row';
            row.appendChild(mkLabel(`Parede ${i+1} — comprimento (m)`));
            const wrap = document.createElement('div');
            wrap.style.display = 'flex';
            wrap.style.gap = '8px';
            const input = mkInput(w.len || '', 'ex: 4,20', v => { w.len=v; syncWallsTotalFromDetails(room); save(state); renderTotals(); });
            const del = mkBtn('×', () => { room.walls.splice(i,1); syncWallsTotalFromDetails(room); save(state); render(); }, 'small');
            del.setAttribute('aria-label','delete');
            wrap.append(input, del);
            row.appendChild(wrap);
            sec.appendChild(row);
          }
          const addRow = document.createElement('div');
          addRow.style.marginTop = '6px';
          addRow.appendChild(mkBtn(t('addWall'), () => { room.walls.push({len:''}); save(state); render(); }, 'small'));
          sec.appendChild(addRow);
        }

        // openings
        const sec2 = document.createElement('div');
        sec2.className = 'section';
        sec2.appendChild(sectionTitle(t('openings')));

        const rowDoors = document.createElement('div');
        rowDoors.className = 'row';
        rowDoors.appendChild(mkLabel(t('insideDoors')));
        rowDoors.appendChild(mkInput(String(room.insideDoorsQty ?? 0), '0', v => { room.insideDoorsQty = parseNum(v); save(state); renderTotals(); }, 'numeric'));
        sec2.appendChild(rowDoors);

        const rowEntry = document.createElement('div');
        rowEntry.className = 'row3';
        const lbl = document.createElement('div');
        lbl.className='muted';
        lbl.style.fontSize='12px';
        lbl.textContent = t('entryDoor');
        rowEntry.appendChild(lbl);
        rowEntry.appendChild(mkInput(room.entryDoor.w, 'L ex: 0,90', v => { room.entryDoor.w=v; save(state); renderTotals(); }));
        rowEntry.appendChild(mkInput(room.entryDoor.h, 'A ex: 2,05', v => { room.entryDoor.h=v; save(state); renderTotals(); }));
        sec2.appendChild(rowEntry);

        const sec3 = document.createElement('div');
        sec3.className = 'section';
        sec3.appendChild(sectionTitle(t('windows')));

        for (let i=0;i<room.windows.length;i++) {
          const w = room.windows[i];
          const row = document.createElement('div');
          row.className = 'row';
          row.appendChild(mkLabel(`Janela ${i+1} (L × A)`));
          const wrap = document.createElement('div');
          wrap.style.display='flex';
          wrap.style.gap='8px';
          const inputL = mkInput(w.w || '', 'L ex: 1,20', v=>{ w.w=v; save(state); renderTotals(); });
          const inputA = mkInput(w.h || '', 'A ex: 1,00', v=>{ w.h=v; save(state); renderTotals(); });
          inputL.style.maxWidth='120px';
          inputA.style.maxWidth='120px';
          const del = mkBtn('×', ()=>{ room.windows.splice(i,1); save(state); render(); }, 'small');
          wrap.append(inputL,inputA,del);
          row.appendChild(wrap);
          sec3.appendChild(row);
        }
        sec3.appendChild(mkBtn(t('addWindow'), ()=>{ room.windows.push({w:'',h:''}); save(state); render(); }, 'small'));

        // result
        const res = document.createElement('div');
        res.className = 'section';
        res.appendChild(sectionTitle(t('result')));
        const r = document.createElement('div');
        r.innerHTML = `
          <div class="muted" style="font-size:12px;display:flex;gap:18px;flex-wrap:wrap">
            <div>${t('areaGross')}: <strong>${fmt(calc.gross)}</strong> m²</div>
            <div>${t('discounts')}: <strong>${fmt(calc.discounts)}</strong> m²</div>
            <div>${t('areaNet')}: <strong>${fmt(calc.net)}</strong> m²</div>
            <div>${t('total')}: <strong>${calc.totalChf!=null ? fmt(calc.totalChf)+' CHF' : '—'}</strong></div>
          </div>`;
        res.appendChild(r);

        card.append(sec, sec2, sec3, res);
      }

      container.appendChild(card);
    }

    renderTotals();
  }

  function syncWallsTotalFromDetails(room){
    const sum = room.walls.reduce((acc,x)=>acc+parseNum(x.len),0);
    if (sum>0) room.wallsTotal = fmt(sum);
  }

  function mkBtn(text, onClick, extraClass='') {
    const b = document.createElement('button');
    b.type='button';
    b.className = `btn ${extraClass}`.trim();
    b.textContent = text;
    b.addEventListener('click', (e)=>{ e.preventDefault(); onClick(); });
    return b;
  }

  function mkInput(value, placeholder, onInput, mode='decimal') {
    const i = document.createElement('input');
    i.value = value ?? '';
    i.placeholder = placeholder;
    i.inputMode = mode;
    i.addEventListener('input', ()=> onInput(i.value));
    return i;
  }

  function mkLabel(text){
    const d=document.createElement('div');
    d.className='muted';
    d.style.fontSize='12px';
    d.textContent=text;
    return d;
  }

  function sectionTitle(text){
    const d=document.createElement('div');
    d.className='sectionTitle';
    d.textContent=text;
    return d;
  }

  function escapeHtml(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function bindTopActions(){
    // meta inputs autosave
    const ids=['aptDate','priceChf','chantier','aptNo','etage','crepi','immeuble','bidons','aptHeight','doorW','doorH','hideEmpty'];
    for(const id of ids){
      const el=$(id);
      if(!el) continue;
      el.addEventListener('input', ()=>{ readMeta(); save(state); renderTotals(); if(id==='hideEmpty') render(); });
      el.addEventListener('change', ()=>{ readMeta(); save(state); renderTotals(); if(id==='hideEmpty') render(); });
    }

    $('btnAddRoom').addEventListener('click', (e)=>{
      e.preventDefault();
      const name = prompt(lang==='fr' ? 'Nom de la pièce :' : 'Nome da divisão:', lang==='fr' ? 'Nouvelle pièce' : 'Nova divisão');
      if(!name || !name.trim()) return;
      state.rooms.unshift({
        id: uid(),
        name: name.trim(),
        open: true,
        wallsTotal: '',
        walls: [],
        insideDoorsQty: 0,
        entryDoor: {w:'',h:''},
        windows: []
      });
      save(state);
      render();
    });

    $('btnSave').addEventListener('click', ()=>{ readMeta(); save(state); alert(lang==='fr'?'Enregistré.':'Guardado.'); });

    $('btnPrint').addEventListener('click', ()=>{
      readMeta();
      const h=parseNum(state.meta.height);
      if(h<=0){ alert(t('needHeight')); return; }
      save(state);
      window.print();
    });

    $('btnNew').addEventListener('click', ()=>{
      if(!confirm(lang==='fr'?'Créer un nouveau appartement ? (vai limpar o atual)':'Criar novo apartamento? (vai limpar o atual)')) return;
      state = freshState(lang);
      save(state);
      metaBind();
      render();
    });

    $('btnReset').addEventListener('click', ()=>{
      if(!confirm(lang==='fr'?'Effacer tout ?':'Apagar tudo?')) return;
      localStorage.removeItem(KEY);
      state = freshState(lang);
      save(state);
      metaBind();
      render();
    });

    $('btnPT').addEventListener('click', ()=>{ lang='pt'; localStorage.setItem(LANG_KEY, lang); applyLangUI(); render(); });
    $('btnFR').addEventListener('click', ()=>{ lang='fr'; localStorage.setItem(LANG_KEY, lang); applyLangUI(); render(); });
  }

  function init(){
    applyLangUI();
    metaBind();
    bindTopActions();
    render();

    // Service worker only when served via http(s)
    if (location.protocol.startsWith('http') && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(()=>{});
    }
  }

  init();
})();

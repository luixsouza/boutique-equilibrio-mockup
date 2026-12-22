const INSTALL = 6, PIX = 0.1, FREE_AT = 399, SHIP = 25, CASHBACK = 0.1, PAGE = 8;
const COUPONS = { PRIMEIRACOMPRA: 0.05 };
const TIERS = [[2, 0.05], [3, 0.1], [4, 0.15]];
const SIZES = ['P', 'M', 'G'];
const MENU = {
  Vestidos: ['Curto', 'Midi', 'Longo'],
  Conjuntos: ['Saia e blusa', 'Calça e blusa'],
  Blusas: ['Cropped', 'Regata', 'Camisas'],
  'Calças e jeans': ['Jeans', 'Listrada', 'Alfaiataria'],
  Festa: []
};
const HEX = { Vermelho: '#9e1b20', Preto: '#17130f', 'Off white': '#f1efe8', Areia: '#d8c8ae', Verde: '#44594b', Azul: '#8fa3b8', Marrom: '#6b4b3a', Amarelo: '#e0c24a', Dourado: '#c9a45c' };
const EXTRA = ['Preto', 'Off white', 'Areia', 'Verde', 'Azul'];
const SUBS = [['Saia e blusa'], ['Midi'], ['Midi'], ['Jeans'], ['Jeans'], ['Curto'], ['Saia e blusa'], ['Saia e blusa', 'Cropped'], ['Saia e blusa', 'Cropped'], ['Listrada']];
const PCT = [0.1, 0, 0.2, 0, 0, 0.15, 0, 0, 0.12, 0];
const STOCK = [[2, 3, 1], [3, 2, 0], [1, 0, 0], [4, 3, 2], [2, 2, 3], [1, 2, 2], [3, 0, 2], [2, 2, 1], [1, 1, 1], [0, 0, 0]];
const NEXTRA = [1, 2, 0, 2, 1, 3, 1, 2, 0, 1];
PRODUCTS.forEach((p, i) => {
  p.promo = PCT[i] ? Math.floor(p.price * (1 - PCT[i])) + 0.9 : 0;
  p.subs = SUBS[i];
  p.stock = Object.fromEntries(SIZES.map((s, k) => [s, STOCK[i][k]]));
  p.colors = [p.color, ...EXTRA.filter(c => c !== p.color).slice(0, NEXTRA[i])];
  p.rank = i;
  p.sold = (i * 7 + 3) % 10;
  p.code = 'EQ-' + String(i + 1).padStart(3, '0');
});

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const store = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let bag = store('eq2-bag', []), favs = store('eq2-favs', []), user = store('eq2-user', null), orders = store('eq2-orders', []);
let coupon = store('eq2-coupon', ''), cep = store('eq2-cep', '');
let sort = 'rel', filters = { sizes: [], colors: [], price: '', promo: false }, page = 1;
let annIndex = 0, slideIndex = 0;

const money = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const wa = msg => `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const eff = p => p.promo || p.price;
const pct = p => p.promo ? Math.round((1 - p.promo / p.price) * 100) : 0;
const total = p => Object.values(p.stock).reduce((a, b) => a + b, 0);
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const icon = {
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.400 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10Z"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><path d="M5.500 8h13l-1 12h-11l-1-12ZM9 10V7a3 3 0 0 1 6 0v3"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.500"/><circle cx="17" cy="6" r="2.500"/><circle cx="17" cy="18" r="2.500"/><path d="m8.200 10.800 6.600-3.600M8.200 13.200l6.600 3.600"/></svg>',
  truck: '<svg viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a1.500 1.500 0 1 0 0-.1M17 19a1.500 1.500 0 1 0 0-.1"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.500 3 8 7 10 4-2 7-5.500 7-10V6l-7-3Zm-3 9 2.200 2.200L15.500 10"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="1.500"/><path d="M3 10h18M6.500 14.500h3"/></svg>',
  pix: '<svg viewBox="0 0 24 24"><path d="m12 3 5 5-5 5-5-5 5-5Zm0 8 5 5-5 5-5-5 5-5Z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s6-5.500 6-11a6 6 0 0 0-12 0c0 5.500 6 11 6 11Z"/><circle cx="12" cy="10" r="2"/></svg>',
  gift: '<svg viewBox="0 0 24 24"><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2.500 0-4-1-4-2.500S10 2.500 12 7Zm0 0c2.500 0 4-1 4-2.500S14 2.500 12 7Z"/></svg>'
};

const ANN = [
  `Frete grátis em compras acima de ${money(FREE_AT)}`,
  '10% off no Pix',
  `Parcele em até ${INSTALL}x sem juros`,
  '5% off na 1ª compra, cupom PRIMEIRACOMPRA',
  'Comprou até 11h? Retire na loja de Inhumas no mesmo dia'
];

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2400); }

function priceBlock(p) {
  const v = eff(p);
  return `<div class="pr">
    <span>${p.promo ? `<s>${money(p.price)}</s>` : ''}<span class="now">${money(v)}</span>${p.promo ? `<span class="off">${pct(p)}% OFF</span>` : ''}</span>
    <small><b>${money(v * (1 - PIX))}</b> no Pix</small>
    <small>${INSTALL}x de ${money(v / INSTALL)} sem juros</small></div>`;
}

const sizeChips = p => `<div class="chips">${SIZES.map(s => `<span class="chip ${p.stock[s] ? '' : 'off'}">${s}</span>`).join('')}</div>`;

const card = p => {
  const sold = total(p) === 0;
  return `<article class="card">
    <a href="#/p/${p.id}" class="ph"><img src="${p.imgs[0]}" alt="${esc(p.name)}" loading="lazy">${p.imgs[1] ? `<img src="${p.imgs[1]}" alt="" loading="lazy">` : ''}
      ${sold ? '<span class="badge soldout">Esgotado</span>' : pct(p) ? `<span class="badge">${pct(p)}% OFF</span>` : ''}
      ${p.colors.length > 1 ? `<span class="colors">${p.colors.length} cores</span>` : ''}</a>
    <button class="fav" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Favoritar ${esc(p.name)}">${icon.heart}</button>
    <a class="name" href="#/p/${p.id}">${p.name}</a>
    ${sizeChips(p)}
    ${priceBlock(p)}
    <div class="cbtns"><a class="btn ghost" href="#/p/${p.id}">${sold ? 'Avise-me' : 'Comprar'}</a>${sold ? '' : `<button class="quick" data-quick="${p.id}" aria-label="Adicionar à sacola">${icon.bag}</button>`}</div>
  </article>`;
};
const grid = list => `<div class="grid">${list.map(card).join('')}</div>`;

const crumbs = items => `<nav class="crumbs" aria-label="Você está em"><a href="#/">Início</a>${items.map(([t, h]) => h ? `<span><a href="${h}">${t}</a></span>` : `<span>${t}</span>`).join('')}</nav>`;

const SLIDES = [
  { bg: 'var(--sage)', title: 'Sensivelmente feminina', text: 'Curadoria de moda feminina e marcas selecionadas, para mulheres que fazem da elegância sua assinatura.', cta: 'Ver lançamentos', href: '#/lancamentos', imgs: [['DhLyyRwS3f5', 0, 'Conjunto um ombro só'], ['DhDplvQoGxQ', 3, 'Cropped e saia assimétrica']] },
  { bg: '#e9d9d6', title: 'O vermelho é a escolha do fim de ano', text: 'Dos encontros de dezembro à ceia de Natal: vestidos, renda e conjuntos para celebrar com presença.', cta: 'Escolher meu look', href: '#/loja/Festa', imgs: [['DhLmkM1yeAJ', 0, 'Vestido midi com fenda'], ['Dg_N1qkI5qZ', 2, 'Conjunto em renda']] },
  { bg: '#dfe5de', title: 'Pagou no Pix, ganhou 10%', text: `Frete grátis acima de ${money(FREE_AT)} e parcelamento em até ${INSTALL}x sem juros em toda a loja.`, cta: 'Ver promoções', href: '#/promocao', imgs: [['DhLlbGwyhPG', 0, 'Vestido com amarração'], ['DhDrfkgINIA', 2, 'Vestido bordado']] }
];

function home() {
  const circle = (c, id, n) => `<a href="#/loja/${encodeURIComponent(c)}"><img src="${img(id, n)}" alt="">${c}</a>`;
  const news = [...PRODUCTS].sort((a, b) => a.rank - b.rank).slice(0, 8);
  const promos = PRODUCTS.filter(p => p.promo).slice(0, 4);
  return `
  <section class="slides" aria-roledescription="carrossel">
    ${SLIDES.map((s, i) => `<div class="slide ${i === slideIndex ? 'on' : ''}" style="background:${s.bg}">
      <div class="say"><h1>${s.title}</h1><p>${s.text}</p><a class="btn" href="${s.href}">${s.cta}</a></div>
      ${s.imgs.map(([id, n, label]) => `<a class="ph" href="#/p/${id}"><img src="${img(id, n)}" alt="${label}"><span>${label}</span></a>`).join('')}
    </div>`).join('')}
    <button class="sbtn prev" data-slide="-1" aria-label="Anterior">‹</button><button class="sbtn next" data-slide="1" aria-label="Próximo">›</button>
    <div class="dots">${SLIDES.map((_, i) => `<button data-goslide="${i}" aria-label="Slide ${i + 1}" aria-current="${i === slideIndex}"></button>`).join('')}</div>
  </section>
  <section class="benefits" aria-label="Vantagens">
    <div>${icon.truck}<span><b>Entrega ágil</b>Em todo o Brasil</span></div>
    <div>${icon.shield}<span><b>Compra segura</b>Segurança em todo o processo</span></div>
    <div>${icon.card}<span><b>${INSTALL}x sem juros</b>No cartão de crédito</span></div>
    <div>${icon.pix}<span><b>10% off no Pix</b>Desconto à vista</span></div>
    <div>${icon.pin}<span><b>Retire na loja</b>Inhumas, Goiás</span></div>
  </section>
  <nav class="circles" aria-label="Categorias">
    ${circle('Vestidos', 'DhDrfkgINIA', 2)}${circle('Conjuntos', 'Dg_N1qkI5qZ', 0)}${circle('Blusas', 'DhDqWXZoPwX', 0)}${circle('Calças e jeans', 'DhEay7no4n6', 0)}${circle('Festa', 'DhLlbGwyhPG', 0)}
  </nav>
  <section class="block"><div class="head"><h2>Acabou de chegar</h2><a class="link" href="#/lancamentos">Ver todos os lançamentos</a></div>${grid(news)}</section>
  <section class="strip"><div><h2>10% off no Pix e frete grátis</h2><p>Acima de ${money(FREE_AT)} o frete é por nossa conta. Primeira compra? Use o cupom <b>PRIMEIRACOMPRA</b> e ganhe 5% off.</p></div><a class="btn" href="#/info/frete">Ver regras</a></section>
  <section class="block"><div class="head"><h2>Em promoção</h2><a class="link" href="#/promocao">Ver todas</a></div>${grid(promos)}</section>
  <section class="duo">
    <div class="txt"><h2>Compre mais, pague menos</h2><p>Leve 2 peças e ganhe 5% off. Com 3, são 10% e, com 4 ou mais, 15% de desconto.</p><a class="btn" href="#/loja">Montar meu look</a></div>
    <div class="pics"><img src="${img('DhLmkM1yeAJ')}" alt="Dois vestidos midi vermelhos" loading="lazy"><img src="${img('Dg_N1qkI5qZ', 2)}" alt="Conjunto em renda vermelho" loading="lazy"></div>
  </section>
  <section class="block"><div class="head"><h2>Elas usam</h2><a class="link" target="_blank" rel="noopener" href="https://www.instagram.com/boutiqueequilibrio1/">Marque @boutiqueequilibrio1</a></div>
    <div class="wear"><div><img src="${img('DhDrwVJnlcI', 1)}" alt="Vestido off white com bolsa dourada" loading="lazy"><p>@mariduguimaraes</p></div><div><img src="${img('Dg_MLqBBCUn')}" alt="Vestido tomara que caia vermelho" loading="lazy"><p>@mariduguimaraes</p></div></div></section>
  <section class="block"><div class="head"><h2>Quem comprou, amou</h2><span class="small">Depoimentos de exemplo, serão trocados pelos reais</span></div>
    <div class="quotes">
      ${[['Chegou rápido e do jeitinho das fotos. O atendimento pelo WhatsApp ajudou a escolher o tamanho.', 'Cliente (exemplo)'], ['Peças lindas e caimento perfeito. Já quero a próxima.', 'Cliente (exemplo)'], ['Fui retirar na loja e saí com mais uma peça. Atendimento muito atencioso.', 'Cliente (exemplo)']].map(([t, a]) => `<blockquote><span class="stars">★★★★★</span><p>${t}</p><cite>${a}</cite></blockquote>`).join('')}
    </div></section>
  <section class="block"><h2>Peça pelo site, receba com o carinho da loja</h2>
    <ol class="steps"><li><h3>Escolha as peças</h3><p>Monte sua sacola com o tamanho e a cor que preferir.</p></li><li><h3>Finalize o pedido</h3><p>Pague no Pix com 10% off, no cartão em até ${INSTALL}x sem juros ou finalize pelo WhatsApp.</p></li><li><h3>Receba ou retire</h3><p>Entregamos em todo o Brasil. Em Inhumas, retire na loja no mesmo dia.</p></li></ol></section>`;
}

function filtered(base) {
  let l = base.filter(p => {
    if (filters.sizes.length && !filters.sizes.some(s => p.stock[s] > 0)) return false;
    if (filters.colors.length && !filters.colors.some(c => p.colors.includes(c))) return false;
    if (filters.promo && !p.promo) return false;
    const v = eff(p);
    if (filters.price === 'a' && v >= 300) return false;
    if (filters.price === 'b' && (v < 300 || v >= 400)) return false;
    if (filters.price === 'c' && v < 400) return false;
    return true;
  });
  const by = {
    rel: (a, b) => a.rank - b.rank, menor: (a, b) => eff(a) - eff(b), maior: (a, b) => eff(b) - eff(a),
    az: (a, b) => a.name.localeCompare(b.name), za: (a, b) => b.name.localeCompare(a.name),
    novo: (a, b) => a.rank - b.rank, vendido: (a, b) => b.sold - a.sold, desc: (a, b) => pct(b) - pct(a)
  };
  return l.sort(by[sort]);
}

function listing(title, base, trail, desc = '') {
  const l = filtered(base), pages = Math.max(1, Math.ceil(l.length / PAGE));
  if (page > pages) page = 1;
  const view = l.slice((page - 1) * PAGE, page * PAGE);
  const act = [...filters.sizes.map(s => ['sizes', s, `Tamanho ${s}`]), ...filters.colors.map(c => ['colors', c, c])];
  if (filters.price) act.push(['price', filters.price, { a: 'Até R$ 299', b: 'R$ 300 a R$ 399', c: 'A partir de R$ 400' }[filters.price]]);
  if (filters.promo) act.push(['promo', 1, 'Em promoção']);
  return `<section class="page">${crumbs(trail)}<h1>${title}</h1>${desc ? `<p class="catdesc">${desc}</p>` : ''}
    <div class="toolbar"><div class="tl"><span class="small">Exibindo ${l.length} ${l.length === 1 ? 'produto' : 'produtos'}</span>
      <label class="small">Ordenar por <select id="sort">${[['rel', 'Relevância'], ['menor', 'Menores preços'], ['maior', 'Maiores preços'], ['az', 'Alfabética de A a Z'], ['za', 'Alfabética de Z a A'], ['novo', 'Novidades'], ['vendido', 'Mais vendidos'], ['desc', 'Maior desconto']].map(([v, t]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <button class="btn ghost sm" data-open="filters">Filtrar${act.length ? ` (${act.length})` : ''}</button></div>
    ${act.length ? `<div class="active">${act.map(([k, v, t]) => `<button data-unfilter="${k}|${v}">${t} ×</button>`).join('')}<button class="link" data-clearfilters>Limpar tudo</button></div>` : ''}
    ${view.length ? grid(view) : `<div class="empty"><p>Nenhuma peça encontrada com esses filtros.</p><button class="btn" data-clearfilters>Limpar filtros</button> <a class="link" href="${wa('Olá! Procuro uma peça que não achei no site.')}" data-wa-link target="_blank" rel="noopener">Perguntar no WhatsApp</a></div>`}
    ${pages > 1 ? `<nav class="pager" aria-label="Páginas">${page > 1 ? `<a href="#" data-page="${page - 1}">‹</a>` : ''}${Array.from({ length: pages }, (_, i) => `<a href="#" data-page="${i + 1}" ${i + 1 === page ? 'aria-current="true"' : ''}>${i + 1}</a>`).join('')}${page < pages ? `<a href="#" data-page="${page + 1}">›</a>` : ''}</nav>` : ''}</section>`;
}

function shop(cat, sub) {
  const base = PRODUCTS.filter(p => (!cat || p.cats.includes(cat)) && (!sub || p.subs.includes(sub)));
  const trail = [['Peças', cat ? '#/loja' : null]];
  if (cat) trail.push([cat, sub ? `#/loja/${encodeURIComponent(cat)}` : null]);
  if (sub) trail.push([sub, null]);
  return listing(sub || cat || 'Todas as peças', base, trail);
}

function product(p) {
  if (!p) return `<section class="page"><h1>Peça não encontrada</h1><p><a class="btn" href="#/loja">Ver a loja</a></p></section>`;
  const sold = total(p) === 0, last = total(p) === 1, v = eff(p);
  const rel = PRODUCTS.filter(x => x.id !== p.id && x.cats.some(c => p.cats.includes(c))).slice(0, 4);
  return `${crumbs([[p.cats[0], `#/loja/${encodeURIComponent(p.cats[0])}`], [p.name]])}
  <section class="pdp">
    <div class="gallery">
      <div class="thumbs">${p.imgs.map((s, i) => `<button data-img="${s}" aria-current="${i === 0}" aria-label="Foto ${i + 1}"><img src="${s}" alt=""></button>`).join('')}</div>
      <div class="mainwrap" id="zoom"><img id="main" src="${p.imgs[0]}" alt="${esc(p.name)}">${sold ? '<span class="badge soldout">Esgotado</span>' : last ? '<span class="badge">Última peça disponível</span>' : pct(p) ? `<span class="badge">${pct(p)}% OFF</span>` : ''}</div>
    </div>
    <div class="info">
      <div><h1>${p.name}</h1><p class="small">Código ${p.code}</p></div>
      <div class="pbig">${p.promo ? `<s>${money(p.price)}</s>` : ''}<span><span class="now">${money(v)}</span>${p.promo ? `<span class="off">${pct(p)}% OFF</span>` : ''}</span>
        <span class="pix"><b>${money(v * (1 - PIX))}</b> no Pix, 10% de desconto</span>
        <span class="small">${INSTALL}x de ${money(v / INSTALL)} sem juros no cartão</span>
        <span class="cash">Compre e receba de volta ${money(v * CASHBACK)} em cashback</span></div>
      <div class="tiers"><h3>Compre mais, pague menos</h3>${TIERS.map(([n, d]) => `<p><b>${d * 100}% OFF</b><span>comprando ${n} unidades ou mais</span></p>`).join('')}<p class="small" style="border:0">Não acumulável com o cupom de primeira compra.</p></div>
      <div class="opt"><span class="lab">Cor: <b id="colorName">${p.colors[0]}</b></span><div class="row">${p.colors.map((c, i) => `<button class="sw" data-color="${c}" aria-pressed="${i === 0}"><i style="background:${HEX[c] || '#ccc'}"></i>${c}</button>`).join('')}</div></div>
      <div class="opt"><span class="lab">Tamanho <button class="link small" data-open="sizes">Tabela de medidas</button></span>
        <div class="row">${SIZES.map(s => `<button class="sz" data-size="${s}" aria-pressed="false" ${p.stock[s] ? '' : 'disabled'}>${s}</button>`).join('')}</div></div>
      <div class="buy">${sold
        ? `<a class="btn" data-wa-link target="_blank" rel="noopener" href="${wa('Olá! Quero ser avisada quando chegar: ' + p.name)}">Avise-me quando chegar</a>`
        : `<div class="row"><div class="qty"><button data-qty="-1" aria-label="Menos">−</button><span id="qty">1</span><button data-qty="1" aria-label="Mais">+</button></div></div>
           <button class="btn" data-add="${p.id}">Colocar na sacola</button>
           <a class="btn ghost" id="waBuy" target="_blank" rel="noopener" href="${wa('Olá! Tenho interesse em: ' + p.name)}">Comprar pelo WhatsApp</a>
           <p class="avail">Disponibilidade imediata${last ? '. Aproveite, é a última peça!' : ''}</p>`}
      </div>
      <div class="box"><h3>Meios de envio</h3>
        <div class="ship"><input id="cep" inputmode="numeric" maxlength="9" placeholder="Digite o CEP" value="${esc(cep)}" aria-label="CEP"><button class="btn sm" data-ship>Calcular</button></div>
        <a class="small link" target="_blank" rel="noopener" href="https://buscacepinter.correios.com.br/app/endereco/index.php">Não sei meu CEP</a>
        <div class="shipres" id="shipres"></div></div>
      <div class="box"><h3>Formas de pagamento</h3><div class="inst">${Array.from({ length: INSTALL }, (_, i) => `<span>${i + 1}x de ${money(v / (i + 1))} sem juros</span>`).join('')}</div><p style="margin-top:10px"><b>${money(v * (1 - PIX))}</b> no Pix</p></div>
      <div class="perks"><div>${icon.pix}<span><b>10% off no Pix</b>Economize pagando à vista.</span></div><div>${icon.card}<span><b>Até ${INSTALL}x sem juros</b>Parcele sua compra no cartão.</span></div><div>${icon.truck}<span><b>Enviamos para todo o Brasil</b>Receba com segurança onde estiver.</span></div></div>
      <div class="tools"><button data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}">${icon.heart}<span>Lista de desejos</span></button><button data-share>${icon.share}<span>Compartilhar</span></button></div>
    </div>
  </section>
  <section class="tabs-d"><div class="tabbar" role="tablist"><button role="tab" aria-selected="true" data-tab-d="desc">Descrição</button><button role="tab" aria-selected="false" data-tab-d="med">Tamanhos e medidas</button><button role="tab" aria-selected="false" data-tab-d="rev">Avaliações</button></div>
    <div id="tabbody"></div></section>
  ${rel.length ? `<section class="block"><div class="head"><h2>Combina com você</h2></div>${grid(rel)}</section>` : ''}`;
}

const sizeTable = `<table class="sizetable"><tr><th>Tamanho</th><th>Veste</th><th>Busto (cm)</th><th>Cintura (cm)</th></tr>
  <tr><td>P</td><td>38</td><td>86</td><td>68</td></tr><tr><td>M</td><td>40</td><td>90</td><td>72</td></tr><tr><td>G</td><td>42</td><td>96</td><td>78</td></tr></table>
  <p class="small" style="margin-top:10px">Medidas de exemplo. A loja informa a tabela real de cada peça.</p>`;

function tabBody(t, p) {
  if (t === 'desc') return `<p class="desc">${esc(p.desc)}</p>`;
  if (t === 'med') return sizeTable;
  return `<div class="rev"><p>Ainda não há avaliações desta peça.</p><button class="btn ghost sm" data-open="review">Avaliar esta peça</button></div>`;
}

function calc() {
  const items = bag.map(i => ({ ...i, p: byId(i.id) }));
  const units = items.reduce((s, i) => s + i.q, 0);
  const sub = items.reduce((s, i) => s + eff(i.p) * i.q, 0);
  const tier = [...TIERS].reverse().find(([n]) => units >= n);
  const dTier = tier ? sub * tier[1] : 0;
  const dCoupon = !tier && coupon && COUPONS[coupon] ? sub * COUPONS[coupon] : 0;
  const base = sub - dTier - dCoupon;
  const freeShip = base >= FREE_AT;
  const ship = !items.length ? 0 : freeShip || cep === 'retirada' ? 0 : SHIP;
  const totalV = base + ship;
  return { items, units, sub, tier, dTier, dCoupon, base, ship, freeShip, total: totalV, pix: base * (1 - PIX) + ship };
}

function summary(c, withCoupon = true) {
  return `<div class="sum">
    <p><span>Subtotal (${c.units} ${c.units === 1 ? 'peça' : 'peças'})</span><span>${money(c.sub)}</span></p>
    ${c.dTier ? `<p><span>Compre mais, pague menos (${c.tier[1] * 100}%)</span><span>− ${money(c.dTier)}</span></p>` : ''}
    ${c.dCoupon ? `<p><span>Cupom ${coupon}</span><span>− ${money(c.dCoupon)}</span></p>` : ''}
    <p><span>Frete</span><span>${c.items.length ? (c.ship ? money(c.ship) : 'Grátis') : '-'}</span></p>
    <p class="grand"><span>Total</span><span>${money(c.total)}</span></p>
    <p class="pixline"><span>No Pix (10% off)</span><b>${money(c.pix)}</b></p>
    <p class="small"><span>Ou ${INSTALL}x de ${money(c.total / INSTALL)} sem juros</span></p>
    ${withCoupon ? `<div class="coupon"><input id="coupon" placeholder="Cupom de desconto" value="${esc(coupon)}" aria-label="Cupom de desconto"><button class="btn ghost sm" data-coupon>Aplicar</button></div>${c.tier && coupon ? '<p class="small">O desconto por quantidade não acumula com cupom.</p>' : ''}` : ''}
  </div>`;
}

function bagPanel() {
  const c = calc(), left = Math.max(0, FREE_AT - c.base);
  const d = $('#bagPanel');
  d.innerHTML = `<header><h2>Sacola</h2><button class="link" data-close>Fechar</button></header>
  ${c.items.length ? `<div class="ship-bar">${left ? `Faltam <b>${money(left)}</b> para o frete grátis` : 'Você ganhou frete grátis'}<div><i style="width:${Math.min(100, c.base / FREE_AT * 100)}%"></i></div></div>
    ${c.items.map((i, k) => `<div class="item"><img src="${i.p.imgs[0]}" alt=""><div>${i.p.name}<br><span class="small">${i.color}, tamanho ${i.size}, ${i.q} un.</span><br>${money(eff(i.p) * i.q)}</div><button class="rm" data-rm="${k}">Remover</button></div>`).join('')}
    <div class="total"><span>Total</span><span>${money(c.total)}</span></div><p class="small">${money(c.pix)} no Pix</p>
    <a class="btn" href="#/sacola" data-close>Ver sacola</a><a class="btn ghost" href="#/checkout" data-close>Finalizar pedido</a>`
    : `<p>Sua sacola está vazia.</p><a class="btn" href="#/loja" data-close>Ir às compras</a>`}`;
}

function cart() {
  const c = calc();
  if (!c.items.length) return `<section class="page"><h1>Sacola vazia</h1><div class="empty"><p>Escolha suas peças favoritas e volte aqui.</p><a class="btn" href="#/loja">Ir às compras</a></div></section>`;
  return `<section class="page">${crumbs([['Sacola']])}<h1>Sua sacola</h1></section>
  <div class="two-col"><div>${c.items.map((i, k) => `<div class="cartline"><a href="#/p/${i.id}"><img src="${i.p.imgs[0]}" alt=""></a>
      <div><a href="#/p/${i.id}">${i.p.name}</a><p class="small">Cor ${i.color}, tamanho ${i.size}</p><p>${money(eff(i.p))}</p>
        <div class="qty" style="margin-top:8px"><button data-cq="${k}|-1" aria-label="Menos">−</button><span>${i.q}</span><button data-cq="${k}|1" aria-label="Mais">+</button></div></div>
      <div style="text-align:right"><b>${money(eff(i.p) * i.q)}</b><br><button class="rm link small" data-rm="${k}">Remover</button></div></div>`).join('')}
    <div class="box" style="margin-top:28px"><h3>Calcular frete</h3><div class="ship"><input id="cep" inputmode="numeric" maxlength="9" placeholder="Digite o CEP" value="${cep === 'retirada' ? '' : esc(cep)}" aria-label="CEP"><button class="btn sm" data-ship>Calcular</button></div><div class="shipres" id="shipres"></div></div></div>
    <aside class="summary"><h2>Resumo</h2>${summary(c)}<a class="btn" href="#/checkout">Finalizar pedido</a><a class="btn ghost" href="#/loja">Continuar comprando</a></aside></div>`;
}

function checkout() {
  const c = calc();
  if (!c.items.length) return cart();
  const u = user || {};
  return `<section class="page">${crumbs([['Sacola', '#/sacola'], ['Finalizar pedido']])}<h1>Finalizar pedido</h1></section>
  <div class="two-col"><form class="form" id="checkoutForm">
    <fieldset><legend>Seus dados</legend>
      <label class="f">Nome completo<input name="nome" required autocomplete="name" value="${esc(u.nome || '')}"></label>
      <label class="f">WhatsApp<input name="fone" required inputmode="tel" autocomplete="tel" placeholder="(62) 90000-0000"></label>
      <label class="f">E-mail<input name="email" type="email" autocomplete="email" value="${esc(u.email || '')}"></label></fieldset>
    <fieldset><legend>Entrega</legend>
      <label class="r"><input type="radio" name="entrega" value="Retirar na loja (Inhumas)" ${cep === 'retirada' ? 'checked' : ''}><span>Retirar na loja em Inhumas<small>Grátis. Comprou até 11h, retira no mesmo dia.</small></span></label>
      <label class="r"><input type="radio" name="entrega" value="Entrega" ${cep !== 'retirada' ? 'checked' : ''}><span>Receber em casa<small>${c.freeShip ? 'Frete grátis' : `Frete de exemplo ${money(SHIP)}`}</small></span></label>
      <div class="form two" id="addr"><label class="f">CEP<input name="cep" inputmode="numeric" maxlength="9" value="${cep !== 'retirada' ? esc(cep) : ''}"></label><label class="f">Número<input name="num"></label><label class="f full">Endereço<input name="end" autocomplete="street-address"></label><label class="f">Bairro<input name="bairro"></label><label class="f">Cidade e UF<input name="cidade"></label></div></fieldset>
    <fieldset><legend>Pagamento</legend>
      <label class="r"><input type="radio" name="pag" value="Pix (10% off)" checked><span>Pix, 10% off<small>${money(c.pix)}</small></span></label>
      <label class="r"><input type="radio" name="pag" value="Cartão de crédito"><span>Cartão de crédito<small>Até ${INSTALL}x de ${money(c.total / INSTALL)} sem juros</small></span></label>
      <label class="r"><input type="radio" name="pag" value="Combinar pelo WhatsApp"><span>Combinar com a loja<small>A equipe confirma disponibilidade e forma de pagamento</small></span></label></fieldset>
    <button class="btn">Finalizar pelo WhatsApp</button>
    <p class="small">Neste mockup, nada é cobrado. O pagamento real (Pix e cartão) será ligado ao meio escolhido pela loja.</p></form>
    <aside class="summary"><h2>Seu pedido</h2>${c.items.map(i => `<p class="small" style="display:flex;justify-content:space-between;gap:12px"><span>${i.q}x ${i.p.name} (${i.size})</span><span>${money(eff(i.p) * i.q)}</span></p>`).join('')}${summary(c, false)}</aside></div>`;
}

function done(o) {
  return `<section class="page">${crumbs([['Pedido enviado']])}<h1>Pedido ${o.code} enviado</h1>
    <div class="prose" style="margin-top:16px"><p>Abrimos o WhatsApp da loja com os dados do seu pedido. A equipe confirma a disponibilidade e combina o pagamento e a entrega.</p><p><b>Total:</b> ${money(o.total)}</p>
    <p><a class="btn" href="#/conta/pedidos">Ver meus pedidos</a> <a class="btn ghost" href="#/loja">Continuar comprando</a></p></div></section>`;
}

const STATUS = ['Pedido recebido', 'Pago', 'Separando', 'Enviado', 'Entregue'];
function account(sub) {
  const nav = `<nav class="tabsline"><a href="#/conta" aria-current="${!sub}">Minha conta</a><a href="#/conta/pedidos" aria-current="${sub === 'pedidos'}">Meus pedidos</a><a href="#/favoritos">Meus favoritos</a><a href="#/conta/rastrear" aria-current="${sub === 'rastrear'}">Rastrear pedido</a></nav>`;
  if (sub === 'rastrear') return `<section class="page">${crumbs([['Conta', '#/conta'], ['Rastrear pedido']])}${nav}<h1>Rastrear pedido</h1>
    <form class="form" id="trackForm" style="margin-top:20px"><label class="f">Código do pedido<input name="code" placeholder="EQ-0000" required></label><button class="btn">Rastrear</button></form><div id="trackRes" style="margin-top:24px"></div></section>`;
  if (!user) return `<section class="page">${crumbs([['Entrar ou cadastrar']])}<h1>Minha conta</h1>
    <div class="cols2" style="margin-top:28px"><form class="form" id="loginForm"><h2>Já tenho cadastro</h2><label class="f">E-mail<input name="email" type="email" required></label><label class="f">Senha<input name="senha" type="password" required></label><button class="btn">Entrar</button><a class="link small" href="#/contato">Esqueci minha senha</a></form>
    <form class="form" id="signForm"><h2>Cliente nova</h2><label class="f">Nome<input name="nome" required></label><label class="f">E-mail<input name="email" type="email" required></label><label class="f">WhatsApp<input name="fone" inputmode="tel"></label><label class="f">Senha<input name="senha" type="password" required minlength="6"></label><button class="btn ghost">Cadastrar</button><p class="small">Neste mockup, o cadastro fica só neste aparelho.</p></form></div></section>`;
  if (sub === 'pedidos') return `<section class="page">${crumbs([['Conta', '#/conta'], ['Meus pedidos']])}${nav}<h1>Meus pedidos</h1><div style="margin-top:20px">${orders.length
    ? orders.map(o => `<div class="order"><b>${o.code}</b><span class="small">${o.date} · ${money(o.total)}</span><span>${o.items.join(', ')}</span><div class="status">${STATUS.map((s, i) => `<span class="${i <= 0 ? 'done' : ''}">${s}</span>`).join('')}</div></div>`).join('')
    : '<div class="empty"><p>Você ainda não fez pedidos.</p><a class="btn" href="#/loja">Ir às compras</a></div>'}</div></section>`;
  return `<section class="page">${crumbs([['Minha conta']])}${nav}<h1>Olá, ${esc(user.nome.split(' ')[0])}</h1>
    <div class="prose" style="margin-top:16px"><p>${esc(user.email)}</p><p><button class="btn ghost sm" data-logout>Sair</button></p></div></section>`;
}

function favorites() {
  const l = favs.map(byId).filter(Boolean);
  return `<section class="page">${crumbs([['Favoritos']])}<h1>Favoritos</h1><div style="margin-top:24px">${l.length ? grid(l) : `<div class="empty"><p>Toque no coração de uma peça para guardar aqui.</p><a class="btn" href="#/loja">Ver a loja</a></div>`}</div></section>`;
}

const INFO = {
  'como-comprar': ['Como comprar', `<p>Comprar na Boutique Equilíbrio é simples.</p><ol class="steps"><li><h3>Escolha</h3><p>Navegue pelas categorias, escolha cor e tamanho e coloque na sacola.</p></li><li><h3>Finalize</h3><p>Pague no Pix com 10% off, no cartão em até ${INSTALL}x sem juros ou finalize pelo WhatsApp.</p></li><li><h3>Receba</h3><p>Entregamos em todo o Brasil. Em Inhumas, retire na loja.</p></li></ol><p>Prefere atendimento humano? Chame no WhatsApp e a equipe monta o pedido com você.</p>`],
  trocas: ['Trocas e devoluções', `<p>Texto de exemplo, a ser ajustado com a loja.</p><h2>Direito de arrependimento</h2><p>Em compras feitas pelo site, você pode desistir em até 7 dias corridos após o recebimento, conforme o Código de Defesa do Consumidor.</p><h2>Troca por tamanho ou modelo</h2><ul><li>Peça sem uso, com etiqueta e na embalagem original.</li><li>Solicite pelo WhatsApp informando o número do pedido.</li><li>Na primeira troca, a loja orienta o envio ou a retirada.</li></ul><h2>Peça com defeito</h2><p>Avise em até 30 dias e a loja resolve a troca ou o reembolso.</p>`],
  perguntas: ['Perguntas frequentes', 'faq'],
  pagamento: ['Pagamento', `<p>Aceitamos as formas abaixo.</p><h2>Pix</h2><p>10% de desconto sobre o valor da compra, à vista.</p><h2>Cartão de crédito</h2><p>Em até ${INSTALL}x sem juros.</p><h2>Combinar com a loja</h2><p>Se preferir, finalize pelo WhatsApp e a equipe combina a melhor forma.</p><p class="small">Neste mockup, o pagamento real ainda não está ligado.</p>`],
  frete: ['Regras de descontos e frete', `<p>Valores de exemplo, a serem definidos pela loja.</p><h2>Frete grátis</h2><p>Compras acima de ${money(FREE_AT)} têm frete grátis para todo o Brasil.</p><h2>Retirada na loja</h2><p>Grátis, em Inhumas. Comprou até 11h, retira no mesmo dia.</p><h2>Compre mais, pague menos</h2><ul>${TIERS.map(([n, d]) => `<li>${d * 100}% off comprando ${n} ou mais peças</li>`).join('')}</ul><h2>Cupom de primeira compra</h2><p>Use PRIMEIRACOMPRA e ganhe 5% off. Não acumula com o desconto por quantidade.</p><h2>Desconto no Pix</h2><p>10% sobre o valor da compra.</p>`],
  sobre: ['Quem somos', `<p>A Boutique Equilíbrio é uma loja de moda feminina em Inhumas, Goiás, com curadoria de peças e marcas selecionadas para mulheres que fazem da elegância sua assinatura.</p><p>Neste site, você encontra as novidades da loja e atendimento próximo pelo WhatsApp.</p>`],
  onde: ['Onde estamos', `<p>Inhumas, Goiás.</p><p>Endereço completo e horário de atendimento serão informados pela loja.</p><p><a class="btn" data-wa-link target="_blank" rel="noopener" href="#">Falar com a loja</a></p>`],
  privacidade: ['Política de privacidade', `<p>Texto de exemplo. Os dados informados (nome, contato e entrega) são usados só para atender seu pedido. Você pode pedir a exclusão a qualquer momento pelo WhatsApp da loja.</p>`],
  termos: ['Termos de uso', `<p>Texto de exemplo, a ser definido com a loja. Preços e disponibilidade podem mudar sem aviso e são confirmados no fechamento do pedido.</p>`],
  seguranca: ['Segurança', `<p>Os dados do pedido são tratados com cuidado e o pagamento é feito em ambiente seguro do meio escolhido pela loja.</p>`],
  cashback: ['Cashback', `<p>Em cada compra, você recebe de volta ${CASHBACK * 100}% do valor em bônus para usar na próxima compra. Regra de exemplo, a ser definida pela loja.</p>`]
};
const FAQ = [['Como sei qual tamanho comprar?', 'Cada peça tem uma tabela de medidas. Se ficar em dúvida, chame no WhatsApp que a equipe ajuda.'], ['Vocês entregam em todo o Brasil?', 'Sim. Em Inhumas, você também pode retirar na loja.'], ['Quanto tempo leva para chegar?', 'O prazo aparece ao calcular o frete com o seu CEP.'], ['Posso trocar a peça?', 'Sim. Veja as regras em Trocas e devoluções.'], ['O Pix tem desconto?', 'Sim, 10% sobre o valor da compra.']];

function info(key) {
  const [title, body] = INFO[key] || INFO['como-comprar'];
  const links = [['como-comprar', 'Como comprar'], ['trocas', 'Trocas e devoluções'], ['perguntas', 'Perguntas frequentes'], ['pagamento', 'Pagamento'], ['frete', 'Descontos e frete'], ['sobre', 'Quem somos'], ['privacidade', 'Privacidade']];
  const content = body === 'faq' ? `<div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>` : `<div class="prose">${body}</div>`;
  return `<section class="page">${crumbs([[title]])}<nav class="tabsline">${links.map(([k, t]) => `<a href="#/info/${k}" aria-current="${k === key}">${t}</a>`).join('')}</nav><h1>${title}</h1><div style="margin-top:24px">${content}</div></section>`;
}

function contact() {
  return `<section class="page">${crumbs([['Contato']])}<h1>Contato</h1><div class="cols2" style="margin-top:28px">
    <form class="form" id="contactForm"><label class="f">Nome<input name="nome" required></label><label class="f">E-mail ou WhatsApp<input name="via" required></label><label class="f">Mensagem<textarea name="msg" rows="5" required></textarea></label><button class="btn">Enviar pelo WhatsApp</button></form>
    <div class="prose"><h2>Atendimento</h2><p>Chame no WhatsApp: (62) 98577-1712</p><p><a class="link" target="_blank" rel="noopener" href="https://www.instagram.com/boutiqueequilibrio1/">@boutiqueequilibrio1</a></p><p>Inhumas, Goiás</p><p class="small">Horário de atendimento a definir com a loja.</p></div></div></section>`;
}

function gift() {
  return `<section class="page">${crumbs([['Cartão presente']])}<h1>Cartão presente</h1><p class="catdesc">Presenteie com a liberdade de escolher. O valor vira crédito na loja.</p>
    <div class="gift" style="margin-top:28px" id="giftVals">${[100, 200, 300, 500].map(v => `<button data-gift="${v}" aria-pressed="false">${money(v)}</button>`).join('')}</div>
    <p style="margin-top:24px"><a class="btn" id="giftBuy" data-wa-link target="_blank" rel="noopener" href="${wa('Olá! Quero um cartão presente.')}">Pedir pelo WhatsApp</a></p></section>`;
}

function searchPage(q) {
  const t = decodeURIComponent(q || '').toLowerCase();
  const base = PRODUCTS.filter(p => (p.name + ' ' + p.colors.join(' ') + ' ' + p.cats.join(' ') + ' ' + p.subs.join(' ')).toLowerCase().includes(t));
  return listing(`Busca: ${esc(t)}`, base, [['Busca']]);
}

function footer() {
  $('#footer').innerHTML = `<div><img class="logo" src="../assets/logo.png" alt="Boutique Equilíbrio"><p>Curadoria de moda feminina e marcas selecionadas. Para mulheres que fazem da elegância sua assinatura.</p>
    <h3 style="margin-top:20px">Pague com</h3><div class="pay"><svg viewBox="0 0 64 28" role="img" aria-label="Pix"><g transform="translate(14 14) rotate(45)"><rect x="-7" y="-7" width="14" height="14" rx="2" fill="#32bcad"/></g><text x="30" y="20" font-family="Arial" font-size="16" font-weight="700" fill="#1a1a1a">Pix</text></svg><svg viewBox="0 0 64 28" role="img" aria-label="Visa"><text x="32" y="20" text-anchor="middle" font-family="Arial" font-size="20" font-weight="800" font-style="italic" fill="#1a1f71">VISA</text></svg><svg viewBox="0 0 64 28" role="img" aria-label="Mastercard"><circle cx="24" cy="14" r="10" fill="#eb001b"/><circle cx="40" cy="14" r="10" fill="#f79e1b"/><path d="M32 6.8a10 10 0 0 1 0 14.4 10 10 0 0 1 0-14.4z" fill="#ff5f00"/></svg><svg viewBox="0 0 64 28" role="img" aria-label="Elo"><text x="32" y="20" text-anchor="middle" font-family="Arial" font-size="19" font-weight="800" fill="#1a1a1a">elo</text><circle cx="50" cy="8" r="3" fill="#ffcb05"/></svg><svg viewBox="0 0 64 28" role="img" aria-label="American Express"><rect x="2" y="4" width="60" height="20" rx="3" fill="#2e77bc"/><text x="32" y="19" text-anchor="middle" font-family="Arial" font-size="11" font-weight="800" fill="#fff">AMEX</text></svg></div>
    </div>
    <div><h3>Categorias</h3><a href="#/lancamentos">Lançamentos</a>${CATS.map(c => `<a href="#/loja/${encodeURIComponent(c)}">${c}</a>`).join('')}<a href="#/promocao">Promoção</a><a href="#/cartao-presente">Cartão presente</a></div>
    <div><h3>Institucional</h3><a href="#/info/sobre">Quem somos</a><a href="#/info/como-comprar">Como comprar</a><a href="#/info/trocas">Trocas e devoluções</a><a href="#/info/frete">Frete e descontos</a><a href="#/info/perguntas">Perguntas frequentes</a><a href="#/info/cashback">Cashback</a><a href="#/info/seguranca">Segurança</a><a href="#/info/privacidade">Política de privacidade</a><a href="#/info/termos">Termos de uso</a><a href="#/info/onde">Onde estamos</a></div>
    <div><h3>Atendimento</h3><a data-wa="Olá! Vim pelo site." href="#">WhatsApp (62) 98577-1712</a><a target="_blank" rel="noopener" href="https://www.instagram.com/boutiqueequilibrio1/">Instagram @boutiqueequilibrio1</a><span>Inhumas, Goiás</span><a href="#/contato">Fale conosco</a><a href="#/conta/rastrear">Rastrear pedido</a><a href="#/painel" class="small">Painel da loja</a></div>
    <div class="secband"><h3>Compre com segurança</h3><ul class="seals"><li><svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#44594b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span><b>Site seguro</b>Certificado SSL, conexão criptografada (HTTPS)</span></li><li><svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#44594b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg><span><b>Compra segura</b>Seus dados e seu pedido protegidos</span></li><li><svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#44594b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg><span><b>Privacidade e LGPD</b>Usamos seus dados só para o pedido</span></li><li><a href="https://transparencyreport.google.com/safe-browsing/search?url=luixsouza.github.io" target="_blank" rel="noopener"><svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><path fill="#4285f4" d="M45.100 24.500c0-1.600-.1-3.100-.4-4.500H24v8.500h11.800a10.100 10.100 0 0 1-4.400 6.600v5.500h7.100c4.200-3.800 6.600-9.500 6.600-16.100Z"/><path fill="#34a853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500c-2 1.300-4.500 2.100-7.400 2.100-5.700 0-10.500-3.800-12.200-9H4.500v5.700A22 22 0 0 0 24 46Z"/><path fill="#fbbc05" d="M11.800 28.300a13.200 13.200 0 0 1 0-8.600V14H4.500a22 22 0 0 0 0 20l7.300-5.700Z"/><path fill="#ea4335" d="M24 10.700c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300A22 22 0 0 0 4.500 14l7.300 5.700c1.700-5.200 6.500-9 12.200-9Z"/></svg><span><b>Google Safe Browsing</b>Verificar a segurança deste site</span></a></li></ul></div></div>
    <div class="legal"><span>© 2026 Boutique Equilíbrio. Todos os direitos reservados. CNPJ a informar.</span><span>Compra segura · Entrega para todo o Brasil</span></div>`;
}

function nav() {
  const cats = CATS.map(c => `<div class="dd"><a href="#/loja/${encodeURIComponent(c)}">${c}</a>${MENU[c].length ? `<div class="menu"><a class="all" href="#/loja/${encodeURIComponent(c)}">Ver tudo em ${c}</a>${MENU[c].map(s => `<a href="#/loja/${encodeURIComponent(c)}/${encodeURIComponent(s)}">${s}</a>`).join('')}</div>` : ''}</div>`).join('');
  $('#mainNav').innerHTML = `<div class="dd"><a href="#/loja">Roupas</a><div class="menu mega">${CATS.filter(c => MENU[c].length).map(c => `<div><h4>${c}</h4>${MENU[c].map(s => `<a href="#/loja/${encodeURIComponent(c)}/${encodeURIComponent(s)}">${s}</a>`).join('')}<a class="all" href="#/loja/${encodeURIComponent(c)}">Ver tudo</a></div>`).join('')}</div></div>
    <a href="#/lancamentos">Lançamentos</a>${cats}<a class="tag" href="#/promocao">Promoção</a><a href="#/cartao-presente">Cartão presente</a><a href="#/info/sobre">Quem somos</a>`;
}

function menuPanel() {
  $('#menuPanel').innerHTML = `<header><h2>Menu</h2><button class="link" data-close>Fechar</button></header>
  <nav class="mnav"><a href="#/lancamentos" data-close>Lançamentos</a>
    ${CATS.map(c => MENU[c].length ? `<details><summary>${c}</summary><a href="#/loja/${encodeURIComponent(c)}" data-close>Ver tudo em ${c}</a>${MENU[c].map(s => `<a href="#/loja/${encodeURIComponent(c)}/${encodeURIComponent(s)}" data-close>${s}</a>`).join('')}</details>` : `<a href="#/loja/${encodeURIComponent(c)}" data-close>${c}</a>`).join('')}
    <a href="#/promocao" data-close>Promoção</a><a href="#/cartao-presente" data-close>Cartão presente</a><a href="#/info/sobre" data-close>Quem somos</a>
    <div class="mini"><a href="#/conta" data-close>Minha conta</a><a href="#/conta/pedidos" data-close>Meus pedidos</a><a href="#/favoritos" data-close>Meus favoritos</a><a href="#/conta/rastrear" data-close>Rastrear pedido</a>
      <a href="#/info/como-comprar" data-close>Como comprar</a><a href="#/info/trocas" data-close>Trocas e devoluções</a><a href="#/info/perguntas" data-close>Perguntas frequentes</a><a href="#/info/pagamento" data-close>Pagamento</a><a href="#/info/frete" data-close>Descontos e frete</a><a href="#/contato" data-close>Contato</a></div></nav>
  <a class="btn" data-wa="Olá! Vim pelo site." href="#" data-close>Falar no WhatsApp</a>`;
}

function filterPanel() {
  const colors = [...new Set(PRODUCTS.flatMap(p => p.colors))];
  $('#filterPanel').innerHTML = `<header><h2>Filtrar</h2><button class="link" data-close>Fechar</button></header>
  <div class="opt"><span class="lab"><b>Tamanho</b></span><div class="row">${SIZES.map(s => `<button class="sz" data-f="sizes|${s}" aria-pressed="${filters.sizes.includes(s)}">${s}</button>`).join('')}</div></div>
  <div class="opt"><span class="lab"><b>Cor</b></span><div class="row">${colors.map(c => `<button class="sw" data-f="colors|${c}" aria-pressed="${filters.colors.includes(c)}"><i style="background:${HEX[c] || '#ccc'}"></i>${c}</button>`).join('')}</div></div>
  <div class="opt"><span class="lab"><b>Preço</b></span><div class="row">${[['a', 'Até R$ 299'], ['b', 'R$ 300 a R$ 399'], ['c', 'A partir de R$ 400']].map(([k, t]) => `<button class="sw" data-f="price|${k}" aria-pressed="${filters.price === k}">${t}</button>`).join('')}</div></div>
  <div class="opt"><span class="lab"><b>Oferta</b></span><div class="row"><button class="sw" data-f="promo|1" aria-pressed="${filters.promo}">Em promoção</button></div></div>
  <button class="btn" data-close>Ver resultados</button><button class="link" data-clearfilters>Limpar filtros</button>`;
}

function counts() {
  const n = bag.reduce((s, i) => s + i.q, 0);
  $$('.nbag').forEach(e => e.textContent = n || '');
  $$('.nfav').forEach(e => e.textContent = favs.length || '');
  $('#who').innerHTML = user ? `Olá, <b>${esc(user.nome.split(' ')[0])}</b>` : 'Olá, <b>entre</b> ou <b>cadastre-se</b>';
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
}

function overlay(id, open) {
  ['bagPanel', 'menuPanel', 'filterPanel'].forEach(x => { $('#' + x).hidden = !(open && x === id); });
  $('#scrim').hidden = !open;
}
function openBag() { bagPanel(); overlay('bagPanel', true); }
function closeAll() { overlay('', false); $('#modal').hidden = true; }

function modal(html) {
  const m = $('#modal'); m.hidden = false;
  m.innerHTML = `<div><button class="x" data-closem aria-label="Fechar">×</button>${html}</div>`;
  const f = m.querySelector('input,textarea,button:not(.x)'); f && f.focus();
}

function openModal(kind, arg) {
  if (kind === 'news') modal(`<h2>5% off na sua primeira compra</h2><p class="soft">Cadastre seu e-mail e receba o cupom, além de novidades e campanhas.</p><form id="popForm" class="form"><input type="email" required placeholder="Seu e-mail" aria-label="Seu e-mail"><label class="ck"><input type="checkbox" required> Aceito receber novidades da loja por e-mail</label><button class="btn full">Quero meu cupom</button></form>`);
  if (kind === 'contact') modal(`<h2>Central de atendimento</h2><p class="soft">Fale com a equipe da loja pelo canal que preferir.</p><a class="btn full" data-wa="Olá! Preciso de ajuda." href="#" target="_blank" rel="noopener">WhatsApp (62) 98577-1712</a><a class="btn ghost full" target="_blank" rel="noopener" href="https://www.instagram.com/boutiqueequilibrio1/">Instagram</a><a class="btn ghost full" href="#/contato" data-closem>Enviar mensagem</a><p class="small">Inhumas, Goiás</p>`);
  if (kind === 'sizes') modal(`<h2>Tabela de medidas</h2>${sizeTable}`);
  if (kind === 'review') modal(`<h2>Avaliar esta peça</h2><form id="revForm" class="form"><label class="f">Nota<select name="n"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select></label><label class="f">Comentário<textarea name="c" rows="4" required></textarea></label><button class="btn full">Enviar avaliação</button></form>`);
  if (kind === 'quick') {
    const p = byId(arg);
    modal(`<h2>${p.name}</h2><p>${money(eff(p))} · ${money(eff(p) * (1 - PIX))} no Pix</p><div class="opt"><span class="lab">Cor</span><div class="row">${p.colors.map((c, i) => `<button class="sw" data-color="${c}" aria-pressed="${i === 0}"><i style="background:${HEX[c] || '#ccc'}"></i>${c}</button>`).join('')}</div></div>
      <div class="opt"><span class="lab">Tamanho</span><div class="row">${SIZES.map(s => `<button class="sz" data-size="${s}" aria-pressed="false" ${p.stock[s] ? '' : 'disabled'}>${s}</button>`).join('')}</div></div><button class="btn full" data-add="${p.id}">Colocar na sacola</button>`);
  }
}

function addToBag(id, scope) {
  const sz = scope.querySelector('[data-size][aria-pressed="true"]');
  if (!sz) return toast('Escolha um tamanho');
  const colorBtn = scope.querySelector('[data-color][aria-pressed="true"]');
  const color = colorBtn ? colorBtn.dataset.color : byId(id).colors[0];
  const q = +(scope.querySelector('#qty') || { textContent: 1 }).textContent;
  const f = bag.find(i => i.id === id && i.size === sz.dataset.size && i.color === color);
  f ? f.q += q : bag.push({ id, size: sz.dataset.size, color, q });
  save('eq2-bag', bag); counts(); $('#modal').hidden = true; openBag();
}

function shipResult(box) {
  const v = cep.replace(/\D/g, '');
  if (cep === 'retirada') return;
  if (v.length !== 8) { box.innerHTML = '<p class="small">Digite um CEP com 8 números.</p>'; return; }
  const c = calc();
  box.innerHTML = `<p><span>Retirar na loja (Inhumas)</span><b>Grátis</b></p><p><span>Entrega, 3 a 7 dias úteis (exemplo)</span><b>${c.freeShip ? 'Grátis' : money(SHIP)}</b></p><p class="small" style="border:0">Frete grátis acima de ${money(FREE_AT)}. Valores de exemplo, o cálculo real entra com Melhor Envio ou Correios.</p>`;
}

function stepAnn() { $('#annText').textContent = ANN[annIndex]; }

function route() {
  const [, r = '', a, b] = location.hash.split('/');
  const A = a && decodeURIComponent(a), B = b && decodeURIComponent(b);
  const views = {
    '': home, loja: () => shop(A, B), lancamentos: () => listing('Lançamentos', PRODUCTS, [['Lançamentos']], 'As peças mais recentes da loja.'),
    promocao: () => listing('Promoção', PRODUCTS.filter(p => p.promo), [['Promoção']], 'Peças com preço especial, enquanto durarem.'),
    busca: () => searchPage(a), p: () => product(byId(A)), favoritos: favorites, sacola: cart, checkout, pedido: () => done(orders.find(o => o.code === A) || orders[0] || { code: '', total: 0 }),
    conta: () => account(A), info: () => info(A), contato: contact, 'cartao-presente': gift, painel: () => `<section class="page"><h1>Painel da loja</h1><p class="catdesc">Na loja completa, a equipe cadastra peças, preços, estoque e acompanha os pedidos por aqui.</p></section>`
  };
  $('#app').innerHTML = (views[r] || home)();
  $$('.tabs [data-tab]').forEach(t => t.classList.toggle('cur', t.dataset.tab === r));
  if (r === 'p') { const p = byId(A); if (p) { $('#tabbody').innerHTML = tabBody('desc', p); document.title = p.name + ' | Boutique Equilíbrio'; } } else document.title = 'Boutique Equilíbrio';
  counts();
  if (r === 'sacola') { const bx = $('#shipres'); if (bx && cep && cep !== 'retirada') shipResult(bx); }
}

addEventListener('click', e => {
  const t = e.target.closest('[data-fav],[data-img],[data-size],[data-color],[data-add],[data-rm],[data-close],[data-open],[data-quick],[data-ann],[data-slide],[data-goslide],[data-page],[data-f],[data-unfilter],[data-clearfilters],[data-qty],[data-cq],[data-coupon],[data-ship],[data-share],[data-tab-d],[data-closem],[data-cookie],[data-logout],[data-gift],#scrim,#modal');
  if (!t) return;
  const d = t.dataset;
  if (t.id === 'modal' && e.target.id !== 'modal') return;
  if (d.fav) {
    favs = favs.includes(d.fav) ? favs.filter(x => x !== d.fav) : [...favs, d.fav]; save('eq2-favs', favs);
    toast(favs.includes(d.fav) ? 'Guardado nos favoritos' : 'Removido dos favoritos');
    const y = scrollY; route(); scrollTo({ top: y, behavior: 'instant' }); return;
  }
  if (d.img) { $('#main').src = d.img; $$('[data-img]').forEach(b => b.setAttribute('aria-current', b === t)); }
  else if (d.size) { t.parentElement.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', b === t)); }
  else if (d.color) { t.parentElement.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', b === t)); const n = $('#colorName'); if (n) n.textContent = d.color; }
  else if (d.add) addToBag(d.add, t.closest('#modal') || document);
  else if (d.rm !== undefined) { bag.splice(+d.rm, 1); save('eq2-bag', bag); counts(); if (!$('#bagPanel').hidden) bagPanel(); route(); }
  else if (d.cq) { const [k, n] = d.cq.split('|'); bag[+k].q = Math.max(1, bag[+k].q + +n); save('eq2-bag', bag); route(); }
  else if (d.open === 'bag') openBag();
  else if (d.open === 'menu') { menuPanel(); overlay('menuPanel', true); counts(); }
  else if (d.open === 'filters') { filterPanel(); overlay('filterPanel', true); }
  else if (d.open) openModal(d.open);
  else if (d.quick) openModal('quick', d.quick);
  else if (d.ann) { annIndex = (annIndex + +d.ann + ANN.length) % ANN.length; stepAnn(); }
  else if (d.slide || d.goslide) { slideIndex = d.goslide ? +d.goslide : (slideIndex + +d.slide + SLIDES.length) % SLIDES.length; route(); }
  else if (d.page) { e.preventDefault(); page = +d.page; route(); scrollTo({ top: 0, behavior: 'instant' }); }
  else if (d.f) { const [k, v] = d.f.split('|'); if (k === 'sizes' || k === 'colors') filters[k] = filters[k].includes(v) ? filters[k].filter(x => x !== v) : [...filters[k], v]; else if (k === 'price') filters.price = filters.price === v ? '' : v; else filters.promo = !filters.promo; page = 1; filterPanel(); route(); }
  else if (d.unfilter) { const [k, v] = d.unfilter.split('|'); if (k === 'sizes' || k === 'colors') filters[k] = filters[k].filter(x => x !== v); else if (k === 'price') filters.price = ''; else filters.promo = false; page = 1; route(); }
  else if (d.clearfilters !== undefined) { filters = { sizes: [], colors: [], price: '', promo: false }; page = 1; if (!$('#filterPanel').hidden) filterPanel(); route(); }
  else if (d.qty) { const q = $('#qty'); q.textContent = Math.max(1, +q.textContent + +d.qty); }
  else if (d.coupon !== undefined) { const v = $('#coupon').value.trim().toUpperCase(); if (v && !COUPONS[v]) return toast('Cupom inválido'); coupon = v; save('eq2-coupon', coupon); toast(v ? 'Cupom aplicado' : 'Cupom removido'); route(); }
  else if (d.ship !== undefined) { cep = $('#cep').value.trim(); save('eq2-cep', cep); shipResult($('#shipres')); }
  else if (d.share !== undefined) { navigator.clipboard && navigator.clipboard.writeText(location.href).catch(() => {}); toast('Link copiado'); }
  else if (d.tabD) { $$('[data-tab-d]').forEach(b => b.setAttribute('aria-selected', b === t)); $('#tabbody').innerHTML = tabBody(d.tabD, byId(decodeURIComponent(location.hash.split('/')[2]))); }
  else if (d.cookie !== undefined) { save('eq2-cookie', 1); $('#cookie').hidden = true; }
  else if (d.logout !== undefined) { user = null; save('eq2-user', null); counts(); route(); }
  else if (d.gift) { $$('[data-gift]').forEach(b => b.setAttribute('aria-pressed', b === t)); $('#giftBuy').href = wa(`Olá! Quero um cartão presente de ${money(+d.gift)}.`); }
  else if (d.closem !== undefined || t.id === 'modal') $('#modal').hidden = true;
  else closeAll();
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
addEventListener('change', e => { if (e.target.id === 'sort') { sort = e.target.value; page = 1; route(); } if (e.target.name === 'entrega') $('#addr').hidden = e.target.value.startsWith('Retirar'); });

addEventListener('submit', e => {
  e.preventDefault();
  const id = e.target.id, f = new FormData(e.target);
  if (id === 'searchForm') { const q = $('#q').value.trim(); $('#suggest').hidden = true; if (q) location.hash = '#/busca/' + encodeURIComponent(q); return; }
  if (id === 'newsForm' || id === 'popForm') { save('eq2-news', 1); closeAll(); toast('Pronto! Use o cupom PRIMEIRACOMPRA na sua primeira compra'); return; }
  if (id === 'loginForm') { user = { nome: (f.get('email') + '').split('@')[0], email: f.get('email') }; save('eq2-user', user); toast('Você entrou'); route(); counts(); return; }
  if (id === 'signForm') { user = { nome: f.get('nome'), email: f.get('email') }; save('eq2-user', user); toast('Cadastro feito'); route(); counts(); return; }
  if (id === 'trackForm') { const o = orders.find(x => x.code === (f.get('code') + '').toUpperCase()); $('#trackRes').innerHTML = o ? `<div class="order"><b>${o.code}</b><div class="status">${STATUS.map((s, i) => `<span class="${i <= 0 ? 'done' : ''}">${s}</span>`).join('')}</div></div>` : '<p>Não achamos esse código. Confira ou chame a loja no WhatsApp.</p>'; return; }
  if (id === 'revForm') { closeAll(); toast('Obrigada! Sua avaliação foi enviada para a loja'); return; }
  if (id === 'contactForm') { window.open(wa(`Olá! Sou ${f.get('nome')} (${f.get('via')}). ${f.get('msg')}`), '_blank', 'noopener'); return; }
  if (id === 'checkoutForm') {
    const c = calc(), code = 'EQ-' + String(Date.now()).slice(-5);
    const lines = c.items.map(i => `• ${i.q}x ${i.p.name} (${i.color}, ${i.size})`).join('\n');
    const msg = `Olá! Quero fazer este pedido (${code}):\n${lines}\n\nTotal: ${money(c.total)} (${money(c.pix)} no Pix)\nNome: ${f.get('nome')}\nWhatsApp: ${f.get('fone')}\nEntrega: ${f.get('entrega')}${f.get('end') ? '\nEndereço: ' + f.get('end') + ', ' + f.get('num') + ', ' + f.get('bairro') + ', ' + f.get('cidade') + ' ' + f.get('cep') : ''}\nPagamento: ${f.get('pag')}`;
    orders.unshift({ code, date: new Date().toLocaleDateString('pt-BR'), total: c.total, items: c.items.map(i => `${i.q}x ${i.p.name}`) }); save('eq2-orders', orders);
    bag = []; save('eq2-bag', bag); counts();
    window.open(wa(msg), '_blank', 'noopener');
    location.hash = '#/pedido/' + code; return;
  }
});

const q = $('#q');
q.addEventListener('input', () => {
  const t = q.value.trim().toLowerCase(), box = $('#suggest');
  if (t.length < 2) { box.hidden = true; return; }
  const r = PRODUCTS.filter(p => (p.name + ' ' + p.cats.join(' ')).toLowerCase().includes(t)).slice(0, 5);
  box.innerHTML = r.length ? r.map(p => `<a href="#/p/${p.id}"><img src="${p.imgs[0]}" alt=""><span>${p.name}<br><small class="soft">${money(eff(p))}</small></span></a>`).join('') : '<p>Nenhuma peça encontrada.</p>';
  box.hidden = false;
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) $('#suggest').hidden = true; });

document.addEventListener('mousemove', e => {
  const z = e.target.closest && e.target.closest('#zoom');
  $$('.mainwrap').forEach(m => { if (m !== z) m.classList.remove('zoom'); });
  if (z && matchMedia('(hover:hover)').matches) { const r = z.getBoundingClientRect(); z.classList.add('zoom'); const i = z.querySelector('img'); i.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; }
});

addEventListener('hashchange', () => { closeAll(); route(); scrollTo({ top: 0, behavior: 'instant' }); });
setInterval(() => { annIndex = (annIndex + 1) % ANN.length; stepAnn(); }, 5000);
setInterval(() => { if (!location.hash.replace('#', '').replace('/', '')) { slideIndex = (slideIndex + 1) % SLIDES.length; $$('.slide').forEach((s, i) => s.classList.toggle('on', i === slideIndex)); $$('[data-goslide]').forEach((b, i) => b.setAttribute('aria-current', i === slideIndex)); } }, 7000);

nav(); footer(); stepAnn(); route();
if (!store('eq2-cookie', 0)) $('#cookie').hidden = false;
if (!store('eq2-news', 0) && !sessionStorage.getItem('eq2-pop')) setTimeout(() => { sessionStorage.setItem('eq2-pop', 1); if ($('#modal').hidden) openModal('news'); }, 6000);

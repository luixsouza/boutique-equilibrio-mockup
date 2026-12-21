// Catálogo montado a partir das publicações públicas de @boutiqueequilibrio1 (dez/2026).
// Preços e tamanhos são EXEMPLOS: nenhuma legenda informa valores ou grade.
const WHATS = '5562985771712';

const img = (code, n = 0) => `assets/web/hd-${code}-${n}.jpg`;
const P = (id, n, name, cats, color, price, desc) =>
  ({ id, name, cats, color, price, desc, imgs: Array.from({ length: n }, (_, i) => img(id, i)) });

const PRODUCTS = [
  P('DhLyyRwS3f5', 1, 'Conjunto um ombro só e saia midi com fenda', ['Conjuntos','Festa'], 'Vermelho', 389,
    'Para uma ocasião especial, uma escolha à altura.\n\nO vermelho ganha destaque em um conjunto que une a elegância da blusa de um ombro só à feminilidade da saia midi com fenda.\n\nRecortes que valorizam, detalhes que encantam e uma presença impossível de passar despercebida.'),
  P('DhLmkM1yeAJ', 1, 'Vestido midi vermelho com fenda', ['Vestidos','Festa'], 'Vermelho', 299,
    'Já pensou no seu look de Natal?\n\nO vestido é o protagonista, e o vermelho é a escolha perfeita para celebrar com elegância, presença e personalidade.'),
  P('DhLlbGwyhPG', 1, 'Vestido midi vermelho com amarração', ['Vestidos','Festa'], 'Vermelho', 279,
    'A cor é intensa, a energia é boa e o momento pede produções nada óbvias. Dos encontros de fim de ano às festas que rendem boas histórias, o vermelho é a escolha certa para celebrar estilo e personalidade.'),
  P('DhFi_fAoGKp', 3, 'Blusa off white e calça jeans cinza', ['Calças e jeans','Blusas'], 'Off white', 329,
    'O essencial nunca sai de moda.\n\nLeveza, elegância e estilo em perfeita harmonia.'),
  P('DhEay7no4n6', 4, 'Calça barrel jeans e blusa marrom', ['Calças e jeans','Blusas'], 'Marrom', 359,
    'A calça barrel é a protagonista da vez!\n\nCom sua modelagem arredondada e shape contemporâneo, ela transforma o jeans em uma peça cheia de personalidade. Combinada ao marrom, resulta em uma produção moderna, elegante e atual.'),
  P('DhDrfkgINIA', 3, 'Vestido curto bordado com brilho', ['Vestidos','Festa'], 'Dourado', 469,
    'O brilho certo transforma tudo.\n\nEm um tom sofisticado, bordados delicados e aplicações que iluminam cada detalhe, este vestido é a escolha perfeita para quem deseja marcar presença com elegância e personalidade.'),
  P('DhDqWXZoPwX', 3, 'Blusa com ilhós dourados e saia amarela', ['Conjuntos','Blusas'], 'Amarelo', 319,
    'A combinação perfeita entre personalidade e elegância.\n\nO amarelo ilumina a produção, enquanto os detalhes dourados trazem charme e sofisticação.'),
  P('DhDplvQoGxQ', 5, 'Cropped com zíper e saia assimétrica', ['Conjuntos'], 'Off white', 349,
    'Elegância que se revela nos detalhes.\n\nA harmonia do tom neutro, a modelagem contemporânea e o charme da saia assimétrica traduzem uma sofisticação que dispensa excessos.'),
  P('Dg_N1qkI5qZ', 3, 'Conjunto em renda, cropped e saia midi', ['Conjuntos','Festa'], 'Vermelho', 429,
    'Vermelho para se apaixonar!\n\nUm conjunto em renda que une delicadeza, elegância e sofisticação. O cropped com detalhes vazados e a saia midi criam uma composição encantadora.'),
  P('Dg_Lm2Ao1Aq', 3, 'Blusa vermelha e calça listrada', ['Calças e jeans','Blusas'], 'Vermelho', 339,
    'Um look que traduz elegância e personalidade!\n\nA combinação perfeita do vermelho marcante com a delicadeza da calça listrada, criando uma produção moderna, sofisticada e cheia de charme.')
];
const CATS = ['Vestidos','Conjuntos','Blusas','Calças e jeans','Festa'];
// capa com o look inteiro, não o detalhe
PRODUCTS.find(p => p.id === 'DhDqWXZoPwX').imgs.push(img('DhDqWXZoPwX', 0));
PRODUCTS.find(p => p.id === 'DhDqWXZoPwX').imgs.shift();
const byId = id => PRODUCTS.find(p => p.id === id);

const $ = s => document.querySelector(s);
const store = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let bag = store('eq-bag', []), favs = store('eq-favs', []), showPrice = store('eq-price', false);

const money = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const price = v => showPrice ? `${money(v)} (exemplo)` : 'Preço sob consulta';
const total = () => showPrice ? money(bag.reduce((s, i) => s + byId(i.id).price * i.q, 0)) + ' (exemplo)' : 'A confirmar';
const wa = msg => `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }

const card = p => `<article class="card">
  <a href="#/p/${p.id}"><span class="ph"><img src="${p.imgs[0]}" alt="${p.name}" loading="lazy">${p.imgs[1] ? `<img src="${p.imgs[1]}" alt="" loading="lazy">` : ''}</span>
  <span class="name">${p.name}</span></a><span class="price">${price(p.price)}</span>
  <button class="fav" data-fav="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Favoritar ${p.name}">${favs.includes(p.id) ? '♥' : '♡'}</button></article>`;

function home() {
  const circle = (c, src) => `<a href="#/loja/${encodeURIComponent(c)}"><img src="${src}" alt="">${c}</a>`;
  return `
  <section class="hero">
    <div class="say"><h1>Sensivelmente feminina</h1>
      <p>Curadoria de moda feminina e marcas selecionadas, para mulheres que fazem da elegância sua assinatura.</p>
      <a class="btn" href="#/loja/Festa">Ver looks de fim de ano</a></div>
    <a class="ph" href="#/p/DhLyyRwS3f5"><img src="${img('DhLyyRwS3f5')}" alt="Conjunto vermelho um ombro só"><span>Conjunto um ombro só</span></a>
    <a class="ph" href="#/p/DhDplvQoGxQ"><img src="${img('DhDplvQoGxQ', 3)}" alt="Cropped e saia assimétrica em tom neutro"><span>Cropped e saia assimétrica</span></a>
  </section>
  <nav class="circles" aria-label="Categorias">
    ${circle('Vestidos', img('DhDrfkgINIA', 2))}${circle('Conjuntos', img('Dg_N1qkI5qZ'))}${circle('Blusas', img('DhDqWXZoPwX'))}${circle('Calças e jeans', img('DhEay7no4n6'))}${circle('Festa', img('DhLlbGwyhPG'))}
  </nav>
  <section class="block"><div class="head"><h2>Acabou de chegar</h2><a href="#/loja">Ver todas as peças</a></div>
    <div class="grid">${PRODUCTS.slice(2).map(card).join('')}</div></section>
  <section class="duo">
    <div class="txt"><h2>O vermelho é a escolha do fim de ano</h2>
      <p>Dos encontros de dezembro à ceia de Natal: vestidos, renda e conjuntos para celebrar com presença.</p>
      <a class="btn" href="#/loja/Festa">Escolher meu look</a></div>
    <div class="pics"><img src="${img('DhLmkM1yeAJ')}" alt="Dois vestidos midi vermelhos" loading="lazy"><img src="${img('Dg_N1qkI5qZ', 2)}" alt="Conjunto em renda vermelho" loading="lazy"></div>
  </section>
  <section class="block"><div class="head"><h2>Elas usam</h2><a href="https://www.instagram.com/boutiqueequilibrio1/" target="_blank" rel="noopener">Marque @boutiqueequilibrio1</a></div>
    <div class="wear">
      <div><img src="${img('DhDrwVJnlcI', 1)}" alt="Vestido off white com bolsa dourada" loading="lazy"><p>@mariduguimaraes</p></div>
      <div><img src="${img('Dg_MLqBBCUn')}" alt="Vestido tomara que caia vermelho" loading="lazy"><p>@mariduguimaraes</p></div>
    </div></section>
  <section class="block"><div class="head"><h2>Peça pelo site, receba com o carinho da loja</h2></div>${steps()}</section>`;
}

const steps = () => `<ol class="steps">
  <li><h3>Escolha as peças</h3><p>Monte sua sacola com o tamanho que costuma usar.</p></li>
  <li><h3>Envie o pedido</h3><p>Ele chega pronto no WhatsApp da loja, com peças e tamanhos.</p></li>
  <li><h3>Combine pagamento e entrega</h3><p>A equipe confirma disponibilidade e valor. Retire em Inhumas ou receba em casa.</p></li></ol>`;

let q = '', sort = 'new';
function shop(cat) {
  return `<section class="page"><h1>${cat || 'Todas as peças'}</h1>
    <div class="filters">
      ${['', ...CATS].map(c => `<a class="chip" aria-current="${c === (cat || '')}" href="#/loja${c ? '/' + encodeURIComponent(c) : ''}">${c || 'Tudo'}</a>`).join('')}
      <input type="search" id="search" placeholder="Buscar peça ou cor" aria-label="Buscar peça ou cor" value="${esc(q)}">
      <select id="sort" aria-label="Ordenar"><option value="new">Novidades</option><option value="az">Nome, de A a Z</option>${showPrice ? '<option value="low">Menor preço</option>' : ''}</select>
    </div><div id="results"></div></section>`;
}
function results(cat) {
  const t = q.toLowerCase();
  let l = PRODUCTS.filter(p => (!cat || p.cats.includes(cat)) && (p.name + ' ' + p.color).toLowerCase().includes(t));
  if (sort === 'az') l.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'low' && showPrice) l.sort((a, b) => a.price - b.price);
  $('#results').innerHTML = l.length ? `<div class="grid">${l.map(card).join('')}</div>`
    : `<div class="empty"><p>Nenhuma peça encontrada. Tente outra palavra ou pergunte à equipe.</p><a class="btn" href="${wa('Olá! Procuro: ' + q)}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div>`;
}

function product(p) {
  if (!p) return `<section class="page empty"><h1>Peça não encontrada</h1><a class="btn" href="#/loja">Ver a loja</a></section>`;
  const rel = PRODUCTS.filter(x => x.id !== p.id && x.cats.some(c => p.cats.includes(c))).slice(0, 4);
  return `<section class="pdp">
    <div class="gallery">
      <div class="thumbs">${p.imgs.map((s, i) => `<button data-img="${s}" aria-current="${!i}" aria-label="Foto ${i + 1}"><img src="${s}" alt=""></button>`).join('')}</div>
      <img class="main-img" id="main" src="${p.imgs[0]}" alt="${p.name}">
    </div>
    <div class="info">
      <h1>${p.name}</h1>
      <p>${price(p.price)}</p>
      <p>Cor: ${p.color}</p>
      <div>Tamanho<div class="sizes">${['P','M','G'].map(s => `<button data-size="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
        <p class="small">Grade ilustrativa. A loja confirma a disponibilidade.</p></div>
      <button class="btn full" data-add="${p.id}">Colocar na sacola</button>
      <a class="btn ghost full" target="_blank" rel="noopener" href="${wa('Olá! Tenho interesse na peça "' + p.name + '" que vi no site.')}">Perguntar no WhatsApp</a>
      <button class="link" data-fav="${p.id}">${favs.includes(p.id) ? '♥ Nos favoritos' : '♡ Favoritar'}</button>
      <p class="desc">${p.desc}</p>
    </div></section>
    <section class="block"><div class="head"><h2>Combina com você</h2></div><div class="grid">${rel.map(card).join('')}</div></section>`;
}

function favorites() {
  const l = PRODUCTS.filter(p => favs.includes(p.id));
  return `<section class="page"><h1>Favoritos</h1><br>${l.length ? `<div class="grid">${l.map(card).join('')}</div>`
    : `<div class="empty"><p>Toque no coração de uma peça para guardar aqui.</p><a class="btn" href="#/loja">Ver a loja</a></div>`}</section>`;
}

function checkout() {
  if (!bag.length) return `<section class="page empty"><h1>Sua sacola está vazia</h1><a class="btn" href="#/loja">Escolher peças</a></section>`;
  const radio = (n, v, on) => `<label class="r"><input type="radio" name="${n}" value="${v}" ${on ? 'checked' : ''}>${v}</label>`;
  return `<section class="checkout"><form id="order">
    <h1>Finalizar pedido</h1>
    <fieldset><legend>Seus dados</legend>
      <label class="f">Nome<input name="nome" required autocomplete="name"></label>
      <label class="f">WhatsApp<input name="fone" required inputmode="tel" autocomplete="tel"></label></fieldset>
    <fieldset><legend>Entrega</legend>
      ${radio('entrega', 'Retirar na loja em Inhumas', true)}${radio('entrega', 'Receber em casa')}
      <label class="f">Endereço, se for receber<textarea name="end" rows="2"></textarea></label></fieldset>
    <fieldset><legend>Pagamento, combinado com a loja</legend>
      ${radio('pag', 'Pix', true)}${radio('pag', 'Cartão')}${radio('pag', 'Na retirada')}</fieldset>
    <button class="btn">Enviar pedido pelo WhatsApp</button>
  </form>
  <aside class="summary"><h3>Resumo</h3>${bag.map(i => `<div class="item"><img src="${byId(i.id).imgs[0]}" alt=""><div>${byId(i.id).name}<br>Tamanho ${i.size}, quantidade ${i.q}<br><span class="price">${price(byId(i.id).price)}</span></div></div>`).join('')}
    <div class="total"><span>Total</span><span>${total()}</span></div></aside></section>`;
}

function how() {
  return `<section class="page"><h1>Como comprar</h1>${steps()}
    <p style="margin-top:40px"><a class="btn" data-wa="Olá! Quero saber como comprar.">Falar com a loja</a></p></section>`;
}

function admin() {
  const orders = [['#1042','Cliente exemplo A','Vestido curto bordado','Aguardando confirmação'],['#1041','Cliente exemplo B','Calça barrel e blusa marrom','Separando'],['#1040','Cliente exemplo C','Conjunto em renda','Entregue']];
  return `<section class="page"><h1>Painel da loja</h1><p class="small">Demonstração. Pedidos e estoque abaixo são fictícios; no site final esta área exige login.</p>
    <div class="stats"><div><b>${PRODUCTS.length}</b>peças publicadas</div><div><b>3</b>pedidos de exemplo</div><div><b>7.560</b>seguidores no Instagram</div></div>
    <h2>Pedidos</h2><br><div class="table"><table><tr><th>Pedido</th><th>Cliente</th><th>Peça</th><th>Situação</th></tr>${orders.map(o => `<tr>${o.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>
    <h2>Produtos</h2><br><div class="table"><table><tr><th></th><th>Peça</th><th>Categorias</th><th>Preço de exemplo</th><th>Fotos</th></tr>${PRODUCTS.map(p => `<tr><td><img src="${p.imgs[0]}" alt=""></td><td>${p.name}</td><td>${p.cats.join(', ')}</td><td>${money(p.price)}</td><td>${p.imgs.length}</td></tr>`).join('')}</table></div></section>`;
}

function counts() {
  const n = bag.reduce((s, i) => s + i.q, 0);
  document.querySelectorAll('.nbag').forEach(e => e.textContent = n ? `(${n})` : '');
  document.querySelectorAll('.nfav').forEach(e => e.textContent = favs.length ? `(${favs.length})` : '');
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
}

function drawer(open) {
  const d = $('#drawer'); d.hidden = !open; $('#scrim').hidden = !open;
  if (!open) return;
  d.innerHTML = `<header><h2>Sacola</h2><button class="link" data-close>Fechar</button></header>
    ${bag.length ? bag.map((i, k) => `<div class="item"><img src="${byId(i.id).imgs[0]}" alt=""><div>${byId(i.id).name}<br>Tamanho ${i.size}, quantidade ${i.q}<br><span class="price">${price(byId(i.id).price)}</span><br><button data-rm="${k}">Remover</button></div></div>`).join('')
      + `<div class="total"><span>Total</span><span>${total()}</span></div><a class="btn" href="#/checkout" data-close>Finalizar pedido</a>`
      : `<p>Sua sacola está vazia.</p><a class="btn" href="#/loja" data-close>Ver a loja</a>`}`;
  d.querySelector('button').focus();
}

function menu() {
  const d = $('#drawer'); d.hidden = false; $('#scrim').hidden = false;
  d.innerHTML = `<header><h2>Menu</h2><button class="link" data-close>Fechar</button></header>
    <nav class="mnav"><a href="#/loja" data-close>Todas as peças</a>${CATS.map(c => `<a href="#/loja/${encodeURIComponent(c)}" data-close>${c}</a>`).join('')}<a href="#/como-comprar" data-close>Como comprar</a></nav>
    <a class="btn" data-wa="Olá! Vim pelo site." href="#" data-close>Falar no WhatsApp</a>`;
  counts();
  d.querySelector('button').focus();
}

function render(scroll = true) {
  const [, route = '', arg] = location.hash.split('/');
  const a = arg && decodeURIComponent(arg);
  const views = { '': home, loja: () => shop(a), p: () => product(byId(a)), favoritos: favorites, checkout, 'como-comprar': how, painel: admin };
  $('#app').innerHTML = (views[route] || home)();
  if (route === 'loja') { results(a); $('#sort').value = sort;
    $('#search').oninput = e => { q = e.target.value; results(a); };
    $('#sort').onchange = e => { sort = e.target.value; results(a); }; }
  counts();
  if (scroll) scrollTo({ top: 0, behavior: 'instant' });
}

addEventListener('click', e => {
  const t = e.target.closest('[data-fav],[data-img],[data-size],[data-add],[data-rm],[data-close],[data-bag],[data-menu],#scrim');
  if (!t) return;
  const d = t.dataset;
  if (d.fav) {
    favs = favs.includes(d.fav) ? favs.filter(x => x !== d.fav) : [...favs, d.fav]; save('eq-favs', favs);
    const y = scrollY; render(false); scrollTo({ top: y, behavior: 'instant' });
    toast(favs.includes(d.fav) ? 'Guardado nos favoritos' : 'Removido dos favoritos');
  } else if (d.img) {
    $('#main').src = d.img;
    document.querySelectorAll('[data-img]').forEach(b => b.setAttribute('aria-current', b === t));
  } else if (d.size) {
    document.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', b === t));
  } else if (d.add) {
    const s = $('[data-size][aria-pressed="true"]');
    if (!s) return toast('Escolha um tamanho');
    const f = bag.find(i => i.id === d.add && i.size === s.dataset.size);
    f ? f.q++ : bag.push({ id: d.add, size: s.dataset.size, q: 1 });
    save('eq-bag', bag); counts(); drawer(true);
  } else if (d.rm !== undefined) {
    bag.splice(+d.rm, 1); save('eq-bag', bag); counts(); drawer(true);
    if (location.hash === '#/checkout') render(false);
  } else if (d.bag !== undefined) drawer(true);
  else if (d.menu !== undefined) menu();
  else drawer(false);
});
addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); });
addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `Olá! Quero fazer este pedido:\n${bag.map(i => `• ${i.q}x ${byId(i.id).name} (${i.size})`).join('\n')}\n\nNome: ${f.get('nome')}\nWhatsApp: ${f.get('fone')}\nEntrega: ${f.get('entrega')}${f.get('end') ? '\nEndereço: ' + f.get('end') : ''}\nPagamento: ${f.get('pag')}`;
  window.open(wa(msg), '_blank', 'noopener');
  toast('Pedido aberto no WhatsApp');
});
$('#priceToggle').checked = showPrice;
$('#priceToggle').onchange = e => { showPrice = e.target.checked; save('eq-price', showPrice); render(false); };
addEventListener('hashchange', () => { drawer(false); render(); });
render();

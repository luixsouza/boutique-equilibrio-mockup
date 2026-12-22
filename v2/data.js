// Catálogo montado a partir das publicações públicas de @boutiqueequilibrio1 (dez/2026).
// Preços e tamanhos são EXEMPLOS: nenhuma legenda informa valores ou grade.
const WHATS = '5562985771712';

const img = (code, n = 0) => `../assets/web/hd-${code}-${n}.jpg`;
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


const $ = id => document.getElementById(id);

// Abas do produto
const abas = [...document.querySelectorAll('[role=tab]')];
function abrir(aba) {
  abas.forEach(a => {
    const ativa = a === aba;
    a.setAttribute('aria-selected', ativa);
    a.tabIndex = ativa ? 0 : -1;
    $(a.getAttribute('aria-controls')).hidden = !ativa;
  });
  document.dispatchEvent(new CustomEvent('aba', { detail: aba }));
}
abas.forEach((a, i) => {
  a.onclick = () => abrir(a);
  a.onkeydown = e => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    const proxima = abas[(i + passo + abas.length) % abas.length];
    abrir(proxima);
    proxima.focus();
  };
});

// Menu do celular fecha ao escolher
const menu = document.querySelector('.menu');
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));

// Demonstração da passagem de turno
const opcoes = [...$('op').children];
opcoes.forEach(b => { b.onclick = () => opcoes.forEach(o => o.setAttribute('aria-pressed', o === b)); });
$('passar').onclick = () => {
  const atencao = opcoes[1].getAttribute('aria-pressed') === 'true';
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const nota = document.createElement('div');
  nota.className = 'car';
  nota.innerHTML = `<em>Marta, hoje às ${hora}</em><b class="${atencao ? 'at' : ''}">${atencao ? 'Precisa de atenção' : 'Tudo tranquilo'}</b><span></span><small>Lembretes: 4 de 5 feitos.</small><button type="button" class="b">Recebi</button>`;
  nota.querySelector('span').textContent = $('texto').value.trim();
  nota.querySelector('button').onclick = e => {
    const ok = document.createElement('strong');
    ok.textContent = 'Recebido por Paulo';
    e.target.replaceWith(ok);
  };
  $('lista').prepend(nota);
  while ($('lista').children.length > 2) $('lista').lastChild.remove();
  document.dispatchEvent(new CustomEvent('passou', { detail: nota }));
};

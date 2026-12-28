/* Animações do site. Quem pede menos movimento no aparelho vê tudo parado e completo. */
(() => {
  const raiz = document.documentElement;
  const um = s => document.querySelector(s);
  const todos = (s, de = document) => gsap.utils.toArray(s, de);

  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) {
    raiz.classList.remove('espera');
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = gsap.matchMedia();

  /** Um cartão sai de um lugar e pousa em outro, em arco. */
  function voar(casa, origem, destino, html) {
    const c = casa.getBoundingClientRect(), o = origem.getBoundingClientRect(), d = destino.getBoundingClientRect();
    const carta = document.createElement('div');
    carta.className = 'voa';
    carta.setAttribute('aria-hidden', 'true');
    carta.innerHTML = html;
    casa.append(carta);
    const x0 = o.left - c.left + o.width / 2 - 120, y0 = o.top - c.top - 20;
    const x1 = d.left - c.left + d.width / 2 - 120, y1 = d.top - c.top;
    const topo = Math.max(10, Math.min(y0, y1) - 90);
    return gsap.timeline({ onComplete: () => carta.remove() })
      .set(carta, { x: x0, y: y0, scale: .3, opacity: 0, rotation: -14 })
      .to(carta, { scale: 1.06, opacity: 1, duration: .3, ease: 'back.out(2)' })
      .to(carta, { x: x1, duration: .95, ease: 'power2.inOut' }, .16)
      .to(carta, { y: topo, rotation: 7, duration: .5, ease: 'power2.out' }, .16)
      .to(carta, { y: y1, rotation: 0, scale: 1, duration: .45, ease: 'power2.in' }, .66)
      .to(carta, { opacity: 0, duration: .16 }, 1.1);
  }

  /** Divide o título em linhas e divide de novo se a largura da tela mudar. */
  const linhas = (alvo, animar) => SplitText.create(alvo, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: t => animar(t.lines) });

  function iniciar() {
    const palavras = new SplitText('.frase p', { type: 'words' });
    mm.add({
      anima: '(prefers-reduced-motion: no-preference)',
      largo: '(min-width: 801px)',
      alto: '(min-height: 560px)',
      mouse: '(hover: hover) and (pointer: fine)'
    }, ctx => {
      const { anima, largo, alto, mouse } = ctx.conditions;
      raiz.classList.remove('espera');
      if (!anima) return;
      const limpar = [];
      const ouvir = (alvo, evento, fn) => { alvo.addEventListener(evento, fn); limpar.push(() => alvo.removeEventListener(evento, fn)); };

      gsap.to('.lido', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

      /* Abertura */
      const cena = um('.cena');
      linhas('.abre h1', l => gsap.from(l, { yPercent: 115, rotation: 3, duration: 1.3, stagger: .13, ease: 'expo.out' }));
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.abre .sub', { y: 28, opacity: 0, duration: .9 }, .45)
        .from('.acoes', { y: 24, opacity: 0, duration: .8 }, .6)
        .from('.palco > svg', { scale: .2, opacity: 0, transformOrigin: '50% 100%', duration: 1.6 }, .25)
        .from('.cena .tel', { y: 520, duration: 1.5, stagger: { each: .12, from: 'end' } }, .4);
      gsap.set(cena, { transformPerspective: 1500 });
      gsap.fromTo(cena, { rotationX: largo ? 24 : 14 }, { rotationX: 0, ease: 'none', scrollTrigger: { trigger: '.abre', start: 0, end: () => innerHeight * .5, scrub: .5 } });
      gsap.to('.palco > svg path', { scale: 1.16, transformOrigin: '50% 60%', ease: 'none', scrollTrigger: { trigger: '.palco', start: 'top bottom', end: 'bottom top', scrub: .6 } });
      if (mouse && largo) {
        const giro = gsap.quickTo(cena, 'rotationY', { duration: .9, ease: 'power3' });
        const lado = gsap.quickTo('.palco > svg', 'x', { duration: 1.2, ease: 'power3' });
        ouvir(um('.abre'), 'pointermove', e => { const f = e.clientX / innerWidth - .5; giro(f * 9); lado(f * -46); });
        ouvir(um('.abre'), 'pointerleave', () => { giro(0); lado(0); });
      }

      if (largo) {
        /* O recado sai de um celular e chega no outro. */
        const nota = um('#h-nota'), ok = um('#h-ok'), recebi = um('#h-recebi');
        gsap.set(nota, { height: 0, paddingBlock: 0, marginTop: 0, borderWidth: 0, opacity: 0, overflow: 'hidden' });
        const historia = gsap.timeline({ paused: true, delay: .2 })
          .to('#h-passar', { scale: .92, backgroundColor: '#005f57', duration: .14, yoyo: true, repeat: 1 })
          .add(() => { voar(um('.palco'), um('#h-passar'), um('.tel.d h4'), '<b class="at">Precisa de atenção</b>Almoçou pouco e reclamou de dor no joelho.'); })
          .to(nota, { height: 'auto', paddingBlock: 13, marginTop: 9, borderWidth: 1, opacity: 1, duration: .45, ease: 'power2.out' }, '+=1.0')
          .fromTo('.tel.d', { rotation: 0 }, { rotation: 1.6, duration: .08, yoyo: true, repeat: 3 }, '<')
          .to(recebi, { scale: .92, duration: .14, yoyo: true, repeat: 1 }, '+=1.1')
          .add(() => { recebi.hidden = true; ok.hidden = false; })
          .fromTo(ok, { scale: .6, opacity: 0, transformOrigin: '0 50%' }, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2.6)' });
        ScrollTrigger.create({ trigger: '.palco', start: 'top 48%', once: true, onEnter: () => historia.play() });
        limpar.push(() => { recebi.hidden = false; ok.hidden = true; });
      } else {
        gsap.fromTo('.aviso-topo', { y: -130, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .8, ease: 'back.out(1.6)', delay: .3, scrollTrigger: { trigger: '.palco', start: 'top 60%' } });
      }

      /* Três papéis viram um lugar só */
      const frase = um('.frase');
      if (alto) {
        frase.classList.add('preso');
        limpar.push(() => frase.classList.remove('preso'));
        const abre = largo ? 350 : 74, papeis = todos('.pap');
        gsap.timeline({ scrollTrigger: { trigger: frase, start: 'top top', end: '+=190%', pin: true, scrub: .6, invalidateOnRefresh: true } })
          .fromTo(palavras.words, { opacity: .14 }, { opacity: 1, stagger: .06, duration: .3, ease: 'none' }, 0)
          .fromTo(papeis, { x: i => (i - 1) * abre * 2.4, y: () => innerHeight * .8, rotation: i => [-38, 14, 40][i] },
            { x: i => (i - 1) * abre, y: i => largo ? [10, -14, 16][i] : [-34, 6, 44][i], rotation: i => [-7, 2, 8][i], duration: 1, stagger: .22, ease: 'power3.out' }, 0)
          .to(papeis, { x: 0, y: 0, rotation: i => [-3, 0, 3][i], duration: .7, ease: 'power2.inOut' }, 1.95)
          .to(papeis, { scale: 0, rotation: 200, duration: .5, stagger: .05, ease: 'power2.in' }, 2.65)
          .fromTo('.junto img', { scale: 0, rotation: -60 }, { scale: 1, rotation: 0, duration: .6, ease: 'back.out(1.9)' }, 3.05)
          .fromTo('.junto b', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, 3.3)
          .to({}, { duration: .45 });
      }

      /* Títulos das seções */
      todos('.sec h2').filter(h => !h.closest('.cta')).forEach(h => {
        linhas(h, l => gsap.from(l, { yPercent: 110, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%', once: true } }));
      });

      /* Produto: a marca desliza entre as abas e a tela se monta */
      const abas = um('.abas'), pilula = document.createElement('i');
      pilula.className = 'pilula';
      abas.prepend(pilula);
      abas.classList.add('com');
      const mover = (aba, ja) => gsap.to(pilula, { x: aba.offsetLeft, width: aba.offsetWidth, duration: ja ? 0 : .6, ease: 'expo.out' });
      const ativa = () => um('[role=tab][aria-selected=true]');
      const montar = painel => {
        const linha = gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(todos('.tel', painel), { y: 240, rotation: i => 9 - i * 5 }, { y: 0, rotation: 0, duration: 1.1, stagger: .12 }, 0)
        .fromTo(todos('.t > h3, .t > p, .t li', painel), { x: -44, opacity: 0 }, { x: 0, opacity: 1, duration: .8, stagger: .06 }, .05)
        .fromTo(todos('.vis > :not(.hora)', painel), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .05, clearProps: 'transform,opacity' }, .3);
        const barras = todos('.barra i', painel); // nem toda aba tem barra de progresso
        if (barras.length) linha.fromTo(barras, { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 1.1, ease: 'expo.out' }, .5);
      };
      mover(ativa(), true);
      ouvir(window, 'resize', () => mover(ativa(), true));
      ouvir(document, 'aba', e => {
        mover(e.detail);
        abas.scrollTo({ left: e.detail.offsetLeft - 20, behavior: 'smooth' });
        montar(document.getElementById(e.detail.getAttribute('aria-controls')));
        if (!largo) ScrollTrigger.refresh();
      });
      ScrollTrigger.create({ trigger: '#p-passagem', start: 'top 72%', once: true, onEnter: () => { const p = um('.painel:not([hidden])'); if (p) montar(p); } });
      gsap.from('.painel', { scale: .93, borderRadius: 70, ease: 'none', scrollTrigger: { trigger: '.painel', start: 'top bottom', end: 'top 35%', scrub: .5 } });
      ouvir(document, 'passou', e => {
        const nota = e.detail;
        gsap.from(nota, { height: 0, paddingBlock: 0, opacity: 0, overflow: 'hidden', duration: .45, delay: 1.05, ease: 'power2.out', clearProps: 'all' });
        const texto = document.createElement('span');
        texto.textContent = nota.querySelector('span').textContent;
        voar(um('#p-passagem'), um('#passar'), um('#lista'), nota.querySelector('b').outerHTML + texto.outerHTML);
        gsap.fromTo(um('#lista').closest('.tel'), { rotation: 0 }, { rotation: 1.5, duration: .08, yoyo: true, repeat: 3, delay: 1.15 });
        if (!largo) { ScrollTrigger.refresh(); um('#lista').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      });

      /* Soluções */
      todos('.duas article').forEach((a, i) => gsap.from(a, { y: 110, rotation: i ? 3 : -3, opacity: 0, duration: 1.2, delay: largo ? i * .12 : 0, ease: 'expo.out', scrollTrigger: { trigger: a, start: 'top 88%', once: true } }));
      gsap.from('.sem u', { scaleX: 0, transformOrigin: '0 50%', duration: .8, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.sem', start: 'top 82%', once: true } });
      gsap.fromTo('.fa img', { yPercent: 16 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.fa', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });

      /* Etapas: a linha se desenha com a rolagem */
      const passos = todos('.passos li');
      const linha = gsap.timeline({ scrollTrigger: { trigger: '.passos', start: 'top 82%', end: largo ? 'top 38%' : 'bottom 62%', scrub: .5 } });
      passos.forEach(li => linha.fromTo(li, { '--p': 0 }, { '--p': 1, duration: 1, ease: 'none' }).fromTo(li.children, { opacity: .15, y: 22 }, { opacity: 1, y: 0, duration: .6 }, '<'));

      /* Segurança: os ícones se desenham */
      const tracos = todos('.seg dl svg > *');
      tracos.forEach(t => t.setAttribute('pathLength', 1));
      gsap.timeline({ scrollTrigger: { trigger: '.seg dl', start: 'top 80%', once: true } })
        .fromTo(tracos, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, stagger: .1, ease: 'power2.inOut' })
        .from('.seg dl > div', { y: 40, opacity: 0, duration: .9, stagger: .11, ease: 'expo.out' }, 0);

      /* Planos */
      gsap.from('.planos article', { y: 130, opacity: 0, duration: 1.2, stagger: .13, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.planos', start: 'top 82%', once: true } });
      const valor = { v: 0 }, preco = um('#preco');
      gsap.to(valor, { v: 19.9, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: preco, start: 'top 85%', once: true }, onUpdate: () => { preco.textContent = 'R$ ' + valor.v.toFixed(2).replace('.', ','); } });
      limpar.push(() => { preco.textContent = 'R$ 19,90'; });
      gsap.from('.faq details', { y: 34, opacity: 0, duration: .8, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.faq details', start: 'top 86%', once: true } });
      let espera;
      todos('.faq details').forEach(d => ouvir(d, 'toggle', () => { clearTimeout(espera); espera = setTimeout(() => ScrollTrigger.refresh(), 520); }));

      /* Final: o coração da marca toma a tela */
      if (alto) {
        const cta = um('.cta');
        cta.classList.add('preso');
        limpar.push(() => cta.classList.remove('preso'));
        gsap.timeline({ scrollTrigger: { trigger: cta, start: 'top top', end: '+=110%', pin: true, scrub: .5, invalidateOnRefresh: true } })
          .fromTo('.cora', { scale: .45 }, { scale: .62, duration: .14, yoyo: true, repeat: 1, ease: 'sine.inOut' })
          .to('.cora', { scale: () => Math.max(innerWidth * 2.1, innerHeight * 2.7) / 300, duration: 1, ease: 'power2.in' })
          .fromTo('.cta .w > *', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .1, ease: 'power2.out' }, '-=.22')
          .to({}, { duration: .3 });
      }

      return () => {
        limpar.forEach(f => f());
        pilula.remove();
        abas.classList.remove('com');
      };
    });
    ScrollTrigger.refresh();
  }

  const fontes = document.fonts
    ? Promise.all(['700 20px Figtree', '400 16px Atkinson', '700 16px Atkinson'].map(f => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready)
    : Promise.resolve();
  fontes.then(() => {
    try { iniciar(); } catch (erro) {
      // Se uma animação quebrar, o site volta ao estado parado e completo.
      console.error(erro);
      mm.revert();
      raiz.classList.remove('espera');
    }
  });
})();

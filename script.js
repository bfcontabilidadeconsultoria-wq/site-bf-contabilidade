/* Sem JavaScript, todo o conteúdo aparece aberto. Este arquivo só acrescenta as interações. */
(() => {
  const raiz = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const compacto = matchMedia('(max-width:899px)');

  /* ---- Menu móvel ---- */
  const botao = $('.abrir');
  const menu = $('#menu');
  const fora = [$('main'), $('.pular'), $('.rodape')];
  const aberto = () => botao.getAttribute('aria-expanded') === 'true';
  function alternar(abrir, devolverFoco) {
    menu.classList.toggle('aberto', abrir);
    raiz.classList.toggle('travado', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.firstElementChild.textContent = abrir ? 'Fechar' : 'Menu';
    fora.forEach((el) => { el.inert = abrir; });
    if (devolverFoco) botao.focus();
  }
  botao.addEventListener('click', () => alternar(!aberto()));
  $('.topo').addEventListener('click', (e) => { if (aberto() && e.target.closest('a')) alternar(false); });
  document.addEventListener('keydown', (e) => {
    if (!aberto()) return;
    if (e.key === 'Escape') alternar(false, true);
    if (e.key === 'Tab') {
      const itens = $$('.topo a, .topo button');
      const ponta = e.shiftKey ? itens[0] : itens[itens.length - 1];
      if (document.activeElement === ponta) {
        e.preventDefault();
        (e.shiftKey ? itens[itens.length - 1] : itens[0]).focus();
      }
    }
  });
  compacto.addEventListener('change', () => alternar(false));

  /* ---- Cabeçalho transparente sobre a foto de abertura ---- */
  const cabecalho = () => $('.topo').classList.toggle('no-inicio', scrollY < 24);
  addEventListener('scroll', cabecalho, { passive: true });
  cabecalho();

  /* ---- Duas gerações: entra em cena uma vez; a luz da borda só gira enquanto o painel está visível ---- */
  const geracoes = $('.geracoes');
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    geracoes.classList.add('espera');
    new IntersectionObserver(([e]) => {
      geracoes.classList.toggle('a-vista', e.isIntersecting);
      if (e.isIntersecting && e.intersectionRatio >= 0.25 && geracoes.classList.contains('espera')) {
        geracoes.classList.remove('espera');
        setTimeout(() => geracoes.classList.add('pronta'), 1600);
      }
    }, { threshold: [0, 0.25] }).observe(geracoes);

    /* ---- Entrada suave ao rolar (sóbria, sem exageros) ---- */
    const alvos = $$('.cabeca, .historia, .situacoes, .palco, .regime-texto, .marcos li, .fala, .contato-texto, .formulario')
      .filter((el) => !(compacto.matches && el.matches('.situacoes, .marcos li')));   /* no celular eles já entram pelo lado */
    const revelarObs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('visivel');
        revelarObs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
    alvos.forEach((el, idx) => {
      el.classList.add('revelar');
      if (el.matches('.marcos li')) el.style.transitionDelay = `${(idx % 3) * 80}ms`;
      revelarObs.observe(el);
    });
  }

  /* ---- Folha de detalhe dos serviços (celular) ---- */
  const folha = $('.folha');
  function abrirFolha(item) {
    $('h2', folha).textContent = $('button span', item).textContent;
    $('.folha-corpo', folha).replaceChildren(...$('.painel>div', item).cloneNode(true).childNodes);
    folha.showModal();
    $('.folha-corpo', folha).scrollTop = 0;
    raiz.classList.add('travado');
  }
  folha.addEventListener('close', () => raiz.classList.remove('travado'));
  folha.addEventListener('click', (e) => { if (e.target === folha || e.target.closest('.fechar, a')) folha.close(); });
  compacto.addEventListener('change', () => { if (folha.open) folha.close(); });

  /* ---- Expansões ---- */
  function abrirItem(item, sim) {
    item.classList.toggle('aberto', sim);
    $('button', item).setAttribute('aria-expanded', String(sim));
  }
  $$('[data-grupo]').forEach((grupo) => {
    const itens = $$('.item', grupo);
    const uma = grupo.dataset.grupo === 'uma';
    itens.forEach((item) => {
      const b = $('button', item);
      abrirItem(item, b.getAttribute('aria-expanded') === 'true');
      b.addEventListener('click', () => {
        if (compacto.matches && grupo.matches('.servicos')) { abrirFolha(item); return; }
        if (compacto.matches && uma) { item.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); return; }
        const estava = item.classList.contains('aberto');
        if (uma) {
          itens.forEach((i) => abrirItem(i, i === item));   /* sempre há uma resposta visível */
        } else abrirItem(item, !estava);
      });
    });
  });

  /* No celular as situações são cartões abertos e os serviços abrem a folha: os botões mudam de papel. */
  function papeis() {
    $$('.situacoes .item, .servicos .item').forEach((item, i) => {
      const b = $('button', item);
      if (compacto.matches) {
        item.classList.remove('aberto');
        b.removeAttribute('aria-expanded');
        if (item.closest('.servicos')) b.setAttribute('aria-haspopup', 'dialog');
      } else if (!b.hasAttribute('aria-expanded')) { b.removeAttribute('aria-haspopup'); abrirItem(item, i === 0); }
    });
  }
  if (compacto.matches) papeis();
  compacto.addEventListener('change', papeis);

  /* Os cartões entram pela direita quando o bloco aparece na tela. */
  if (compacto.matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const chegada = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove('vem'); chegada.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    $$('.deslize:not(.geracoes)').forEach((t) => { t.classList.add('vem'); chegada.observe(t); });
  }

  /* ---- Carrosséis do celular: barra que mostra o quanto falta ---- */
  $$('.deslize').forEach((trilho) => {
    const barra = document.createElement('div');
    barra.className = 'progresso';
    barra.setAttribute('aria-hidden', 'true');
    barra.append(document.createElement('span'));
    trilho.after(barra);   /* os cartões são roláveis com o dedo, o mouse ou as setas */
    const medir = () => {
      const { scrollLeft, scrollWidth, clientWidth } = trilho;
      const parte = clientWidth / scrollWidth;
      const onde = scrollWidth > clientWidth ? scrollLeft / (scrollWidth - clientWidth) : 0;
      barra.style.setProperty('--parte', `${parte * 100}%`);
      barra.style.setProperty('--onde', `${onde * (1 / parte - 1) * 100}%`);
      barra.hidden = parte > 0.99;
    };
    trilho.addEventListener('scroll', medir, { passive: true });
    new ResizeObserver(medir).observe(trilho);
  });

  /* ---- Calculadora ---- */
  const calc = $('.calc');
  const linha = $('.linha');
  const digitos = $('.digitos');
  const lido = $('.lido');
  const convite = linha.textContent;
  const teclas = $$('.teclas button');
  let atual = '0';        /* o que está sendo digitado */
  let guardado = null;    /* primeiro número da conta */
  let operacao = null;
  let novo = true;        /* o próximo dígito começa outro número */
  let entrou = false;     /* há um número novo esperando a operação */
  const contas = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b };
  const sinais = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  /* A tela tem 12 casas, como numa calculadora de mesa. */
  function texto(n) {
    if (!Number.isFinite(n)) return 'erro';
    for (let p = 12; p > 5; p -= 1) {
      const t = String(Number(n.toPrecision(p)));
      if (!t.includes('e') && t.replace(/[^\d-]/g, '').length <= 12) return t;
    }
    return n.toExponential(5);
  }
  function formatar(t) {
    if (t === 'erro') return 'Erro';
    if (t.includes('e')) return t.replace('e+', 'E').replace('e', 'E').replace('.', ',');
    const [i, d] = t.split('.');
    return i.replace(/\B(?=(\d{3})+$)/g, '.') + (d === undefined ? '' : `,${d}`);
  }
  /* Dígitos de sete segmentos, desenhados em SVG; os apagados ficam quase invisíveis. */
  const partes = {
    a: '3,1 15,1 12.2,4.2 5.8,4.2', b: '16,2 16,14.2 14.4,15.4 12.8,13.8 12.8,5', c: '16,28 16,15.8 14.4,14.6 12.8,16.2 12.8,25',
    d: '3,29 15,29 12.2,25.8 5.8,25.8', e: '2,28 2,15.8 3.6,14.6 5.2,16.2 5.2,25', f: '2,2 2,14.2 3.6,15.4 5.2,13.8 5.2,5',
    g: '4.4,15 5.9,13.4 12.1,13.4 13.6,15 12.1,16.6 5.9,16.6',
  };
  const formas = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', E: 'adefg', r: 'eg', o: 'cdeg' };
  digitos.innerHTML = Array(12).fill(`<svg viewBox="0 0 22 34"><g transform="translate(3.4) skewX(-6)">${
    Object.entries(partes).map(([n, p]) => `<polygon data-s="${n}" points="${p}"/>`).join('')
  }<circle data-s="ponto" cx="19.6" cy="27.6" r="1.7"/><path data-s="virgula" d="M18 26h3.4v3.4l-2 3.6h-1.7l1.2-3.6H18z"/></g></svg>`).join('');
  const casas = $$('svg', digitos);
  function acender(t) {
    const itens = [];
    [...t].forEach((c) => {
      if (c === '.' || c === ',') itens[itens.length - 1].sep = c === '.' ? 'ponto' : 'virgula';
      else itens.push({ c });
    });
    casas.forEach((svg, i) => {
      const item = itens[i - (casas.length - itens.length)];
      $$('[data-s]', svg).forEach((p) => {
        const n = p.dataset.s;
        p.classList.toggle('acesa', Boolean(item) && (n.length > 1 ? item.sep === n : (formas[item.c] || '').includes(n)));
      });
    });
  }
  function mostrar() {
    const t = formatar(atual);
    acender(t);
    lido.textContent = t.replace('-', '−');
  }
  acender('0');
  function resolver() {
    if (operacao && guardado !== null) atual = texto(contas[operacao](guardado, Number(atual)));
  }
  function apertar(k) {
    if (atual === 'erro' && k !== 'limpa') { atual = '0'; guardado = operacao = null; novo = true; entrou = false; }
    if (/^\d+$/.test(k)) {
      if (novo) { atual = '0'; novo = false; }
      entrou = true;
      if (atual.replace(/\D/g, '').length + k.length <= 12) atual = atual === '0' ? String(Number(k)) : atual + k;
    } else if (k === ',') {
      if (novo) { atual = '0'; novo = false; }
      entrou = true;
      if (!atual.includes('.') && atual.length < 12) atual += '.';
    } else if (k === 'limpa') { atual = '0'; guardado = operacao = null; novo = true; entrou = false; linha.textContent = convite;
    } else if (k === 'apaga') { if (!novo) atual = /^-?\d$/.test(atual) ? '0' : atual.slice(0, -1);
    } else if (k === '%') {
      /* 200 + 10% = 220, como nas calculadoras de mesa */
      const base = guardado !== null && '+-'.includes(operacao) ? guardado : 1;
      atual = texto(base * Number(atual) / 100); novo = true; entrou = true;
    } else if (k === '=') {
      if (operacao) linha.textContent = `${formatar(String(guardado))} ${sinais[operacao]} ${formatar(atual)} =`.replaceAll('-', '−');
      resolver(); guardado = operacao = null; novo = true; entrou = false;
    } else {
      if (entrou) resolver();
      if (atual !== 'erro') { guardado = Number(atual); operacao = k; linha.textContent = `${formatar(atual)} ${sinais[k]}`.replaceAll('-', '−'); }
      novo = true; entrou = false;
    }
    mostrar();
  }
  $('.teclas').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) apertar(b.dataset.k);
  });
  /* No teclado, a calculadora é uma parada só do Tab: setas andam entre as teclas e os números digitam. */
  const focar = (i) => teclas.forEach((b, n) => { b.tabIndex = n === i ? 0 : -1; });
  focar(4);
  teclas.forEach((b, i) => b.addEventListener('focus', () => focar(i)));
  const atalhos = { '.': ',', Backspace: 'apaga', Delete: 'limpa', x: '*' };
  calc.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const i = teclas.indexOf(document.activeElement);
    const passo = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key];
    if (passo) { e.preventDefault(); if (teclas[i + passo]) teclas[i + passo].focus(); return; }
    const b = teclas.find((t) => t.dataset.k === (atalhos[e.key] || e.key));
    if (!b) return;
    e.preventDefault();
    apertar(b.dataset.k);
    b.classList.add('apertada');
    setTimeout(() => b.classList.remove('apertada'), 110);
  });

  /* A luz e a inclinação acompanham o mouse, como um objeto na mão. */
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    const palco = $('.palco');
    palco.addEventListener('pointermove', (e) => {
      const r = palco.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      calc.style.setProperty('--gy', `${(x - 0.5) * 16}deg`);
      calc.style.setProperty('--gx', `${(0.5 - y) * 11}deg`);
      calc.style.setProperty('--lx', `${x * 100}%`);
      calc.style.setProperty('--ly', `${y * 100}%`);
    });
    palco.addEventListener('pointerleave', () => ['--gx', '--gy', '--lx', '--ly'].forEach((v) => calc.style.removeProperty(v)));
  }

  /* ---- Seção atual no menu ---- */
  const destinos = $$('.menu ul a').map((a) => [a, document.getElementById(a.hash.slice(1)).closest('section')]);
  const visor = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    const [a] = destinos.find(([, s]) => s === e.target);
    if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -54% 0px' });
  destinos.forEach(([, s]) => visor.observe(s));

  /* ---- Formulário ----
     Não há servidor: o envio abre o WhatsApp do sócio responsável com a mensagem pronta.
     Produtor rural → José Humberto; demais situações → Beto. */
  const form = $('#formulario');
  const aviso = $('.aviso-envio');
  const direcionamento = $('#direcionamento');
  const responsavel = (assunto) => (
    assunto === 'Produtor rural'
      ? {
          nome: 'José Humberto',
          sigla: 'JH',
          numero: '5538988164235',
          cargo: 'Fundador · Especialista em contabilidade para o produtor rural',
        }
      : {
          nome: 'Beto Fulgêncio',
          sigla: 'BF',
          numero: '5538992011617',
          cargo: 'Sócio Administrador · Especialista na área tributária e empresarial',
        }
  );
  function atualizarDirecionamento() {
    const val = form.assunto.value;
    if (!val) { direcionamento.hidden = true; direcionamento.innerHTML = ''; return; }
    const p = responsavel(val);
    direcionamento.innerHTML = `<span class="dir-selo" aria-hidden="true">${p.sigla}</span><span class="dir-corpo"><span class="dir-etiqueta">Ao enviar, será encaminhado para</span><span><strong>${p.nome}</strong> — ${p.cargo}</span></span>`;
    direcionamento.hidden = false;
  }
  form.assunto.addEventListener('change', atualizarDirecionamento);

  $$('[data-assunto]').forEach((a) => a.addEventListener('click', () => {
    form.assunto.value = a.dataset.assunto;
    atualizarDirecionamento();
  }));

  form.fone.addEventListener('input', () => {
    const d = form.fone.value.replace(/\D/g, '').slice(0, 11);
    const corte = d.length > 10 ? 7 : 6;
    form.fone.value = d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.slice(2, corte)}${d.length > corte ? `-${d.slice(corte)}` : ''}`;
  });

  /* Os quatro campos são obrigatórios. O botão fica apagado até estarem completos;
     se a pessoa clicar antes, mostramos o que falta. */
  const enviar = $('button[type=submit]', form);
  const regras = {
    nome: (v) => (v.length > 1 ? '' : 'Por favor, informe o seu nome.'),
    fone: (v) => (v.replace(/\D/g, '').length > 9 ? '' : 'Por favor, informe o telefone com DDD.'),
    assunto: (v) => (v ? '' : 'Por favor, escolha uma opção.'),
    mensagem: (v) => (v.length > 1 ? '' : 'Por favor, escreva uma mensagem.'),
  };
  const falta = (campo) => regras[campo](form[campo].value.trim());
  function mostrarErro(campo) {
    const texto = falta(campo);
    $(`#erro-${campo}`).textContent = texto;
    form[campo].setAttribute('aria-invalid', String(Boolean(texto)));
  }
  const conferir = () => enviar.classList.toggle('incompleto', Object.keys(regras).some(falta));
  Object.keys(regras).forEach((campo) => {
    ['input', 'change'].forEach((tipo) => form[campo].addEventListener(tipo, () => {
      if (form[campo].getAttribute('aria-invalid') === 'true') mostrarErro(campo);
      conferir();
    }));
  });
  $$('[data-assunto]').forEach((a) => a.addEventListener('click', () => {
    if (form.assunto.getAttribute('aria-invalid') === 'true') mostrarErro('assunto');
    conferir();
  }));
  conferir();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    Object.keys(regras).forEach(mostrarErro);
    const primeiro = Object.keys(regras).find(falta);
    if (primeiro) { form[primeiro].focus(); return; }
    const pessoa = responsavel(form.assunto.value);
    const texto = [
      `Olá, ${pessoa.nome}. Meu nome é ${form.nome.value.trim()} e conheci a BF Contabilidade pelo site.`,
      '',
      `*Telefone:* ${form.fone.value}`,
      `*Situação:* ${form.assunto.value}`,
      `*Mensagem:* ${form.mensagem.value.trim()}`,
    ].join('\n');
    const endereco = `https://wa.me/${pessoa.numero}?text=${encodeURIComponent(texto)}`;
    open(endereco, '_blank', 'noopener');
    aviso.textContent = `Abrimos o WhatsApp de ${pessoa.nome} com a sua mensagem pronta. Para concluir, basta enviá-la por lá. `;
    const a = document.createElement('a');
    a.href = endereco;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'Abrir a conversa novamente';
    aviso.append(a);
  });
})();

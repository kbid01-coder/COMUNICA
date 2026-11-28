(() => {
  const origemCentral = 'https://modolog-central.pages.dev';
  const parametros = new URLSearchParams(location.search);
  const canal = 'modolog-apontadero-cabecalho';
  const scriptUrl = document.currentScript.src;
  if (window.parent === window || parametros.get('apontadero') !== '1') return;

  const configuracoes = {
    localiza: ['LOCALIZA', '.app > header.top', '.logo', '#gps'],
    checklist: ['CHECKLIST', 'body > header', '.brand-logo img', '.header-user'],
    rdo: ['RDO', 'body > header', '.brand-logo', '.user-header'],
    apr: ['APR/DDS', 'body > header.modolog-brand-header', ':scope > img', '#header-account'],
    treinamentos: ['TREINAMENTOS', 'body > header', '.brand-logo', null],
    comunica: ['COMUNICA', 'body > header', null, '.app-update-actions'],
  };
  const id = parametros.get('app');
  const config = configuracoes[id];
  if (!Object.hasOwn(configuracoes, id)) return;
  const [titulo, seletor, logotipo, acoes] = config;
  const enviar = tipo => parent.postMessage({ canal, tipo, app: id }, origemCentral);

  // Só adapta o app depois da confirmação da Central de produção.
  window.addEventListener('message', function receber(evento) {
    if (evento.origin !== origemCentral || evento.source !== parent ||
        evento.data?.canal !== canal || evento.data.tipo !== 'ativar' || evento.data.app !== id) return;
    const header = document.querySelector(seletor);
    if (!header) return;
    window.removeEventListener('message', receber);

    const faixa = document.createElement('div');
    faixa.className = 'apontadero-faixa';
    const menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'apontadero-menu-central';
    menu.textContent = '☰';
    menu.setAttribute('aria-label', 'Abrir menu do APONTADERO');
    menu.setAttribute('aria-haspopup', 'dialog');
    menu.onclick = () => enviar('menu');

    const marca = document.createElement('img');
    const logo = logotipo && header.querySelector(logotipo);
    marca.src = logo?.currentSrc || logo?.src || new URL('./marca-apontadero.png', scriptUrl).href;
    marca.alt = 'MODOLOG';
    const nome = document.createElement('strong');
    nome.textContent = titulo;
    faixa.append(menu, marca, nome);

    const controles = acoes && header.querySelector(acoes);
    if (id === 'localiza' && controles) {
      faixa.append(controles);
    } else if (controles) {
      const opcoes = document.createElement('details');
      opcoes.className = 'apontadero-opcoes';
      const resumo = document.createElement('summary');
      resumo.textContent = 'Opções';
      opcoes.append(resumo, controles);
      if (id === 'checklist') {
        const cadastros = header.querySelector('#checklistMenuToggle');
        if (cadastros) {
          cadastros.setAttribute('aria-label', 'Cadastros e usuários');
          const rotulo = cadastros.querySelector('span');
          if (rotulo) rotulo.textContent = 'Cadastros';
          controles.prepend(cadastros);
        }
      }
      faixa.append(opcoes);
    }
    for (const filho of header.children) filho.classList.add('apontadero-oculto');
    header.classList.add('apontadero-cabecalho', 'apontadero-' + id);
    header.prepend(faixa);
    enviar('pronto');
  });
  enviar('disponivel');
})();

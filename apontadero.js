(() => {
  const origem = 'https://modolog-central.pages.dev';
  const incorporado = window.parent !== window && new URLSearchParams(location.search).get('apontadero') === '1';
  if (!incorporado) return;
  // A aplicação nunca aceita credenciais de um endereço pai diferente.
  const nonce = crypto.randomUUID();
  const canal = 'modolog-apontadero';
  const enviar = (tipo, extras = {}) => window.parent.postMessage({ canal, tipo, nonce, ...extras }, origem);
  let iniciado = false;
  window.modologApontadero = {
    sair: () => enviar('sair'),
    login: () => enviar('login'),
    renovar: sessao => enviar('renovada', { sessao }),
    invalidar: () => enviar('invalidada'),
    receber(ativar) {
      window.addEventListener('message', async ({ source, origin, data }) => {
        if (iniciado || source !== window.parent || origin !== origem || data?.canal !== canal ||
          data.tipo !== 'sessao' || data.nonce !== nonce || !data.sessao) return;
        iniciado = true;
        try {
          await ativar(data.sessao);
          enviar('aberto');
        } catch {
          enviar('erro');
        }
      });
      enviar('pronto');
    },
  };
})();

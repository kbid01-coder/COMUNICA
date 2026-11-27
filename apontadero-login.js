(() => {
  const origem = 'https://modolog-apontadero.pages.dev';
  const canal = 'modolog-apontadero-login-v2';
  const tentativa = location.hash.slice(1);
  if (window.parent === window || !/^[0-9a-f-]{36}$/.test(tentativa)) return;

  async function autenticar({ email, password } = {}) {
    if (typeof email !== 'string' || !email || email.length > 254 ||
      typeof password !== 'string' || !password || password.length > 512) {
      return {};
    }
    try {
      const resposta = await fetch('/api', {
        method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({ action: 'login', email, password }),
      });
      if (!resposta.headers.get('Content-Type')?.includes('application/json')) return { indisponivel: true };
      if (!resposta.ok) return { indisponivel: ![400, 401, 403].includes(resposta.status) };
      const { session, user_id, role, name, profile, access_token, refresh_token } = await resposta.json();
      return { dados: { session, user_id, role, name, profile, access_token, refresh_token } };
    } catch {
      return { indisponivel: true };
    }
  }

  function enviar(tipo, extras = {}) {
    window.parent.postMessage({ canal, tentativa, tipo, ...extras }, origem);
  }
  async function receber({ origin, source, data }) {
    if (origin !== origem || source !== window.parent || data?.canal !== canal ||
      data.tentativa !== tentativa || data.tipo !== 'autenticar' ||
      !Array.isArray(data.logins) || data.logins.length < 1 || data.logins.length > 2) return;
    window.removeEventListener('message', receber);
    enviar('resultado', { resultados: await Promise.all(data.logins.map(autenticar)) });
  }
  window.addEventListener('message', receber);
  enviar('pronto');
})();

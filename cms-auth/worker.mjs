const cookieName = '__Host-oquil_oauth';
const github = 'https://github.com/login/oauth';
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)));
const cookie = (value, seconds) => `${cookieName}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${seconds}`;
const scriptValue = value => JSON.stringify(value).replaceAll('<', '\\u003c');

function finish(env, data) {
  const nonce = random();
  const origin = new URL(env.SITE_ORIGIN).origin;
  const payload = { type: 'oquil-github-login', ...data };
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Login do o Quil</title>
<p>Volte ao painel para continuar.</p><script nonce="${nonce}">window.opener?.postMessage(${scriptValue(payload)}, ${scriptValue(origin)}); window.close();</script></html>`, {
    headers: {
      ...headers,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
      'Set-Cookie': cookie('', 0),
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET') return new Response(null, { status: 405, headers });
    if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.SITE_ORIGIN) {
      return new Response('Configure o aplicativo do GitHub.', { status: 503, headers });
    }
    const redirect_uri = new URL('/callback', url).href;
    if (url.pathname === '/login') {
      const state = random();
      const verifier = random();
      const challenge = encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
      const authorize = new URL(github + '/authorize');
      authorize.search = new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID, redirect_uri, state,
        code_challenge: challenge, code_challenge_method: 'S256', login: 'nonchalandroid',
      });
      return new Response(null, { status: 302, headers: {
        ...headers, Location: authorize.href, 'Set-Cookie': cookie(`${state}.${verifier}`, 600),
      } });
    }
    if (url.pathname !== '/callback') return new Response(null, { status: 404, headers });

    const saved = request.headers.get('Cookie')?.split('; ').find(item => item.startsWith(cookieName + '='));
    const [state, verifier] = (saved?.slice(cookieName.length + 1) || '').split('.');
    const code = url.searchParams.get('code');
    if (!state || state !== url.searchParams.get('state') || !verifier || !code) {
      return finish(env, { error: 'A solicitação de login expirou ou foi cancelada.' });
    }
    try {
      const response = await fetch(github + '/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET,
          redirect_uri, code, code_verifier: verifier,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.access_token) throw Error();
      return finish(env, { token: result.access_token });
    } catch {
      return finish(env, { error: 'O GitHub não concluiu o login. Tente entrar novamente.' });
    }
  },
};

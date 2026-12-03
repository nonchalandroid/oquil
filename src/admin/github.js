const repository = '/repos/nonchalandroid/oquil';
const contentPath = 'src/content.json';

async function github(token, path, method = 'GET', body) {
  const response = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`GitHub (${response.status}): ${data.message || 'falha na operação'}`);
  return data;
}

export async function connect(token) {
  const user = await github(token, '/user');
  if (user.login.toLowerCase() !== 'nonchalandroid') throw Error('Entre com a conta nonchalandroid.');
  const repo = await github(token, repository);
  if (!repo.permissions?.push) throw Error('O aplicativo precisa ter acesso de escrita ao repositório oquil.');
  return user.login;
}

export async function publish(token, content, images, baseline) {
  const request = (path, method, body) => github(token, repository + path, method, body);
  const branch = await request('/git/ref/heads/main');
  const parent = branch.object.sha;
  const [commit, current] = await Promise.all([
    request(`/git/commits/${parent}`),
    request(`/contents/${contentPath}?ref=${parent}`),
  ]);
  const bytes = Uint8Array.from(atob(current.content.replace(/\s/g, '')), char => char.charCodeAt(0));
  if (JSON.stringify(JSON.parse(new TextDecoder().decode(bytes))) !== JSON.stringify(baseline)) {
    throw Error('O conteúdo no GitHub mudou desde que este rascunho foi aberto. Atualize o painel antes de publicar.');
  }
  const tree = [{
    path: contentPath, mode: '100644', type: 'blob', content: JSON.stringify(content, null, 2) + '\n',
  }];
  for (const [path, data] of Object.entries(images)) {
    if (!JSON.stringify(content).includes(JSON.stringify(path))) continue;
    if (!/^assets\/cms\/[a-f0-9-]+\.webp$/.test(path)) throw Error('Caminho de imagem inválido.');
    const blob = await request('/git/blobs', 'POST', { content: data.split(',')[1], encoding: 'base64' });
    tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const result = await request('/git/trees', 'POST', { base_tree: commit.tree.sha, tree });
  const next = await request('/git/commits', 'POST', {
    message: 'Publicar conteúdo pelo painel do o Quil',
    tree: result.sha,
    parents: [parent],
  });
  await request('/git/refs/heads/main', 'PATCH', { sha: next.sha, force: false });
  return next.sha;
}

# Login do painel

O painel em `/admin/` grava rascunhos no navegador e exibe a prévia com os componentes do site. Publicar cria um commit na `main` com o conteúdo e as imagens usadas. O workflow existente gera e publica o site no GitHub Pages.

## Configuração inicial

1. Crie um Cloudflare Worker com o código de `worker.mjs` e defina `SITE_ORIGIN` como `https://oquil.com.br`. Para usar Wrangler, a partir desta pasta execute `npx wrangler deploy`. Guarde o endereço HTTPS do Worker.
2. Em GitHub → Settings → Developer settings → GitHub Apps, crie um GitHub App privado. Use `https://oquil.com.br/admin/` como homepage e o endereço do Worker com `/callback` como URL de callback. Conceda apenas **Repository permissions → Contents: Read and write**. Desative o webhook. Mantenha tokens de usuário com expiração.
3. Instale o aplicativo somente em `nonchalandroid/oquil`. No Worker, configure `GITHUB_CLIENT_ID` e salve `GITHUB_CLIENT_SECRET` como segredo. Com Wrangler, use `npx wrangler secret put GITHUB_CLIENT_ID` e `npx wrangler secret put GITHUB_CLIENT_SECRET`.
4. Preencha `authUrl` em `src/admin/config.json` com a URL HTTPS do Worker. Envie a alteração à branch `main` para publicar o painel com login.
5. Abra `https://oquil.com.br/admin/`, entre com a conta `nonchalandroid` e confira o retorno do login. Salve um rascunho, abra a prévia e clique em **Publicar** quando quiser enviar as alterações ao site.

O segredo do GitHub fica no Worker. A autorização do editor fica somente na memória da página e termina localmente com **Sair** ou ao fechar o painel. O rascunho é específico do navegador. Mudanças no conteúdo feitas diretamente no GitHub são detectadas antes da publicação.

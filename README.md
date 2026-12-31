# Gerador de Recibos

Aplicação para gerar recibos simplificados de salário, férias e décimo terceiro, além de acordos amigáveis e cartas de recomendação.

![Preview](./.github/preview.gif)

## Recibos de vários meses

No tipo de recibo **Salário (vários meses)**, escolha o mês inicial, o mês final e o dia do pagamento (ex.: dia 10, de junho a dezembro). Quando o dia cai no domingo, a data passa para segunda-feira, é antecipada para sábado ou é mantida, conforme a opção escolhida. A data e o salário de cada mês podem ser ajustados antes de gerar. O resultado é um único PDF, com um recibo por página, e cada recibo é salvo separadamente no histórico.

## Acordo amigável e carta de recomendação

Ficam no mesmo campo **Tipo de recibo**:

- **Acordo Amigável**: informe a data e o valor recebido e marque os itens que o acordo compreende (férias, terço de férias, décimo terceiro salário e saldo de salário). Todos vêm marcados, e ao menos um é obrigatório.
- **Carta de Recomendação**: informe o tratamento (Sr. ou Sra.) e as datas de admissão e saída. O **Nome Fantasia**, cadastrado na página Empresa, aparece no cabeçalho quando preenchido.

## Tecnologias

- [Vite Boilerplate](https://github.com/diasjoaovitor/vite-boilerplate)
- [MUI](https://mui.com//)
- [Firebase](https://firebase.google.com/) (Authentication + Firestore)
- [React Router](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [Axios](https://github.com/axios/axios)
- [Extenso](https://github.com/portujs/extenso.js#readme)
- [PDFMake](http://pdfmake.org/#/)

## Como rodar o projeto

```sh
git clone https://github.com/supermercado-baratao/gerador-de-recibos
cd gerador-de-recibos
pnpm install
cp .env.example .env # preencha com as credenciais do Firebase
pnpm dev
```

## Firebase

Cada conta (e-mail e senha) tem uma empresa, cadastrada junto com a conta, e seus próprios funcionários e recibos. O acesso ao app é liberado após a confirmação do e-mail.

```text
users/{uid}/companies/main     # empresa da conta
users/{uid}/employees/{id}     # funcionários
users/{uid}/receipts/{id}      # recibos emitidos (employeeId + cópia da empresa e do funcionário)
```

No console do Firebase:

1. Crie um app Web e copie as credenciais para o `.env`
2. Em **Authentication → Método de login**, ative o provedor **E-mail/senha**
3. (Opcional) Em **Authentication → Modelos**, traduza os e-mails de verificação e de redefinição de senha
4. Crie o banco do **Firestore** e publique as regras de `firestore.rules`:

```sh
firebase deploy --only firestore:rules --project <id-do-projeto>
```

## Testes

Os testes (Vitest + Testing Library) simulam o uso real do app — cadastro, login, funcionários, emissão e histórico de recibos — com o Firebase, as APIs externas e o PDFMake mockados. Não precisam de `.env` nem de conexão.

```sh
pnpm test
```

## Docker

A imagem de produção é publicada no GitHub Container Registry a cada tag `vX.Y.Z` (veja `.github/workflows/release.yml`), para `linux/amd64` e `linux/arm64`. Ela serve o app pelo nginx na porta 3002. Na loja, ela roda pelo [sb-servidor](https://github.com/supermercado-baratao/sb-servidor).

A configuração do Firebase não fica no bundle: ela é lida das variáveis de ambiente quando o container inicia, então a mesma imagem serve para qualquer projeto. As variáveis têm os mesmos nomes do `.env.example`:

```sh
docker run -d -p 3002:3002 --env-file .env ghcr.io/supermercado-baratao/gerador-de-recibos
```

Ou, com o `compose.yml`:

```sh
pnpm services:up
```

Para fixar uma versão, defina `GERADOR_DE_RECIBOS_VERSION=1.0.0` no `.env`. Para construir a imagem a partir do código local:

```sh
docker compose -f compose.dev.yml up -d --build
```

### Publicando uma versão

Atualize a versão do `package.json`, faça o commit e crie a tag correspondente:

```sh
git tag v1.0.0
git push origin v1.0.0
```

O workflow confere se a tag bate com o `package.json`, testa a imagem e cria o release.

## Licença

[MIT](./LICENSE) © João Vitor

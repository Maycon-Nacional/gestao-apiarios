# Gestão de Apiários

FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes

- Maycon Vasconcellos – @Maycon-Nacional

## Links

- Repositório: https://github.com/Maycon-Nacional/gestao-apiarios
- Front-end publicado (Vercel): https://gestao-apiarios.vercel.app

O front-end publicado consome a API em `http://localhost:3000`, portanto o back-end e o MySQL precisam estar rodando na máquina de quem acessa (veja "Como executar"). A publicação não é exigida no trabalho; a forma principal de testar é rodar tudo localmente.

## Tema, entidades e funcionalidades

Aplicação para apicultores e meliponicultores gerenciarem seus **apiários** e as **colmeias** instaladas em cada um (espécie de abelha, produção de mel, presença da rainha).

| Entidade | Papel | Campos |
| --- | --- | --- |
| `colmeias` | principal | `identificacao` (texto), `especie` (texto), `data_instalacao` (data), `producao_kg` (número decimal), `quadros` (número inteiro), `rainha_presente` (booleano), `observacoes` (texto), `apiario_id` (chave estrangeira para `apiarios`) |
| `apiarios` | secundária | `nome`, `cep`, `logradouro`, `bairro`, `cidade`, `uf`, `capacidade` (máximo de colmeias) |
| `usuarios` | login | `nome`, `email`, `senha_hash` (bcrypt) |

Funcionalidades:

- Login e cadastro de usuário, com sessão mantida após recarregar a página (F5) e logout.
- Telas privadas protegidas por `router.beforeEach` (inclusive ao digitar a URL).
- CRUD completo de colmeias e de apiários em `v-data-table`, com formulário em diálogo, validação em português, confirmação antes de excluir e mensagens de sucesso/erro (`v-snackbar`).
- Busca de colmeias com 3 filtros combináveis enviados à API: identificação, apiário e presença da rainha.
- Página inicial com resumo: totais, mel da última safra, ranking das maiores produtoras, ocupação de cada apiário e colmeias sem rainha.
- Interface responsiva (menu lateral recolhe no celular) com identidade visual própria em SVG animado.
- **API pública externa:** [ViaCEP](https://viacep.com.br) – no cadastro de apiário, ao digitar o CEP o endereço é preenchido automaticamente (com indicador de carregamento e tratamento de erro).

Tecnologias: Vue 3 + Vite, Vue Router, Pinia, Vuetify e Axios no front-end; Node.js + Express, MySQL (`mysql2/promise`), JWT (`jsonwebtoken`) e `bcryptjs` no back-end.

## Autenticação

**Opção A – JWT próprio.**

- `POST /login` confere e-mail e senha na tabela `usuarios` do MySQL. A senha é gravada como hash **bcrypt**.
- O token é assinado com o segredo `JWT_SECRET` do `.env` e expira em 1 hora (`JWT_EXPIRES_IN`).
- O middleware `backend/middlewares/verifyToken.js` protege todas as rotas de `/colmeias` e `/apiarios`. Token ausente, mal formado, inválido ou expirado recebe `401`.

Usuário de teste (fictício), criado pelo `schema.sql`:

- **E-mail:** `admin@apiario.com`
- **Senha:** `123456`

Também é possível criar outro usuário pelo botão **"Criar uma conta"** na tela de login ou pela rota `POST /usuarios`:

```bash
curl -X POST http://localhost:3000/usuarios -H "Content-Type: application/json" -d "{\"nome\":\"Maria Teste\",\"email\":\"maria@teste.com\",\"senha\":\"123456\"}"
```

## Como executar

Pré-requisitos: Node.js 20 ou superior e MySQL 8 (ou MariaDB).

1. Banco: `mysql -u USUARIO -p < backend/schema.sql`
   (cria o banco `gestao_apiarios`, as tabelas, o usuário de teste e alguns dados de exemplo)
2. Back-end: `cd backend && cp .env.example .env && npm install && npm run dev`
   (edite o `.env` com o usuário e a senha do seu MySQL e um `JWT_SECRET`)
3. Front-end: `cd frontend && cp .env.example .env && npm install && npm run dev`

A API sobe em `http://localhost:3000` e o front-end em `http://localhost:5173`.
Se mudar a porta da API (`PORT` em `backend/.env`), ajuste `VITE_API_URL` em `frontend/.env`.

No Prompt de Comando do Windows, use `copy .env.example .env` no lugar de `cp .env.example .env`.

## Rotas da API

Todas as respostas são em JSON. Erros seguem o formato `{ "erro": "mensagem" }`.

| Método | Caminho | Descrição | Exige token |
| --- | --- | --- | --- |
| POST | `/login` | Login (`email`, `senha`); devolve `token` e `usuario` | Não |
| POST | `/usuarios` | Cadastro de usuário (`nome`, `email`, `senha`) | Não |
| GET | `/colmeias` | Lista colmeias. Filtros: `identificacao` (parte do texto), `apiario_id` (id do apiário), `rainha_presente` (`true`/`false`) | Sim |
| GET | `/colmeias/:id` | Busca uma colmeia | Sim |
| POST | `/colmeias` | Cadastra uma colmeia | Sim |
| PUT | `/colmeias/:id` | Atualiza uma colmeia | Sim |
| DELETE | `/colmeias/:id` | Exclui uma colmeia | Sim |
| GET | `/apiarios` | Lista apiários. Filtro: `nome` (parte do nome) | Sim |
| GET | `/apiarios/:id` | Busca um apiário | Sim |
| POST | `/apiarios` | Cadastra um apiário | Sim |
| PUT | `/apiarios/:id` | Atualiza um apiário | Sim |
| DELETE | `/apiarios/:id` | Exclui um apiário (recusado com `400` se houver colmeias nele) | Sim |

Exemplo de filtros: `GET /colmeias?identificacao=FC&apiario_id=1&rainha_presente=true`

Nas rotas protegidas, envie o cabeçalho `Authorization: Bearer <token>`.

Corpo de `POST`/`PUT /colmeias`:

```json
{
  "identificacao": "FC-04",
  "especie": "Apis mellifera (africanizada)",
  "data_instalacao": "2026-02-10",
  "producao_kg": 21.5,
  "quadros": 10,
  "rainha_presente": true,
  "observacoes": "Colônia forte.",
  "apiario_id": 1
}
```

Corpo de `POST`/`PUT /apiarios`:

```json
{
  "nome": "Apiário Flor do Cerrado",
  "cep": "78550-000",
  "logradouro": "Estrada Adalgisa",
  "bairro": "Zona Rural",
  "cidade": "Sinop",
  "uf": "MT",
  "capacidade": 40
}
```

Status usados: `200` (sucesso), `201` (criado), `400` (dados inválidos), `401` (sem token válido ou login incorreto), `404` (registro ou rota inexistente) e `500` (erro interno).

## Estrutura

```
backend/
  server.js            inicia o servidor
  index.js             app Express (cors, json, rotas)
  routes/              rotas agrupadas com express.Router()
  controllers/         regras e consultas (parametrizadas com ?)
  middlewares/         verifyToken (JWT)
  db/mysql.js          pool mysql2/promise
  schema.sql           criação do banco e dados de exemplo
frontend/
  src/pages/           Login, Início, Colmeias, Apiários
  src/components/      AppMenu, PageHeader, ColmeiaForm, ApiarioForm, ConfirmDialog
                       e os SVGs LogoApp, FundoFavos, IlustracaoColmeia
  src/stores/          auth (Pinia) e notificacao
  src/router/          rotas e guard beforeEach
  src/services/        api (Axios + interceptors) e viacep
  src/utils/           formatação de datas, números e quilos
  src/styles/          estilos globais e animações
```

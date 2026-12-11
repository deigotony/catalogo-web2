# Relikta -- Plataforma de Acervo e Compra/Venda para Colecionadores

> Plataforma web voltada para colecionadores, permitindo organizar,
> exibir, comprar, vender e trocar itens de coleções.

## 1. Sobre o projeto

O **Relikta** é uma plataforma web desenvolvida para permitir que
colecionadores organizem, exibam, comprem, vendam e troquem itens de
suas coleções.

O sistema busca reunir uma comunidade de usuários interessados em
diversos tipos de colecionáveis, facilitando a interação e as
negociações.

## 2. Objetivo do sistema

Criar uma plataforma segura e intuitiva que permita aos usuários:

-   Gerenciar suas coleções;
-   Encontrar itens desejados;
-   Realizar negociações com outros colecionadores.

## 3. Equipe

-   André Luiz
-   Beatriz Dantas
-   Diego Antony
-   Rodrigo Pessoa

## 4. Stakeholders

-   Colecionadores;
-   Compradores;
-   Vendedores;
-   Administradores do sistema.

## 5. Escopo do sistema

### Funcionalidades incluídas

-   Cadastro e login de usuários;
-   Criação de perfil de colecionador;
-   Cadastro e gerenciamento de coleções;
-   Pesquisa de itens e usuários;
-   Classificação de raridade;
-   Criação de anúncios para venda.

### Funcionalidades excluídas

-   Entrega própria dos produtos;
-   Sistema bancário próprio;
-   Leilões em tempo real;
-   Videoconferências entre usuários;
-   Loja física.

## 6. Usuários e perfis

### Colecionador

Usuário responsável por cadastrar e exibir sua coleção.

**Permissões:**

1.  Criar e editar coleções;
2.  Adicionar itens;
3.  Pesquisar itens;
4.  Criar anúncios de itens para venda.

### Administrador

Usuário responsável pelo gerenciamento e moderação da plataforma.

**Permissões:**

1.  Gerenciar usuários;
2.  Remover anúncios inadequados;
3.  Moderar conteúdos;
4.  Gerenciar categorias do sistema.

## 7. Requisitos Funcionais (RF)

### RF01 --- Cadastro de usuários

**Descrição:** O sistema deve permitir o cadastro e login de usuários.

**Prioridade:** Alta

### RF02 --- Criar perfil de colecionador

**Descrição:** O usuário poderá criar e personalizar seu perfil.

**Prioridade:** Alta

### RF03 --- Cadastrar itens

**Descrição:** O usuário poderá adicionar itens à sua coleção.

**Prioridade:** Alta

### RF04 --- Classificar raridade

**Descrição:** O sistema deve classificar os itens por raridade.

**Prioridade:** Média

### RF05 --- Pesquisar itens

**Descrição:** O usuário poderá pesquisar itens e coleções.

**Prioridade:** Alta

### RF06 --- Criar anúncios

**Descrição:** O usuário poderá publicar itens para venda.

**Prioridade:** Alta

## 8. Requisitos Não Funcionais (RNF)

### RNF01 --- Segurança

**Descrição:** As senhas deverão ser criptografadas e os dados
protegidos.

**Prioridade:** Alta

### RNF02 --- Desempenho

**Descrição:** As páginas deverão carregar em até 3 segundos.

**Prioridade:** Alta

### RNF03 --- Responsividade

**Descrição:** O sistema deverá funcionar em celulares, tablets e
computadores.

**Prioridade:** Alta

### RNF04 --- Disponibilidade

**Descrição:** O sistema deverá permanecer disponível 24 horas por dia.

**Prioridade:** Média

### RNF05 --- Usabilidade

**Descrição:** A interface deverá ser intuitiva e de fácil utilização.

**Prioridade:** Alta

### RNF06 --- Escalabilidade

**Descrição:** O sistema deverá suportar o aumento de usuários sem perda
significativa de desempenho.

**Prioridade:** Média

## 9. Regras de negócio

-   **RN01:** Apenas usuários cadastrados poderão anunciar itens.
-   **RN02:** Todo anúncio deverá possuir, no mínimo, foto, nome e descrição do item.
-   **RN03:** O sistema de raridade classificará os itens como Comum,
    Incomum, Raro, Épico ou Lendário.
-   **RN04:** O vendedor será responsável pela veracidade das
    informações dos anúncios.
-   **RN05:** O administrador poderá remover anúncios que violem as
    regras da plataforma.

## 10. Tecnologias utilizadas

**Back-end**

-   [Node.js](https://nodejs.org/) -- ambiente de execução JavaScript;
-   [Express 5](https://expressjs.com/) -- framework web e criação das rotas da API;
-   [Sequelize 6](https://sequelize.org/) -- ORM para acesso ao banco de dados;
-   [SQLite](https://www.sqlite.org/) (`sqlite3`) -- banco de dados relacional em arquivo (`database/biblioteca.sqlite`);
-   [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) -- autenticação via token JWT;
-   [Multer](https://github.com/expressjs/multer) -- upload das imagens dos itens;
-   [dotenv](https://github.com/motdotla/dotenv) -- leitura de variáveis de ambiente.

**Front-end**

-   HTML, CSS e JavaScript, servidos pelo próprio servidor Express
    (páginas em `public/html/`, servidas com `express.static`).

**Testes**

-   [Jest](https://jestjs.io/) -- framework de testes;
-   [Supertest](https://github.com/ladjs/supertest) -- testes das rotas HTTP;
-   [jest-cucumber](https://github.com/bencompton/jest-cucumber) -- testes baseados em cenários (Gherkin/BDD).

## 11. Instalação e execução

### Pré-requisitos

-   [Node.js](https://nodejs.org/) 18 ou superior (desenvolvido com a versão 18.20.4);
-   npm (já vem com o Node.js);
-   Git.

### Passo a passo

1.  Clone o repositório:

    ```bash
    git clone https://github.com/deigotony/catalogo-web2.git
    cd catalogo-web2
    ```

2.  Instale as dependências:

    ```bash
    npm install
    ```

3.  Crie um arquivo `.env` na raiz do projeto com as variáveis de ambiente:

    ```env
    JWT_SECRET=troque_por_uma_chave_secreta
    PORT=8080
    ```

    > `JWT_SECRET` é obrigatória: sem ela o login retorna erro 500.
    > `PORT` também é obrigatória: o `src/server.js` lê a porta do `.env`
    > e não define valor padrão (sem ela, o Node escolhe uma porta aleatória).

4.  Confirme que a pasta `database/` existe na raiz do projeto. O SQLite
    não cria pastas, então, se ela não vier no clone, crie-a. O arquivo
    `database/biblioteca.sqlite` e as tabelas são criados automaticamente
    na primeira execução.

    ```bash
    mkdir -p database
    ```

5.  Inicie o servidor:

    ```bash
    npm start
    ```

6.  Com o servidor rodando, abra o catálogo no navegador:

    ```
    http://localhost:8080/html/catalogo.html
    ```

    A API fica disponível na mesma base: `http://localhost:8080`.

As imagens enviadas pelos usuários são salvas na pasta `public/uploads/` e servidas
em `/uploads/<nome-do-arquivo>`.

## 12. Documentação dos principais endpoints

A API recebe e devolve dados em JSON, exceto o cadastro de itens, que usa
`multipart/form-data` por causa do envio de imagem.

As rotas abaixo são relativas ao prefixo de cada recurso, definido no
`src/app.js`: `/usuarios`, `/itens` e `/categorias`. Exemplo: `POST /login`
em usuários fica `POST /usuarios/login`.

Rotas que não existem retornam `404` com `{ "erro": "Rota não encontrada" }`.

Rotas protegidas exigem o token JWT obtido no login, enviado no cabeçalho `Authorization`:

```
Authorization: Bearer <token>
```

Nas rotas protegidas, a API responde `401 Unauthorized` com `{ "erro": "..." }`
quando o token não é enviado, está em formato inválido, é inválido ou expirou.

### 12.1 Usuários

| Ação | Método e rota | Autenticação |
|---|---|---|
| Cadastrar usuário | `POST /` | Não |
| Login | `POST /login` | Não |
| Logout | `POST /logout` | Sim |
| Dados do usuário logado | `GET /me` | Sim |
| Listar usuários | `GET /` | Sim |
| Buscar usuário por id | `GET /:id` | Sim |
| Alterar usuário | `PUT /:id` | Sim |
| Excluir usuário | `DELETE /:id` | Sim |

**Cadastrar usuário**

Corpo da requisição:

```json
{
  "nome": "Maria Silva",
  "email": "maria@email.com",
  "senha": "123456"
}
```

Resposta `201 Created`:

```json
{
  "sucesso": "Usuário cadastrado com sucesso",
  "usuario": { "...": "dados do usuário criado" }
}
```

**Login**

Corpo da requisição:

```json
{
  "email": "maria@email.com",
  "senha": "123456"
}
```

Resposta `200 OK` (o token expira em 1 hora):

```json
{
  "sucesso": "Login realizado com sucesso",
  "usuario": { "...": "dados do usuário" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Logout**

A autenticação é *stateless* (JWT), então o logout apenas confirma a operação.
O cliente deve descartar o token armazenado.

```json
{
  "sucesso": "Logout realizado com sucesso",
  "mensagem": "Descarte o token armazenado no cliente."
}
```

Erros dos endpoints de usuário seguem o formato `{ "erro": "mensagem" }`:

-   Cadastro com e-mail já existente: `409 Conflict`;
-   Login com senha incorreta ou usuário inexistente: `401 Unauthorized`.

### 12.2 Categorias

| Ação | Método e rota | Autenticação | Respostas |
|---|---|---|---|
| Cadastrar categoria | `POST /` | Sim | `201`, `400` |
| Listar categorias | `GET /` | Não | `200`, `500` |
| Buscar categoria por id | `GET /:id` | Não | `200`, `404` |
| Atualizar categoria | `PUT /:id` | Sim | `200`, `400` |
| Excluir categoria | `DELETE /:id` | Sim | `200`, `400` |

**Cadastrar categoria**

```json
{ "nome": "Moedas" }
```

Resposta `201 Created`:

```json
{
  "sucesso": "categoria cadastrada com sucesso",
  "categoria": { "...": "dados da categoria criada" }
}
```

### 12.3 Itens

| Ação | Método e rota | Autenticação | Respostas |
|---|---|---|---|
| Listar itens | `GET /` | Não | `200`, `500` |
| Buscar item por id | `GET /:id` | Não | `200`, `404` |
| Cadastrar item | `POST /` | Sim | `201`, `400` |
| Atualizar item | `PUT /:id` | Sim | `200`, `400` |
| Excluir item | `DELETE /:id` | Sim | `200`, `400` |

As imagens ficam acessíveis diretamente pelo caminho salvo em `urlImagem`
(por exemplo, `http://localhost:8080/uploads/<arquivo>`), pois a pasta
`public/` é servida de forma estática.

**Cadastrar item** (`multipart/form-data`)

| Campo | Tipo | Descrição |
|---|---|---|
| `nome` | texto | Nome do item |
| `descricao` | texto | Descrição do item |
| `data` | texto | Data do item |
| `categoriaId` | número | Id da categoria (opcional) |
| `imagem` | arquivo | Imagem do item |

O item é vinculado ao usuário logado automaticamente, a partir do token.

Resposta `201 Created`: objeto do item criado, com `urlImagem` no formato
`/uploads/<arquivo>`.

**Atualizar item**

Resposta `200 OK`:

```json
{
  "sucesso": "Item atualizado com sucesso.",
  "item": { "...": "dados do item atualizado" }
}
```

**Excluir item**

Resposta `200 OK`:

```json
{ "sucesso": "item removido com sucesso" }
```

## 13. Como executar os testes automatizados

Os testes usam Jest, com Supertest para as rotas e jest-cucumber para os
cenários em Gherkin.

Rodar todos os testes (modo detalhado):

```bash
npm test
```

Rodar os testes com relatório de cobertura:

```bash
npm run test:coverage
```

O relatório de cobertura é exibido no terminal e gerado na pasta `coverage/`.

Os testes ficam na pasta `__tests__/` (por exemplo, `__tests__/usuario.steps.js`)
e os cenários em Gherkin ficam na pasta `features/` (por exemplo,
`features/usuario.feature`).

Os testes de usuário cobrem:

-   cadastro de usuário válido e com e-mail já existente;
-   login válido, com senha incorreta e com usuário inexistente;
-   consulta de `/usuarios/me` com token válido, sem token, inválido e expirado.

Os testes de itens ficam em `__tests__/item.steps.js` (cenários em
`features/item.feature`) e tratam da criação e da remoção de itens, com e sem
autenticação. Eles ainda estão em desenvolvimento, e os testes de categorias
serão adicionados.

**Antes de rodar os testes**

-   Crie o arquivo `.env` na raiz com a variável `JWT_SECRET` (veja a seção 11).
    Sem ela, os testes falham com o erro `JWT_SECRET não configurado nos testes`.
-   Os testes usam o mesmo banco da aplicação (`database/biblioteca.sqlite`) e
    criam e removem usuários de teste. Não rode com dados importantes no banco.

------------------------------------------------------------------------

**Relikta** --- Plataforma de Acervo para Colecionadores.

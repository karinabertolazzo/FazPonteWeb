# FazPonte 💛

**O amor faz a ponte.**

O FazPonte é uma plataforma digital que conecta pessoas interessadas em ajudar a organizações não governamentais (ONGs), facilitando a divulgação, a organização e a participação em campanhas solidárias.

- 🌐 Aplicação: https://faz-ponte-web.vercel.app
- 📚 API (Swagger): https://fazponte.onrender.com/swagger-ui/index.html

> A API roda em plano gratuito. A primeira requisição pode demorar alguns segundos para "acordar" o servidor.

---

## 🎯 Objetivo do projeto

Muitas ONGs pequenas têm dificuldade de divulgar suas campanhas e de encontrar pessoas dispostas a ajudar. Do outro lado, quem quer ajudar nem sempre sabe por onde começar.

O projeto busca reduzir as barreiras que dificultam a mobilização de ajuda, tornando as iniciativas sociais mais acessíveis, organizadas e eficientes.

A proposta está alinhada ao **Objetivo de Desenvolvimento Sustentável (ODS) 10 — Redução das Desigualdades**, da Organização das Nações Unidas (ONU).

### Público-alvo

- Responsáveis por ONGs e coletivos sociais.
- Pessoas adultas que querem apoiar campanhas solidárias.

> O sistema não é voltado a menores de 18 anos. As pessoas atendidas pelas ONGs aparecem como "pessoa atendida".

---

## 💡 Funcionalidades

O MVP contempla:

- Cadastro e autenticação de usuários (JWT).
- Cadastro e gerenciamento de ONGs, com perfil público.
- Cadastro, edição e consulta de campanhas.
- Divulgação de campanhas solidárias.
- Apadrinhamento de Natal por meio de cartinhas.
- Gerenciamento de programações das campanhas.
- Envio e gerenciamento de imagens.
- Página **Meu perfil**: editar dados, trocar senha, enviar e remover foto.
- Layout responsivo (celular, tablet e notebook).

### Campanhas contempladas

- Apadrinhamento de Natal.
- Quentinhas solidárias.
- Arrecadação de roupas.
- Arrecadação de alimentos.
- Outras ações sociais.

---

## 🛠️ Tecnologias utilizadas

**Frontend**
- React (Vite)
- JavaScript
- CSS
- React Router

**Backend**
- Java 21
- Spring Boot
- Spring Security (JWT)
- Spring Data JPA / Hibernate
- Bean Validation
- Flyway (migrations)
- Maven
- Swagger

**Banco de dados**
- MySQL (ambiente local)
- TiDB Cloud, compatível com MySQL (produção)

**Outros serviços**
- Cloudinary (imagens)
- Render (deploy da API) e Vercel (deploy do front)

---

## 📌 Escopo do projeto

O desenvolvimento foi dividido em duas etapas.

**MVP atual**
- Usuários
- ONGs
- Campanhas
- Programações de campanhas
- Cartinhas
- Autenticação
- Upload de imagens

**MVP2 — funcionalidades planejadas**
- Necessidades
- Inscrições voluntárias
- Doações
- Atividades voluntárias

---

## 🔁 CRUDs integrados ao front-end

Todas as operações são feitas pela interface da aplicação:

- **Usuários**: cadastro, consulta e edição (Meu perfil)
- **ONGs**: cadastro, consulta e edição do perfil
- **Campanhas**: criar, listar, editar e remover
- **Cartinhas**: criar, listar, editar e remover, dentro da campanha
- **Programações**: criar, listar, editar e remover, dentro da campanha

---

## 🧱 Estrutura

```
fazponte/            (back-end)
└── src/main/java/br/com/fazponte
    ├── config/      segurança e CORS
    ├── controller/  endpoints REST
    ├── service/     regras de negócio
    ├── entity/      entidades JPA
    ├── dto/         objetos de entrada e saída
    └── repository/  acesso ao banco
    + resources/db/migration   migrations Flyway

FazPonteWeb/         (front-end)
└── src
    ├── pages/       páginas
    ├── components/  componentes reutilizáveis (Header, cards, formulários, modais...)
    ├── routes/      rotas e proteção de rotas
    ├── services/    cliente da API
    └── utils/
```

Repositórios: back-end `fazponte` e front-end `FazPonteWeb`.

---

## ▶️ Como rodar localmente

### Pré-requisitos
- Java 21 e Maven
- MySQL 8
- Node.js 18+

### Back-end

1. Crie o banco:
   ```sql
   CREATE DATABASE fazponte;
   ```
2. Crie um arquivo `.env` na raiz do back-end (ele **não** vai para o Git):
   ```dotenv
   DB_URL=jdbc:mysql://localhost:3306/fazponte
   DB_USERNAME=seu_usuario
   DB_PASSWORD=sua_senha
   JWT_SECRET=uma_chave_longa_e_aleatoria
   CLOUDINARY_CLOUD_NAME=seu_cloud_name
   CLOUDINARY_API_KEY=sua_api_key
   CLOUDINARY_API_SECRET=seu_api_secret
   ```
3. Rode a aplicação. As migrations do Flyway criam as tabelas automaticamente:
   ```bash
   ./mvnw spring-boot:run
   ```
4. A API fica em `http://localhost:8080` e a documentação em `http://localhost:8080/swagger-ui/index.html`.

### Front-end

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173` e usa, por padrão, a API em `http://localhost:8080/api`.
Para apontar para outra API, crie um `.env` com `VITE_API_URL=https://endereco-da-api`.

---

## 🔒 Segurança

- Autenticação com JWT.
- Qualquer visitante pode ver, sem login, a lista de ONGs, os perfis das ONGs, as campanhas e as cartinhas.
- Para criar, editar ou remover dados, e para acessar Meu perfil e o painel da ONG, é preciso estar logado.
- Senhas criptografadas com BCrypt.
- Chaves e senhas ficam em variáveis de ambiente, nunca no repositório.

---

## 🌱 Impacto social

O FazPonte busca aproximar quem deseja ajudar de quem precisa de apoio, fortalecendo a conexão entre a sociedade e as organizações sociais.

A plataforma não pretende eliminar as desigualdades sociais, mas contribuir para reduzir barreiras na organização e na mobilização de iniciativas solidárias.

---

## 👩‍💻 Projeto acadêmico

Desenvolvido como projeto final do Programa Transforma Futuros.

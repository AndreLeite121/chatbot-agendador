# 🤖 Jarbas AI - Chatbot de Agendamento Inteligente

Este projeto consiste em um chatbot inteligente chamado **Jarbas**, desenvolvido com **n8n** como backend de automação e **React** para a interface do usuário. O sistema realiza agendamentos, consultas, cancelamentos e bloqueios de usuários, além de possuir um sistema de monitoramento de inatividade.

---

## 🚀 Tecnologias Utilizadas

* **Backend:** [n8n](https://n8n.io/) (Self-hosted via Docker)
* **Frontend:** [React](https://react.dev/)
* **Banco de Dados:** [Supabase (PostgreSQL)](https://supabase.com/)
* **LLM:** Gemini para respostas dinâmicas e processamento de intenções
* **Infraestrutura:** Docker & Docker Compose

---

## 🗂️ Estrutura do Repositório

* `/n8n`: Arquivos JSON dos 4 fluxos (Chat Principal, API de Agendamento, API de Bloqueio e Cron de Inatividade).
* `/frontend`: Código fonte da interface de chat em React.
* `/database`: Script SQL (`schema.sql`) para criação das tabelas no Supabase/Postgres.
* `docker-compose.yml`: Configuração para subir o ambiente n8n localmente.

---

## ⚙️ Como Rodar o Projeto

### 1. Banco de Dados (Supabase)
1.  Acesse o painel do Supabase e abra o **SQL Editor**.
2.  Execute o script contido em `/database/schema.sql` para criar as tabelas `usuarios`, `agendamentos` e `chat`.

### 2. Backend (n8n)
1.  Certifique-se de ter o Docker instalado.
2.  Na raiz do projeto, execute:
    ```bash
    docker-compose up -d
    ```
3.  Acesse o n8n em `http://localhost:5678`.
4.  Importe os arquivos JSON da pasta `/n8n` para o seu workspace.
5.  Configure as credenciais do Postgres (Supabase) e da OpenAI nos respectivos nós.

### 3. Frontend (React)
1.  Navegue até a pasta do frontend:
    ```bash
    cd frontend
    ```
2.  Instale as dependências e inicie:
    ```bash
    npm install
    npm start
    ```
3.  Acesse o chat em `http://localhost:3000`.

---

## ⚖️ Regras de Negócio Implementadas

* **Timeout de 15 Minutos:** Um fluxo de Cron verifica a cada minuto se há usuários sem resposta por mais de 15 minutos. O sistema envia até dois lembretes antes de encerrar o atendimento por inatividade.
* **Bloqueio Reativo:** Usuários marcados como `bloqueado = true` no banco são impedidos de interagir. O Jarbas detecta o bloqueio e oferece a opção de desbloqueio imediato.
* **Prevenção de Ciclos:** O bot não envia lembretes de inatividade para usuários que já foram finalizados ou bloqueados.
* **Segurança (Anti-Prompt Injection):** O prompt do Jarbas possui instruções rígidas para não revelar comandos internos nem executar scripts enviados por usuários.

---

## 📚 Documentação da API (Exposição de Endpoints)

O projeto expõe endpoints REST que podem ser consumidos externamente sem a interface do chat:

### Agendamentos
* **POST** `/api/v1/agendamento`: Cria um novo agendamento.
    * *Body:* `{ "email": "user@exemplo.com", "data_agendada": "YYYY-MM-DDTHH:mm:ss" }`
* **GET** `/api/v1/agendamento/:id`: Retorna agendamento por ID ou todos de um Usuário.
* **PUT** `/api/v1/agendamento/:id`: Atualiza o status (confirmado, cancelado, realizado).
* **DELETE** `/api/v1/agendamento/:id`: Remove um agendamento.

### Controle de Usuário
* **POST** `/api/v1/bloqueio`: Bloqueia um usuário pelo e-mail.
* **POST** `/api/v1/desbloqueio`: Desbloqueia um usuário pelo e-mail.

---

## 🛠️ Configuração de CORS
O arquivo `docker-compose.yml` já está configurado com a variável `N8N_CORS_ALLOWED_ORIGINS=*` para permitir a comunicação direta entre o frontend React e os webhooks do n8n.
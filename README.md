# Banda de Coimbrões - Sociedade Musical 1º de Agosto

Plataforma Web institucional e sistema integrado de gestão associativa para a **Sociedade Musical 1º de Agosto (Banda de Coimbrões)**. O sistema inclui um portal público para divulgação da associação e da sua escola de música, bem como uma área reservada com controlo de acessos por perfil (Direção/Administração, Músicos e Sócios).

---

## Funcionalidades Principais

### Portal Público
- **Apresentação Institucional:** Secções informativas sobre a história da banda ("Quem Somos"), Escola de Música, Órgãos Sociais ("Direção") e contactos.
- **Inscrição Online:** Formulário de candidatura de novos membros/alunos com envio automático de e-mail de confirmação.
- **Área Reservada (Login):** Autenticação segura com verificação de credenciais e redirecionamento de acordo com o perfil de utilizador.
- **Recuperação de Password:** Envio de links temporários por e-mail para reposição ou primeira definição de palavra-passe.

### Perfis e Áreas Reservadas
O sistema possui 4 níveis de privilégios (`cargo_id`):

1. **Administrador (`cargo = 0`):**
   - Gestão de Utilizadores e Sócios (inserção, edição, remoção, foto de perfil, pesquisa multiparâmetro e atribuição de cargos).
   - Aprovação de novas inscrições.
   - Controlo e registo do pagamento de quotas mensais e anuais (com liquidação em cascata e emissão de fichas/recibos de pagamento para impressão).
   - Gestão de Serviços (ensaios, concertos, arruadas e atuações) com controlo de cachet, calendário interativo e controlo de presenças/pagamentos aos músicos (com notificação por e-mail).
   - Arquivo Digital de Partituras (carregamento, edição e eliminação por instrumento musical).
   - Backoffice de personalização da página pública (edição de textos/imagens, criação de novas secções e modo de pré-visualização isolado).

2. **Músico / Sócio (`cargo = 1`):**
   - Home com avisos de aniversários, próximos serviços, resumo de quotas e partituras do instrumento.
   - Acesso e download de partituras da caderneta digital do seu respetivo instrumento musical.
   - Consulta de presenças em tempo real e histórico de atuações/cachets.
   - Consulta do estado das suas quotas de sócio, perfil pessoal e Cartão de Sócio Digital.
   - Calendário geral de eventos e atividades da banda.

3. **Administrador / Músico / Sócio (`cargo = 2`):**
   - Perfil híbrido que conjuga todos os privilégios administrativos com as funcionalidades de músico executante (acesso a partituras, presenças e histórico) e de sócio.

4. **Sócio (`cargo = 3`):**
   - Consulta de dados de associado, perfil pessoal e Cartão de Sócio Digital com indicador de situação de quotas.
   - Histórico e situação de pagamento de quotas.
   - Acesso ao calendário de eventos da associação.

---

## Tecnologias Utilizadas

- **Framework Full-Stack:** Next.js 14 (App Router), React 18, TypeScript
- **Estilos & UI:** Tailwind CSS, Lucide Icons
- **Backend & API:** Node.js REST API Routes (`/api/*`)
- **Base de Dados:** MySQL / MariaDB com pool assíncrono (`mysql2/promise`)
- **Autenticação & Segurança:** Cookies HttpOnly com JWT (`jose`) e hashing de palavras-passe em Bcrypt (`bcryptjs`, compatível com hashes `$2y$` gerados por PHP)
- **E-mails Transacionais:** Nodemailer (SMTP) para confirmação de inscrições, pagamentos e recuperação de palavra-passe

---

## Estrutura do Projeto

```text
banda-de-coimbroes-repo/
├── src/
│   ├── app/
│   │   ├── admin/             # Páginas e componentes da área de Administração
│   │   ├── musicos-socios/    # Páginas da área de Músicos e Sócios
│   │   ├── socios/            # Páginas da área exclusiva de Sócios
│   │   ├── api/               # Rotas REST API (auth, admin, músico, partituras, etc.)
│   │   ├── inscricao/         # Formulário público de inscrição
│   │   ├── esqueceu-password/ # Pedido de recuperação de palavra-passe
│   │   ├── reset-password/    # Redefinição de palavra-passe via token
│   │   ├── HomeClient.tsx     # Portal público interativo (com modo preview)
│   │   └── page.tsx           # Entrada principal (Server Component)
│   ├── components/            # Componentes reutilizáveis (Navbar, DashboardLayout, CartaoSocioCard, ServiceCalendar, etc.)
│   └── lib/                   # Ligação à BD (db.ts), autenticação (auth.ts) e envio de e-mail
├── public/                    # Ficheiros estáticos públicos (imagens, logótipos)
├── assets/                    # Recursos visuais originais
├── admin/                     # Ficheiros legados em PHP (preservados para referência)
├── admin_musico_socio/        # Ficheiros legados em PHP (preservados para referência)
├── musicos_socios/            # Ficheiros legados em PHP (preservados para referência)
├── socios/                    # Ficheiros legados em PHP (preservados para referência)
├── .env.example               # Modelo de variáveis de ambiente
├── package.json               # Dependências e scripts npm
└── README.md                  # Documentação do projeto
```

---

## Como Executar o Projeto (Next.js / TypeScript)

### Pré-requisitos
- **Node.js** versão 18 ou superior (inclui `npm`).
- Servidor **MySQL / MariaDB** ativo (por exemplo, via XAMPP, MAMP ou serviço local) com a base de dados `bd_pap` importada e em execução na porta `3306`.

### 1. Instalar dependências
Na raiz do projeto, execute:
```bash
npm install
```

### 2. Configurar variáveis de ambiente
Copie o ficheiro `.env.example` para `.env.local` e ajuste as credenciais da base de dados MySQL, o segredo JWT e os dados SMTP se necessário:
```bash
cp .env.example .env.local
```

### 3. Correr o projeto em Modo de Desenvolvimento (Recomendado)
Para trabalhar e testar localmente com recarregamento automático:
```bash
npm run dev
```
Após iniciar, abra no navegador: [http://localhost:3000](http://localhost:3000)

### 4. Correr o projeto em Modo de Produção
O comando `npm start` inicia o servidor de produção do Next.js e **requer que a pasta `.next` tenha sido compilada previamente**. Caso execute `npm start` diretamente sem compilar, ocorrerá o erro `Could not find a production build in the '.next' directory`.

Para correr em produção, execute sempre os dois passos por esta ordem:
```bash
npm run build
npm start
```
Após iniciar, abra no navegador: [http://localhost:3000](http://localhost:3000)

---

## Versão Clássica em PHP (Legado)

Os ficheiros originais em PHP encontram-se preservados na raiz e nas respetivas pastas por perfil caso seja necessário consultar ou executar a versão clássica num servidor Apache (XAMPP / MAMP / WampServer) ligado à mesma base de dados `bd_pap` configurada em `config.php`.

---

## Boas Práticas e Segurança

- **Variáveis de Ambiente:** Nunca faça commit do ficheiro `.env.local` nem partilhe palavras-passe de base de dados, chaves JWT ou credenciais SMTP em repositórios públicos.
- **Sessões e Passwords:** As sessões utilizam tokens JWT armazenados em cookies `HttpOnly` e todas as palavras-passe são cifradas com Bcrypt.

---

## Licença e Créditos

Desenvolvido para a **Sociedade Musical 1º de Agosto (Banda de Coimbrões)**.  
Todos os direitos reservados à instituição.

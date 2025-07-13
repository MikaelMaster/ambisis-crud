# 🌿 Ambisis CRUD

Sistema de Gestão Ambiental desenvolvido para gerenciar empresas e suas licenças ambientais. Aplicação construída com as mais modernas tecnologias do ecossistema React/Next.js, oferecendo uma experiência fluida e responsiva em todos os dispositivos.

* Para facilitar os testes e avaliações por parte da Ambisis, fiz deploy no Vercel do projeto: https://ambisis-crud.vercel.app/
* Showcase: https://www.youtube.com/watch?v=DXjcdtEp8ng&ab_channel=Sr.MK
* Mais abaixo também deixei intruções para rodar o projeto no localhost.

## 🚀 Tecnologias e Bibliotecas

### Core
- **[Next.js 15.3.5](https://nextjs.org/)**
- **[React 19](https://react.dev/)**
- **[TypeScript 5](https://www.typescriptlang.org/)**
- **[TailwindCSS 4](https://tailwindcss.com/)**

### Database & ORM
- **[Drizzle ORM](https://orm.drizzle.team/)** - ORM TypeScript-first
- **[MySQL 2](https://github.com/sidorares/node-mysql2)** - Driver MySQL para Node.js
- **[Drizzle Kit](https://orm.drizzle.team/kit-docs/overview)** - CLI para migrações

### UI & Styling
- **[Shadcn UI](https://ui.shadcn.com/)** - Alguns componentes pré-prontos e estilizados
- **[Lucide React](https://lucide.dev/)** - Ícones modernos
- **[next-themes](https://github.com/pacocoursey/next-themes)** - Sistema de temas claro/escuro

### Forms & Validation
- **[React Hook Form](https://react-hook-form.com/)** - Formulários performáticos
- **[Zod](https://zod.dev/)** - Validação de schema TypeScript-first
- **[Hookform Resolvers](https://github.com/react-hook-form/resolvers)** - Integração RHF + Zod

## 📱 Páginas e Funcionalidades

### 🏢 Gestão de Empresas
- **`/`** - Dashboard inicial com listagem de empresas
- **`/company/new`** - Cadastro de nova empresa
- **`/company/[id]`** - Visualização detalhada da empresa e suas licenças
- **`/company/[id]/edit`** - Edição de dados da empresa

### 📄 Gestão de Licenças Ambientais
- **`/licenses/new?companyId=[id]`** - Cadastro de nova licença para empresa
- **`/licenses/[id]`** - Visualização detalhada da licença
- **`/licenses/[id]/edit`** - Edição de dados da licença

### 🎨 Recursos de Interface
- **Design System** completo com componentes reutilizáveis
- **Tema Claro/Escuro** com persistência de preferência
- **Layout 100% Responsivo** otimizado para mobile, tablet e desktop
- **Feedback Visual** com toasts de confirmação e erro
- **Formulários Inteligentes** com validação em tempo real

## 📱 Responsividade Mobile

O projeto foi desenvolvido com **mobile-first approach**, garantindo uma experiência otimizada em todos os dispositivos:

- **Breakpoints Tailwind**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Navegação adaptativa** com diferentes layouts para mobile e desktop
- **Tabelas responsivas** que se transformam em cards em telas menores
- **Formulários otimizados** para touch devices

## 🛠️ Instalação e Execução

### Pré-requisitos
- **Node.js 18+** ([Download](https://nodejs.org/))
- **MySQL 8+** ([Download](https://dev.mysql.com/downloads/))
- **Git** ([Download](https://git-scm.com/))

### 1. Clone o repositório
```bash
git clone https://github.com/MikaelMaster/ambisis-crud.git
cd ambisis-crud
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure o banco de dados MySQL

#### Opção A: Usando as configurações padrão
Certifique-se de que seu MySQL está rodando na porta 3306 com:
- **Host**: 127.0.0.1
- **Port**: 3306  
- **User**: root
- **Password**: 12345
- **Database**: ambisis

#### Opção B: Configurações personalizadas
1. Crie um arquivo `.env.local` na raiz do projeto:
```env
DB_URL="mysql://usuario:senha@localhost:3306/ambisis"
DB_CONNECTION_LIMIT=10
DB_MAX_IDLE=10
```

2. Atualize o arquivo `drizzle.config.ts` com suas credenciais:
```typescript
export default {
    // ... outras configurações
    dbCredentials: {
        host: "seu-host",
        port: sua-porta,
        user: "seu-usuario", 
        password: "sua-senha",
        database: "ambisis"
    }
} satisfies Config
```

### 4. Execute as migrações do banco
```bash
# Gerar migrações (se necessário)
npm run db:generate

# Aplicar migrações
npm run db:migrate

# Ou push direto para desenvolvimento
npm run db:push
```

### 5. Inicie o servidor de desenvolvimento
```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) para ver a aplicação rodando! 🎉

### Scripts Disponíveis

```bash
npm run dev          # Servidor de desenvolvimento com Turbopack
npm run build        # Build de produção
npm run start        # Servidor de produção
npm run lint         # Análise de código
npm run db:generate  # Gerar migrações do banco
npm run db:migrate   # Aplicar migrações
npm run db:push      # Push schema diretamente (dev)
npm run db:studio    # Interface visual do banco (Drizzle Studio)
```

## 🎯 Destaques Técnicos

- **Server Components**: Renderização no servidor para melhor performance
- **App Router**: Roteamento moderno do Next.js 15
- **Type Safety**: 100% tipado com TypeScript e Zod
- **Database Schema**: Relacionamentos bem definidos com constraints
- **Error Handling**: Tratamento robusto de erros em todas as camadas
- **Performance**: Otimizações de bundle e carregamento
- **SEO Ready**: Metadata dinâmica e estrutura semântica

## 👨‍💻 Desenvolvedor

**Mikael Thiede**
- GitHub: [@MikaelMaster](https://github.com/MikaelMaster)

---

> 💡 **Desenvolvi esse projeto para meu processo seletivo na Ambisis**: https://ambisis.com.br/

# ai-chat-nextjs

A real-time AI chat application built with Next.js 16, streaming responses powered by **Groq (Llama 3.3 70B)**, and **PostgreSQL** persistence via Drizzle ORM.

## Stack

- **Next.js 16** — App Router, API Routes
- **Groq API** — Llama 3.3 70B, free tier, streaming
- **PostgreSQL** — via Docker, persisted with Drizzle ORM
- **React Query** — chat history with infinite scroll
- **react-hook-form + yup** — form validation
- **Tailwind CSS v4** — styling
- **Lucide React** — icons
- **react-markdown** — renders AI responses as markdown

## Prerequisites

- Node.js 18+
- Docker

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Create a `.env.local` file in the root:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/chatdb
GROQ_API_KEY=your_groq_api_key_here
```

Get a free Groq API key at [console.groq.com](https://console.groq.com).

### 3. Start the database

```bash
docker compose up -d
```

This starts a PostgreSQL container and auto-runs `schema.sql` to create the tables.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database commands

```bash
docker compose up -d       # start database
docker compose down        # stop database
docker compose down -v     # stop and delete all data
docker compose logs db     # view database logs
npm run db:push            # push schema changes via Drizzle Kit
```

## Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   ├── chats/
│   │   └── history/
│   └── chat/
│       ├── page.tsx
│       └── components/
├── lib/
│   ├── db.ts
│   ├── schema.ts
│   ├── queries.ts
│   └── utils.ts
├── features/
│   ├── chat/
│       ├── components/
│           ├── ChatHeader.tsx
│           ├── MessageList.tsx
│           ├── ChatInput.tsx
│           └── HistorySidebar.tsx
│       └── index.ts
|       ├── hooks/
│           ├── useStreamingChat.ts
│           └── useHistory.ts
└── types/
    └── chat.ts
```

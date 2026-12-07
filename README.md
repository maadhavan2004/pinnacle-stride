# PinnacleStride Platform

> **Build Beyond. Stride Ahead.**  
> A product-building technology startup that also delivers custom digital solutions to businesses.

---

## 🏛 System Architecture Overview

This monorepo houses the complete public website, admin operations portal, shared TypeScript packages, and backend REST API for **PinnacleStride**.

```
pinnacle-stride/
├─ apps/
│  ├─ web/              # Vite + React + TypeScript + Tailwind CSS + Redux Toolkit
│  └─ api/              # Standalone Fastify REST API (/api/v1) + Drizzle ORM + SQLite
├─ packages/
│  ├─ ui/               # Shared Design System tokens, Logo, buttons, & accessible primitives
│  ├─ schemas/          # Shared Zod schemas & TypeScript type contracts
│  └─ content/          # Structured services, delivery stages, team profiles, & legal docs
├─ infra/
│  └─ caddy/            # Caddyfile reverse-proxy with automated TLS & HTTP/3
└─ docs/                # Architecture Decision Records (ADRs) & specifications
```

---

## 🚀 Quickstart & Local Development

### Prerequisites
- **Node.js**: v22 LTS or newer
- **npm**: v10+ (bundled with Node.js)

### 1. Install Workspace Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
```

### 3. Push SQLite Schema & Seed Database
```bash
npm run db:push
npm run db:seed
```

### 4. Launch Development Servers
```bash
npm run dev
```

- **Public Marketing Website**: [http://localhost:3000](http://localhost:3000)
- **Admin Operations Portal**: [http://localhost:3000/admin](http://localhost:3000/admin)
- **Backend API & Swagger Docs**: [http://localhost:4000/api/docs](http://localhost:4000/api/docs)

---

## 🛡 Security & Privacy Principles
- **No Third-Party Tracking**: Cookieless privacy-conscious metrics.
- **Honeypot & Rate Limiting**: Protection on public contact endpoints.
- **Data Minimisation**: Compliance with India's DPDP Act and international privacy frameworks.
- **Strict Type Safety**: Shared Zod schemas between client forms and backend DTOs.
- **WCAG 2.2 Level AA**: Keyboard operability, visible focus indicators, and accessible contrast.

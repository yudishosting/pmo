# 🔗 BioLink App

Personal bio link platform — multi-user, dengan dashboard, analytics, dan custom page.

## Tech Stack

- **Next.js 14** (App Router + TypeScript)
- **Neon** (PostgreSQL serverless)
- **Prisma** ORM
- **NextAuth.js** (Google + GitHub login)
- **Tailwind CSS** + Framer Motion
- **Cloudinary** (upload foto)
- **Vercel** (deploy)

---

## 🚀 Setup

### 1. Clone & Install

```bash
git clone <repo>
cd biolink-app
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env.local
```

Isi semua variabel di `.env.local` (lihat section di bawah).

### 3. Setup Neon Database

1. Buat akun di [neon.tech](https://neon.tech)
2. Buat project baru
3. Copy **Connection String** → paste ke `DATABASE_URL` di `.env.local`

### 4. Setup Prisma

```bash
npx prisma generate
npx prisma db push
```

### 5. Setup NextAuth

1. Buat Google OAuth di [console.cloud.google.com](https://console.cloud.google.com)
2. Buat GitHub OAuth di [github.com/settings/developers](https://github.com/settings/developers)
3. Generate secret: `openssl rand -base64 32`

### 6. Setup Cloudinary

1. Buat akun di [cloudinary.com](https://cloudinary.com)
2. Copy Cloud Name, API Key, API Secret

### 7. Jalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

---

## 🌍 Deploy ke Vercel

```bash
npm install -g vercel
vercel
```

Set semua env variables di Vercel Dashboard.

---

## 📁 Struktur Project

```
src/
├── app/
│   ├── [username]/         → Public bio page
│   ├── auth/               → Login page
│   ├── dashboard/          → User dashboard
│   ├── admin/              → Admin panel
│   └── api/                → API routes
├── components/
│   ├── bio/                → Komponen bio page
│   ├── dashboard/          → Komponen dashboard
│   └── ui/                 → Shared UI components
├── lib/
│   ├── prisma.ts           → Prisma client
│   ├── auth.ts             → NextAuth config
│   └── cloudinary.ts       → Upload helper
└── prisma/
    └── schema.prisma       → Database schema
```

---

## 🗄️ Database Schema

- **User** → akun login
- **Profile** → data bio (nama, bio, avatar, tema)
- **Link** → daftar link per user
- **PageView** → analytics view per hari
- **LinkClick** → analytics klik per link

---

## 👤 Roles

- `USER` → bisa edit profil & links sendiri
- `ADMIN` → akses semua user + analytics global

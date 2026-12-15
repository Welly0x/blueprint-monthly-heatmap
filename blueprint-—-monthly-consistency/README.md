# BLUEPRINT — Monthly Consistency Tracker

A minimalist, strictly monochrome monthly daily-performance tracker designed to be embedded cleanly inside **THE BLUEPRINT 2.0** Notion dashboard.

## Features

- **Monochrome Architectural UI**: Pure black, charcoal, dark gray, medium gray, and white palette with dark mode as the default and only theme.
- **Monday-to-Sunday Calendar Heatmap**: Square clickable cells starting in December 2026 and supporting all future months and years (including leap years).
- **Three Performance Levels**:
  - **Great Day** — White square (`1.0×` weight)
  - **Average Day** — Medium gray square (`0.5×` weight)
  - **No Progress** — Dark gray square (`0.0×` weight)
  - **Unrecorded** — Almost black square (excluded from consistency percentage)
- **Live Monthly Statistics**:
  - Great Days, Average Days, and No Progress counts
  - Recorded days out of total days in the month
  - Current consecutive recorded day streak
  - **Consistency %**: `((Great × 1 + Average × 0.5) ÷ Recorded Days) × 100`
- **Dual Persistence**:
  - **Supabase Mode**: Private per-user records protected by Supabase Authentication and PostgreSQL Row Level Security (RLS).
  - **Demo Mode**: Automatic local fallback using browser `localStorage` when Supabase environment variables are not configured.
- **Notion Embed Ready**: Compact responsive container without unnecessary page margins or external navigation.

---

## 1. Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (optional for Demo Mode):
   ```bash
   cp .env.example .env
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are left blank, the application runs automatically in **DEMO MODE** using browser `localStorage`.

---

## 2. Supabase Setup & Security

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run the complete script in [`supabase/schema.sql`](./supabase/schema.sql). This creates:
   - The `public.daily_performance` table (`id`, `user_id`, `date`, `performance_level`, `created_at`, `updated_at`)
   - A `UNIQUE (user_id, date)` constraint
   - Automatic `updated_at` timestamp trigger
   - Row Level Security (`ENABLE ROW LEVEL SECURITY`) with strict `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies scoped to `auth.uid() = user_id`
3. In **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
4. In **Authentication → Providers**, ensure **Email** authentication is enabled. Under **Authentication → URL Configuration**, add your local URL and production GitHub Pages URL to **Redirect URLs**.

> **Security Note**: Never place your Supabase `service_role` key anywhere in frontend code, `.env` `VITE_*` variables, or GitHub Actions secrets for a static site. Only the public `anon` key belongs in the browser; Row Level Security enforces per-user data isolation.

---

## 3. Deploying to GitHub Pages

This repository includes a ready-to-use GitHub Actions workflow at [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

1. Push this project to a GitHub repository.
2. In your GitHub repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. *(Optional, for Supabase sync)* Go to **Settings → Secrets and variables → Actions** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Update `VITE_BASE_PATH` in `.github/workflows/deploy.yml` if needed (the workflow automatically sets `VITE_BASE_PATH=/${{ github.event.repository.name }}/` for project sites; set it to `/` if using a custom domain or `<username>.github.io` root repository).
5. Push to the `main` branch to build and publish automatically.

---

## 4. Embedding in Notion (`THE BLUEPRINT 2.0`)

1. Copy your deployed GitHub Pages URL (e.g. `https://your-username.github.io/blueprint-consistency/`).
2. Inside your **THE BLUEPRINT 2.0** Notion page, type `/embed` and press **Enter**.
3. Paste the URL and click **Embed link**.
4. Resize the Notion embed block vertically so the calendar and statistics fit cleanly without internal scrolling.

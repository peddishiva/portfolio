# Shiva Peddi — Portfolio

A high-performance developer portfolio showcasing applied AI/ML systems, NLP pipelines, and full-stack engineering projects. Built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Supabase**.

---

## ✨ Features

- **Editorial Minimalist Aesthetic**: High-contrast typography, refined monochromatic palettes, and subtle micro-interactions.
- **Dynamic Dark / Light Themes**: Instant theme switching with system detection and persistence via `localStorage`.
- **Interactive Component Design**:
  - **Hero Section**: Typographic surname hover effect and live status badge.
  - **Status Strip**: Live availability and current operational focus.
  - **Toolkit Matrix**: Categorized technical proficiencies (AI/ML, Web Systems, Developer Tooling).
  - **Projects Showcase**: Detailed project architectures, key metrics, technical specifications, and repository links.
  - **Experience & Leadership Timelines**: Structured academic, professional, and community contributions.
  - **Achievements & Certifications**: Credential verifications and milestones.
  - **Interactive Contact**: Built-in contact form and quick communication links.
- **Dynamic Content & Admin Portal**:
  - Full-featured administrative console under `/admin/dashboard` to manage projects, skills, credentials, experience, and system status.
  - Protected database access backed by Supabase with Row Level Security (RLS).
  - Dual-layer server security via Next.js Edge Middleware and server-side authorization helpers.
- **Fully Responsive & Accessible**: Optimized for desktop, tablet, and mobile displays with semantic HTML.
- **Type-Safe**: End-to-end TypeScript architecture with strict compile checks.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router) |
| **Frontend Library** | [React 19](https://react.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) with PostCSS |
| **Motion & Animation** | [Motion](https://motion.dev/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Database & Auth** | [Supabase](https://supabase.com/) (PostgreSQL, Supabase SSR, Row Level Security) |

---

## 📁 Project Structure

```text
portfolio/
├── public/                      # Static assets, icons, and favicons
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── (public)/...         # Public portfolio homepage and root layout
│   │   ├── admin/               # Admin portal routes
│   │   │   ├── (dashboard)/     # Authenticated dashboard layouts & management views
│   │   │   │   ├── dashboard/   # System overview and database readiness
│   │   │   │   ├── projects/    # Project showcase editor
│   │   │   │   ├── skills/      # Toolkit & technologies editor
│   │   │   │   └── ...          # Experience, education, credentials managers
│   │   │   └── login/           # Admin authentication login view
│   │   └── api/                 # Next.js Server Route Handlers
│   │       ├── admin/status/    # Protected system & database readiness API
│   │       └── auth/signout/    # Session termination endpoint
│   ├── components/              # UI components (Hero, Navbar, Projects, etc.)
│   ├── context/                 # Application contexts (ThemeContext)
│   ├── data/                    # Static portfolio data fallback and schema contracts
│   ├── lib/                     # Supabase clients (browser/server), auth, data normalizers
│   ├── types/                   # TypeScript data models and database types
│   ├── index.css                # Global styles and Tailwind CSS v4 theme variables
│   └── middleware.ts            # Edge middleware for session refresh & route protection
├── supabase/
│   └── migrations/              # PostgreSQL schema definitions and RLS policies
├── next.config.mjs              # Next.js configuration
├── postcss.config.mjs           # PostCSS configuration for Tailwind CSS v4
├── tsconfig.json                # TypeScript compiler configuration
└── package.json                 # Project scripts and dependencies
```

---

## 🔐 Environment Configuration

Create a `.env.local` file in the root directory based on `.env.example`:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Server-only secret key (never expose to client)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

- **`NEXT_PUBLIC_SUPABASE_URL`**: Public URL of your Supabase project.
- **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**: Client anon key for authenticated user sessions and public queries.
- **`SUPABASE_SERVICE_ROLE_KEY`**: Server-only privileged key used exclusively in backend environments.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18.17+ or 20+ recommended)
- [npm](https://www.npmjs.com/)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/peddishiva/portfolio.git
   cd portfolio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on port 3000 |
| `npm run build` | Builds the application for production |
| `npm run start` | Runs the built production server on port 3000 |
| `npm run preview` | Alias for `npm run start` |
| `npm run lint` | Runs type checking via `tsc --noEmit` |
| `npm run clean` | Cleans build cache directories (`.next`, `dist`, `server.js`) |

---

## 🚢 Deployment

The portfolio is designed for deployment on [Vercel](https://vercel.com/) or any platform supporting Next.js 15 Server-Side Rendering:

1. Push your repository to GitHub.
2. Import the project into Vercel (framework preset: **Next.js**).
3. Configure the environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) in the project settings.
4. Deploy.

---

## 📬 Contact & Links

- **GitHub**: [@peddishiva](https://github.com/peddishiva)
- **LinkedIn**: [Shiva Peddi](https://linkedin.com/in/peddishiva)
- **Email**: [peddishiva63@gmail.com](mailto:peddishiva63@gmail.com)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

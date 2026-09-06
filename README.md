# Shiva Peddi — Portfolio

A modern, high-performance developer portfolio showcasing applied AI/ML systems, NLP pipelines, and full-stack engineering projects. Built with React 19, TypeScript, Vite, and Tailwind CSS v4.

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
- **Fully Responsive**: Optimized for desktop, tablet, and mobile displays.
- **Type-Safe**: End-to-end TypeScript architecture with strict checks.

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Frontend Framework** | [React 19](https://react.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) |
| **Motion & Animation** | [Motion](https://motion.dev/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Build Tool & Bundler** | [Vite 6](https://vite.dev/) |

---

## 📁 Project Structure

```text
portfolio/
├── public/              # Static assets and icons
├── src/
│   ├── components/      # UI components (Hero, Navbar, Projects, etc.)
│   ├── context/         # Theme context and state management
│   ├── data/            # Centralized portfolio data and content
│   ├── types.ts         # TypeScript interfaces and data contracts
│   ├── App.tsx          # Root application component
│   ├── index.css        # Global CSS, theme variables, and utility classes
│   └── main.tsx         # Application entry point
├── index.html           # HTML template with typography and SEO metadata
├── package.json         # Project metadata and dependencies
├── tsconfig.json        # TypeScript compiler configuration
└── vite.config.ts       # Vite build and plugin configuration
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18+ recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/) / [pnpm](https://pnpm.io/)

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

4. Open [http://localhost:3000](http://localhost:3000) in your browser to view the portfolio.

---

## 📦 Build & Deployment

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

The compiled assets will be located in the `dist/` directory, ready to be deployed to Vercel, Netlify, GitHub Pages, or any static hosting platform.

---

## 📬 Contact & Links

- **GitHub**: [@peddishiva](https://github.com/peddishiva)
- **LinkedIn**: [Shiva Peddi](https://linkedin.com/in/peddishiva)
- **Email**: [peddishiva63@gmail.com](mailto:peddishiva63@gmail.com)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

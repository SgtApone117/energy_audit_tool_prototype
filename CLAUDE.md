# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build and Development Commands

- `npm run dev` - Start development server with hot reload
- `npm run build` - Create production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Architecture

This is a Next.js 16 application using the App Router pattern with React 19 and TypeScript.

**Stack:**
- Next.js 16 with App Router (file-based routing in `/app`)
- React 19
- TypeScript (strict mode)
- TailwindCSS v4 for styling

**Key directories:**
- `/app` - Pages and layouts using Next.js App Router conventions
- `/public` - Static assets

**Path aliases:** `@/*` maps to the project root for imports.

## Conventions

- All components are functional React components with TypeScript
- Styling uses Tailwind CSS utility classes exclusively
- Uses `next/font` for font optimization (Geist font family)
- Uses `next/image` for image optimization
- Dark mode support via Tailwind media queries

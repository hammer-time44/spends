# Spends

A fast, private, mobile-first expense tracker. Log a spend in a few taps and see where the money goes.

## Features

- Keypad entry with one-tap frequent items
- Custom categories and quick items
- Totals, averages, needs share and category breakdown
- Month-by-month comparison against an adjustable monthly cap (₹3,000 by default)
- Data stays in your browser (`localStorage`)

## Install as an app

Open the deployed site on your phone. In Chrome, tap ⋮ and then **Install app**. On iPhone, use Safari’s **Share** and then **Add to Home Screen**. It works offline after the first load.

## Stack

React, TypeScript, Vite

## Quick start

```bash
npm install
npm run dev
```

`npm run build` type-checks and outputs a static site to `dist/`.

## Structure

```
src/
├── components/   screens and UI pieces
├── hooks/        persisted state
├── lib/          stats, formatting, storage
├── styles/       global CSS
├── App.tsx       tabs and layout
└── types.ts      shared types
```

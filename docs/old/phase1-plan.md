# Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A phone-first tracker with manual logging that can be used for a week.

**Architecture:** A static single-page React app. All data is in local storage behind `src/store.ts`; screens never touch storage directly.

**Tech Stack:** React, TypeScript, Vite, Vitest. Charts are hand-written SVG.

**Spec:** [phase 1 design](../specs/2027-01-01-phase1-design.md)

## Global Constraints
- Design for phones first (360-430 px wide); no laptop layout in this phase.
- Logging must take few taps.
- Never invent calorie or protein values.
- Usage counts carry no log contents.

## Review Focus
- A broken or foreign backup file: rejected with a message, existing data untouched.
- Blank, negative or non-numeric amounts: cannot be saved.
- An entry made near midnight: counted on the local date, not the UTC date.
- A day or chart with no data: shows an empty state.
- Storage full or blocked (private browsing): the failure is shown, not silent.

### Task 1: Clickable screens with sample data
**Files:** Create `src/App.tsx`, `src/screens/{Today,Log,Food,Workouts,Progress,Settings}.tsx`, `src/sample.ts`, `src/types.ts`, `src/styles.css`
**Produces:** `Food {id, date, meal, name, kcal, protein, updatedAt}`, `SetEntry {id, date, exercise, kg, reps, updatedAt}`, `Weight {id, date, kg, updatedAt}`, `Targets {kcal, protein}`, `Data {foods, sets, weights, targets}`
- [ ] Set up Vite with React and TypeScript
- [ ] Build the six screens against `sample.ts`
- [ ] Check at 375 px wide: no sideways scroll, no console errors
- [ ] You try them and we adjust
- [ ] Commit

### Task 2: Real saving
**Files:** Create `src/store.ts`, `src/store.test.ts`; modify the screens
**Produces:** `load(): Data`, `save(data: Data): void`, `today(now?: Date): string`
- [ ] Tests: save then load returns the same data; empty storage returns empty lists and default targets; `today(new Date(2027,0,1,23,59))` is `"2027-01-01"`
- [ ] Add, edit and delete for foods, sets, weights and targets; reject blank or negative amounts; show save failures
- [ ] Commit

### Task 3: Progress charts
**Files:** Create `src/stats.ts`, `src/stats.test.ts`, `src/Chart.tsx`
**Produces:** `dailyKcal(data: Data): {date: string, value: number}[]`, `dailyVolume(data: Data)` (same shape, sum of kg × reps)
- [ ] Tests: two foods on one day sum; 3 sets of 10 at 50 kg give 1500; no data gives `[]`
- [ ] Charts for intake against target, body weight, volume, with empty states
- [ ] Commit

### Task 4: Backup
**Files:** Create `src/backup.ts`, `src/backup.test.ts`; modify `Settings.tsx`
**Produces:** `exportJson(data: Data): string`, `parseBackup(text: string): Data` (throws on invalid)
- [ ] Tests: export then parse round-trips; `"{}"`, `"not json"` and negative kcal all throw
- [ ] Export, import (confirm before replacing) and delete all data
- [ ] Commit

### Task 5: Publish
**Files:** Create `public/manifest.webmanifest`, `public/icon.svg`, `.github/workflows/deploy.yml`; modify `vite.config.ts`, `index.html`
- [ ] Installable and offline with `vite-plugin-pwa`
- [ ] GoatCounter snippet (needs your GoatCounter account)
- [ ] Deploy to GitHub Pages (ask before creating the public repo and pushing)
- [ ] Check install and offline use on your phone

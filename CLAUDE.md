# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## Project

**ATS Resume Builder** — full-stack MERN application.  
Users upload a PDF CV, auto-extract all sections, edit each section via a rich text editor, and download an ATS-optimised PDF.

Folder names: `backend/` (Express API) and `frontend/` (React + Vite).

---

## After Every Feature Change

Run all four checks before reporting the task as done. Fix all errors first — do not skip or defer.

```bash
# 1. Backend — TypeScript compile
cd backend && npm run build

# 2. Backend — lint
cd backend && npm run lint

# 3. Frontend — full build (tsc + Vite bundle)
cd frontend && npm run build

# 4. Frontend — lint
cd frontend && npm run lint
```

If lint errors are auto-fixable, run `npm run lint:fix` first, then re-check.  
Only report the task complete when all four pass with zero errors.

> `npm run dev` is a long-running process — never use it as a build check. `npm run build` catches everything.

**Port conflict (`EADDRINUSE :5000`):**
```powershell
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000 -State Listen).OwningProcess -Force
```

---

## Dev Commands

**Frontend** (port 3000):
```bash
cd frontend
npm run dev        # Vite dev server with HMR
npm run build      # tsc + vite build
npm run preview    # preview production build
npm run lint       # ESLint check
npm run lint:fix   # ESLint auto-fix
```

**Backend** (port 5000):
```bash
cd backend
npm run dev        # nodemon watching src/
npm run build      # tsc → dist/
npm start          # node dist/app.js
npm run lint
npm run lint:fix
```

---

## Architecture Overview

### Backend (`backend/src/`)

MVC pattern — Express 5 + Mongoose + TypeScript:

- `app.ts` — Express setup, middleware, route mounting, MongoDB connect, server listen
- `routes/resumeRoutes.ts` — All 7 resume endpoints
- `controllers/resumeController.ts` — Route handlers; all wrapped with `asyncHandler()`
- `models/Resume.model.ts` — Mongoose schema named `<Entity>.model.ts`
- `middleware/multerConfig.ts` — Multer memory storage, PDF-only filter
- `middleware/errorHandler.ts` — Global error handler; reads `AppError.statusCode`
- `utils/AppError.ts` — Custom operational error class; use instead of throwing plain errors
- `utils/asyncHandler.ts` — Wraps async handlers to forward errors to global handler
- `services/` — One file per concern: `cloudinaryService.ts`, `pdfParserService.ts`, `pdfGeneratorService.ts`
- `types/resume.types.ts` — All shared TypeScript interfaces

**API response shape:**
```ts
// Success
res.status(200).json({ success: true, data: T });
// Error (handled by errorHandler middleware)
next(new AppError('message', statusCode));
```

**Error pattern — always use AppError + asyncHandler:**
```ts
// ✅ Correct
export const getById = asyncHandler(async (req, res, next) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) return next(new AppError('Resume not found', 404));
  res.json({ success: true, data: resume });
});

// ❌ Wrong — do not use try/catch in controllers
```

### Frontend (`frontend/src/`)

React 19 + React Router 7 + Material UI v9 + TanStack Query v5:

- `App.tsx` — All routes; page components loaded with `React.lazy()`
- `api/resumeApi.ts` — Axios instance; base URL from `VITE_API_URL`
- `hooks/useResume.ts` — TanStack Query hooks (`useResume`, `useResumes`, `useUpdateSection`, `useDeleteResume`)
- `pages/` — `HomePage`, `ResumeEditorPage`, `PreviewPage` — no props, plain arrow functions
- `components/editors/` — One component per CV section; all accept typed props via `FC<NamedInterface>`
- `components/layout/` — `Sidebar`, `PageWrapper`
- `components/shared/` — `RichTextEditor`, `SnackbarAlert`, `ConfirmDialog`
- `types/resume.ts` — All shared TypeScript interfaces (mirrors server types)
- `theme.ts` — MUI theme customisation

**Path alias:** `@` maps to `src/`. Always use `@/` for imports — never relative `../../`.
```ts
// ✅ Correct
import RichTextEditor from '@/components/shared/RichTextEditor';
// ❌ Wrong
import RichTextEditor from '../../components/shared/RichTextEditor';
```

---

## Key Conventions

### File size
**1000 lines max per file.** If a file exceeds this, split into focused modules and re-export from an index file.

### React component typing

**Components WITH props** — declare a named `interface` and type as `FC<InterfaceName>`:
```tsx
import { FC } from 'react';

interface PersonalInfoEditorProps {
  data: PersonalInfo;
  onSave: (data: PersonalInfo) => Promise<void>;
}

const PersonalInfoEditor: FC<PersonalInfoEditorProps> = ({ data, onSave }) => {
  // ...
};

export default PersonalInfoEditor;
```

**Components WITHOUT props** — plain arrow function, no `FC` annotation:
```tsx
const HomePage = () => {
  // ...
};

export default HomePage;
```

- Never use inline prop types (`({ name }: { name: string }) => ...`)
- Never name a props interface just `Props` — always prefix with the component name
- Never use `export default function ComponentName()` — always use `const` arrow functions

### MUI v9 Grid rules
- Grid items use `size={{ xs: 12, sm: 6 }}` — no `item`/`xs`/`sm` props
- Grid container alignment goes in `sx={{ alignItems: 'center' }}` — not a direct prop
- `Typography` font weight via `sx={{ fontWeight: 700 }}` — not a direct prop
- `ListItemText` slot props via `slotProps={{ primary: { style: {...} } }}`

### Backend utilities
- Always throw `new AppError(message, statusCode)` — never `new Error()`
- Always wrap async controllers with `asyncHandler()` — never use try/catch in controllers
- The global `errorHandler` middleware catches everything forwarded via `next()`

### Naming
- Backend models: `PascalCase.model.ts`
- Backend controllers: `camelCase.controller.ts`
- Backend services: `camelCase.service.ts` or `camelCaseService.ts`
- Frontend components: `PascalCase.tsx`
- Frontend hooks: `useXxx.ts`

### ESLint rules enforced
- `no-console` (warn) — use structured logging or remove before commit
- `@typescript-eslint/no-explicit-any` (warn)
- No unused imports

---

## Environment Variables

**Backend** — copy `backend/.env.example`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ats-resume
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLIENT_URL=http://localhost:3000
```

**Frontend** — `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

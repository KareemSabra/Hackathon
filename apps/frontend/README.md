# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Project structure

The app follows a modular monolith layout: routes in `src/app` are thin and delegate to feature modules in `src/features`.

```
src/features/auth
  components/   register, verification, set password and login UI
  hooks/        useDepartments, useRegister, useVerifyLink, useSetPassword, useLogin, useAuthSession
  services/     API calls and session storage
  types/        TypeScript types and zod schemas
  locales/      en.json / ar.json messages of the feature
  index.ts      public API of the feature
```

## Localization and theme

- Translations use [next-intl](https://next-intl.dev) without locale URLs: the language is stored in the `NEXT_LOCALE` cookie (first visit follows the browser language) and `<html lang dir>` is set on the server, so Arabic renders right to left.
- Shared messages live in `src/i18n/messages/{en,ar}.json`; each feature owns its messages in `src/features/<feature>/locales` and they are merged in `src/i18n/messages.ts`. English is the source of truth and the compiler fails when Arabic misses a key. To add a language, add it to `src/i18n/config.ts` and create its message files.
- The backend returns its messages in the language sent in `Accept-Language`, which the API client sets from the active language.
- The language switcher and the light/dark toggle (`src/components/app-toolbar.tsx`) are shown on every page. Pressing `d` also toggles the theme.

Set `NEXT_PUBLIC_API_URL` to change the API base URL (default `http://localhost:3000/api/v1/dashboard`).

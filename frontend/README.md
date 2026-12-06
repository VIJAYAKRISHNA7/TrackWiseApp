# Personal AI frontend

## Local development

```powershell
npm install
npm run dev
```

The Vite app runs at `http://localhost:5173`. Copy `.env.example` to `.env.local` to override the API base URL.

## Structure

- `src/app/routes.jsx` registers all application routes.
- `src/app/navigation.jsx` defines desktop groups and the mobile tab bar.
- `src/config/endpoints.js` is the frontend API path registry.
- `src/config/postActions.js` defines the module API operations.
- `src/pages/` contains separately formatted screen modules for Workspace, Daily Management, Personal Growth, Intelligence, Communication, and Preferences; `ScreenKit.jsx` holds shared screen primitives.
- `src/styles/` contains shared tokens, shell styling, responsive rules, and screen styling.

The current screens are a visual preview. Sample tasks and progress values are identified as preview content. Authentication and durable API data are not connected yet.

Run `npm run format` to format source or `npm run format:check` to check formatting.

# Frontend Architecture

## Ownership Rules

- `app/` owns routing and runtime config.
- `services/` owns HTTP calls. Components should not hardcode API hosts.
- `hooks/` owns reusable async and stateful logic.
- `constants/` owns static UI option lists that are not business records.
- `features/*/pages/` owns routed pages.
- `components/*/` owns reusable UI sections and presentational components.
- `utils/` owns pure formatting, URL, and filtering helpers.
- `styles/` owns global, page, and component styles.

## Refactor Direction

New work should avoid adding API calls directly to JSX files. Add or reuse a
service function, then call it from a hook or page container. Route components
should orchestrate data and pass props into smaller presentational components.

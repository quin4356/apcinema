# APCinema

Cinema management suite built with SAP CAP (Node.js) and SAPUI5.
Project for the course ERP Applications, AP Hogeschool 2026-2027.

## Installation

```
npm install
cds watch
```

Open <http://localhost:4004> in your browser.

## Project structure

| Folder | Purpose |
|--------|---------|
| `app/` | SAPUI5 and Fiori Elements apps |
| `db/`  | Domain model and seed data |
| `srv/` | Services and handlers |
| `test/http/` | HTTP tests per service (success and error cases) |

## Apps

| App | URL |
|-----|-----|
| Movie Management | <http://localhost:4004/movies/webapp/index.html> |
| Order Management | <http://localhost:4004/orders/webapp/index.html> |
| Screening Planning | <http://localhost:4004/planning/webapp/index.html> |
| Box Office Leaderboard | <http://localhost:4004/leaderboard/webapp/index.html> |
| Code Lists (extension, Manager only) | <http://localhost:4004/admin/webapp/index.html> |

## Extensions

| App | Extension |
|-----|-----------|
| Screening Planning | One color per genre with a legend; a warning icon when fewer than 10 seats are free |
| Movie Management | Filter by age rating |
| Order Management | Pay a draft order with the `pay` action (409 if already paid) |
| Code Lists | Fiori Elements app to maintain genres, languages, age ratings and ticket types |

## Mocked users

| User | Password | Role | Rights |
|------|----------|------|--------|
| `manager` | `manager` | Manager | Everything |
| `cashier` | `cashier` | Cashier | Orders and reviews; no new movies or screenings and no code lists (403) |
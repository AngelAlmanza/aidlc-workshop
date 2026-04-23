# Unit of Work Dependencies — Ideation Portal

## Dependency Matrix

| Unit | Depends On | Depended By |
|---|---|---|
| Unit 0: Database Foundation | — | Unit 1, Unit 2, Unit 3 |
| Unit 1: Auth, Users, Admin | Unit 0 | Unit 2, Unit 3, Unit 5 |
| Unit 2: Campaigns, Ideas, Categories | Unit 0, Unit 1 | Unit 3, Unit 5 |
| Unit 3: Evaluation, Dashboard, Analytics, Recognition | Unit 0, Unit 1, Unit 2 | Unit 5 |
| Unit 4: Frontend — UI Design and Layout | — | Unit 5 |
| Unit 5: Frontend — Functionality and Integration | Unit 1, Unit 2, Unit 3, Unit 4 | — |

## Execution Order

```
Unit 0 (Database Foundation)
  |
  v
Unit 1 (Auth, Users, Admin)          Unit 4 (Frontend — UI Design)
  |                                     |
  v                                     |
Unit 2 (Campaigns, Ideas, Categories)   |
  |                                     |
  v                                     |
Unit 3 (Evaluation, Dashboard, etc.)    |
  |                                     |
  +------------------+------------------+
                     |
                     v
          Unit 5 (Frontend — Functionality)
```

Units 0→1→2→3 are sequential (backend). Unit 4 (frontend UI) can be developed in parallel with backend units since it uses mock data. Unit 5 (frontend functionality) requires all backend units and Unit 4 to be complete.

## Shared Resources

| Resource | Owner Unit | Consumers |
|---|---|---|
| Prisma schema + migrations | Unit 0 (initial), then evolves per unit | All backend units |
| CommonModule (guards, pipes, filters, logging) | Unit 0 (scaffolding) + Unit 1 (RBAC guards) | Unit 2, Unit 3 |
| Auth guards + session validation | Unit 1 | Unit 2, Unit 3 |
| User context (current user from session) | Unit 1 | Unit 2, Unit 3 |
| Campaign status validation | Unit 2 | Unit 3 |
| Idea data access | Unit 2 | Unit 3 |
| Backend API endpoints | Unit 1, Unit 2, Unit 3 | Unit 4 |
| Common TypeScript interfaces (ApiResponse, etc.) | Unit 0 (backend) / Unit 4 (frontend) | All |

## Schema Evolution Strategy

- **Unit 0**: Creates the full initial schema covering all entities
- **Unit 1–3**: May add indexes, constraints, or minor schema adjustments as needed during implementation
- Schema changes in later units use incremental Prisma migrations
- No breaking changes to existing tables — only additive modifications

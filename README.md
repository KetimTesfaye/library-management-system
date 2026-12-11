Library Management System

Data layer for the library book catalog using Prisma and PostgreSQL.

Schema Decisions

`Book` references `Genre` through a `genreId` foreign key (`@relation(fields: [genreId], references: [id], onDelete: Restrict)`) rather than embedding genre fields inside each book record:

- Single source of truth: Updating a genre name or description changes one `Genre` row instead of updating every book row in that category.
  -Referential integrity: Foreign keys prevent invalid or inconsistent genre labels across catalog entries and block deleting a genre that still has books assigned.
- Efficient filtering & counts: Querying books by `genreId` or aggregating book counts per genre uses indexed relational keys cleanly.

Prisma vs. Document Database (Stretch Note)
Unlike a document database—where embedding nested arrays or objects directly inside a single document is often favored for one-shot reads—Prisma requires explicit relational modeling up front. Both sides of a relation (`Book.genre` and `Genre.books`) are declared in the schema, constraints are enforced in PostgreSQL migrations, and cross-entity data like `Review` linking `Book` and `User` is queried via relational joins/includes rather than duplicated subdocuments.

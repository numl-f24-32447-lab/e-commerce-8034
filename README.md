# e-commerce-8034

A small API for registering users with PostgreSQL.

## Run it

Set `DATABASE_URL` to a PostgreSQL connection string, then run:

```sh
npm install
npm start
```

The API creates the `users` table when it starts. Register a user with:

```sh
curl -X POST http://localhost:3000/users \
  -H "content-type: application/json" \
  -d '{"name":"Sam","email":"sam@example.com","password":"my-password-123"}'
```

The password must be at least 8 characters and is stored as a hash.

## Run the integration test

Point `DATABASE_URL` at a PostgreSQL database where the test user can create
tables, then run:

```sh
npm test
```

The test calls the real HTTP endpoint, checks the saved database row, and
removes its own test user when it finishes.
# jiraffe

A web app of planning poker game for user story grooming and estimation

- `client`: React, TypeScript, Vite, Material UI, Redux Toolkit, Socket.IO client
- `server`: Express, TypeScript, TypeORM, PostgreSQL, JWT, Socket.IO

## Run it locally

You need Node.js 20.14+ and PostgreSQL 13+.

1. Create the database and its tables:

    ```sh
    createdb -h localhost -U postgres jiraffe
    cd server
    npm run db:schema
    ```

    `db:schema` uses the default connection (`postgres` on `localhost`, database `jiraffe`). For other settings, run
    `psql <your options> -f db/schema.sql`. Existing tables are left untouched.

2. Start the server. Set `TOKEN_SIGN_SECRET` in `.env` before the first run:

    ```sh
    cp .env.example .env
    npm install
    npm run dev
    ```

3. Start the client in a second terminal, then open http://localhost:5173:

    ```sh
    cd client
    cp .env.example .env
    npm install
    npm run dev
    ```

To try the dashboard with sample data, register a user and run `npm run db:demo` in `server`. It adds rooms and stories
named `DEMO-...` to the `jiraffe` database. `npm run db:demo:remove` takes them out again.

## How a session works

1. Create a room with a ticket number, title and description. The room is named after the ticket, which becomes its first story.
2. Share the room link. Everyone who opens it while logged in joins the board.
3. Everyone picks a card. Votes stay hidden until the room owner reveals them.
4. The owner saves the estimate, or asks the team to vote again, then moves to the next story.

Only the room owner, or a user with the `ADMIN` role, can add stories, reveal votes and save estimates. New accounts get
the `USER` role. To make someone an admin, change `users.role` in the database; it applies at their next login.

Estimates are stored in PostgreSQL. The voting round in progress is kept in server memory: it is lost when the server
restarts or everyone leaves, and it means the app must run as a single server process.

## Checks

| Command             | client         | server                       |
| ------------------- | -------------- | ---------------------------- |
| `npm test`          | component tests | API and socket tests        |
| `npm run build`     | yes            | yes                          |
| `npm run lint`      | yes            | no                           |
| `npm run typecheck` | part of `build` | yes, tests included         |

The server tests need PostgreSQL. They create and clear their own databases, `jiraffe_test_api` and
`jiraffe_test_sockets`, and never use `jiraffe`. CI runs all of these on every pull request.

# Jiraffe Project Outline

## 1) What this repository is doing

Jiraffe is a planning poker / story grooming web application intended to help users create rooms, manage user stories, and estimate work collaboratively.

### Current architecture

- **Frontend:** React + TypeScript + Vite with Material UI, React Router, Redux Toolkit, Axios, and Socket.IO client.
- **Backend:** Express + TypeScript + TypeORM + PostgreSQL + JWT auth + Socket.IO server.
- **Database domain:** users, rooms, and stories.

### Current capabilities already present

#### Frontend

- A React application shell is mounted with React Router.
- Navigation is wired through a shared layout and navbar.
- A login page exists and uses a custom hook to collect and validate credentials.
- The app has routes for:
    - `/login`
    - `/dashboard`
    - `/create`
    - `/rooms`
    - `/rooms/:id`

#### Backend

- Express server boots, initializes TypeORM, and starts an HTTP + Socket.IO server.
- PostgreSQL entities are defined for:
    - `User`
    - `Story`
    - `Room`
- API routes exist for:
    - user registration
    - user login
    - room creation and listing
    - story creation and listing
- JWT generation and verification are implemented.
- Middleware protects protected routes.
- Socket namespaces/events are registered for room join and vote actions.

### What the app appears to aim to do

The goal is a collaborative estimation tool similar to planning poker:

1. Users register/login.
2. Users create or join rooms.
3. Rooms contain stories.
4. Participants estimate stories in real time.
5. Results are shown on a board.

---

## 2) What is already implemented vs. mostly placeholder

### Implemented at code level

- Basic backend project structure.
- Database connection and entity mappings.
- Login/register API controllers.
- Room/story create + list routes.
- JWT helper utilities.
- Socket registration layer.

### Still placeholder / incomplete

- The main dashboard is mostly a UI scaffold.
- The create page is only a placeholder.
- The rooms page is only a placeholder socket demo.
- The board page uses hardcoded estimation and story data instead of live API/socket data.
- The login flow does not persist auth state or attach real bearer tokens to authenticated requests.
- The Redux login action payload has a typo (`paylaod`), which breaks field updates in the store.
- The backend room/story flow is incomplete and has questionable data handling.
- The real-time voting logic only logs values; it does not update room state or broadcast results.
- The room join logic only joins a socket but does not manage room membership or broadcast presence.
- No environment file or setup documentation exists for database/API secrets.
- No testing framework or automated tests are configured.
- No migrations or seed workflow are defined.
- There is no UI for actual room creation, story creation, joining rooms, casting votes, or showing live vote aggregation.

---

## 3) Current code and behavior summary by area

### Frontend

- `App.tsx` defines the route structure.
- `Layout.tsx` renders the navbar/footer shell.
- `Navbar.tsx` contains navigation links.
- `Login.tsx` reads email/password values and calls the login hook.
- `useLogin.ts` validates input, calls login API, and navigates to dashboard.
- `api/config.ts` builds Axios requests, but authorization is not wired correctly.
- Redux state exists for page metadata and login form values.

### Backend

- `server.ts` initializes database, Express, and Socket.IO.
- `routes/index.ts` registers API routers.
- Protected API routes are mounted for stories and rooms.
- Controllers create and fetch rooms/stories.
- Models define persisted entities.
- Socket handlers register join/vote events.

### Observable repository status

- The server TypeScript build passes.
- The client build currently fails due to unused imports in `CustomTable.tsx` and `Dashboard.tsx`.
- There is no end-to-end implementation of the planning poker workflow.

---

## 4) Remaining work to complete

### Core product work

1. **Complete authentication and session handling**
    - Persist JWT in browser storage.
    - Read the token from storage and attach it to authenticated API requests.
    - Protect routes and enforce login state.

2. **Build real data flows for rooms and stories**
    - Create room creation UI and API integration.
    - Create story creation UI and API integration.
    - List rooms/stories from backend instead of using placeholders.

3. **Implement the planning poker board**
    - Replace hardcoded board data with live room/story data.
    - Show voting card choices.
    - Show participants and vote counts.
    - Support estimated value submission.

4. **Implement real-time collaboration**
    - Join rooms through Socket.IO.
    - Broadcast participant joins.
    - Broadcast votes to all connected clients.
    - Aggregate and reveal votes.
    - Update story/room state in real time.

5. **Fix backend data integrity**
    - Review the room/story relationship logic.
    - Ensure room creation updates related stories properly.
    - Decide on the correct room ownership and story ownership model.
    - Avoid updating stories by an invalid or unintended key.

6. **Add environment and deployment setup**
    - Add `.env.example` files for client and server.
    - Document required database variables.
    - Document local startup commands.

7. **Add tests and validation**
    - Add frontend testing for authentication and route behavior.
    - Add backend API testing for auth, rooms, stories, and socket flows.
    - Add build/lint checks to CI.

---

## 5) Step-by-step completion guide

### Phase 1: Stabilize the current codebase

1. Fix the client build errors:
    - remove unused `memo` import from `CustomTable.tsx`.
    - remove unused `io` import from `Dashboard.tsx`.
2. Run client and server builds again.
3. Confirm local dev servers start.

### Phase 2: Fix authentication flow

1. Review the login response shape returned by the backend.
2. Store the returned token in `localStorage` or a dedicated auth store after successful login.
3. Update `api/config.ts` to inject the bearer token into authenticated requests.
4. Fix the Redux form update bug by correcting the payload key in `updateLoginFields`.
5. Redirect authenticated users away from `/login` if a valid token exists.

### Phase 3: Connect UI to real backend APIs

1. Build a room creation form on `/create`.
2. Call the `POST /rooms` endpoint with the JWT.
3. Show created rooms on `/rooms`.
4. Build story creation controls for selected rooms.
5. Call `POST /stories` and `GET /stories` with proper auth.
6. Replace placeholder tables with data from the API.

### Phase 4: Build the real planning poker board

1. On entering `/rooms/:id`, fetch room details and related stories.
2. Render the room name, selected story, and estimation options.
3. Allow the user to submit an estimate.
4. Show participant vote cards and revealed totals.
5. Add a "reveal" action to show the final estimate.

### Phase 5: Implement real-time collaboration

1. Connect the client to the Socket.IO server with the room ID and user identity.
2. On connect, emit a `join` event.
3. On join, broadcast participant presence.
4. On estimate submission, emit a `vote` event.
5. Listen for vote updates and broadcast them to all room participants.
6. Emit final result/reveal events.

### Phase 6: Fix and harden backend data handling

1. Review the `createRoom` controller and remove incorrect story updates.
2. Decide on the final schema relationship between rooms and stories.
3. Add validation for required fields.
4. Add meaningful error handling and consistent API response formats.
5. Remove debug `console.log` statements from core auth/socket code.

### Phase 7: Add environment, docs, and quality gates

1. Add `.env.example` files for both client and server.
2. Document the required PostgreSQL setup.
3. Add `npm` scripts for local development and production builds.
4. Add automated tests.
5. Add CI checks for linting and builds.

---

## 6) Recommended checklist

### Frontend checklist

- [ ] Fix the current client build issues and confirm local startup.
- [ ] Complete login flow so JWT/session state is persisted and reused.
- [ ] Wire authenticated API calls through the shared Axios config.
- [ ] Build real room creation and story creation UI on the existing pages.
- [ ] Replace placeholder room/board data with data fetched from the backend.
- [ ] Connect the board to Socket.IO for room join, voting, and live updates.
- [ ] Add loading, empty-state, and error handling for dashboard/room/board screens.
- [ ] Add route protection so only authenticated users can access room features.

### Backend checklist

- [ ] Confirm auth response shape and token generation/verification behavior.
- [ ] Implement and validate room creation/listing endpoints.
- [ ] Implement and validate story creation/listing endpoints.
- [ ] Fix room/story relationship handling so persisted data stays consistent.
- [ ] Implement socket join handling and participant tracking.
- [ ] Implement vote submission, aggregation, and reveal logic.
- [ ] Standardize API error responses and remove debug logging.
- [ ] Add env examples, database setup notes, and test coverage for API/socket flows.

---

## 7) Key files to review first

- Frontend:
    - `client/src/App.tsx`
    - `client/src/hooks/useLogin.ts`
    - `client/src/api/config.ts`
    - `client/src/pages/dashboard/Dashboard.tsx`
    - `client/src/pages/create/Create.tsx`
    - `client/src/pages/rooms/Rooms.tsx`
    - `client/src/pages/board/Board.tsx`
    - `client/src/store/actions/login.action.ts`
    - `client/src/components/customtable/CustomTable.tsx`

- Backend:
    - `server/src/server.ts`
    - `server/src/routes/index.ts`
    - `server/src/controllers/login/login.ts`
    - `server/src/controllers/register/register.ts`
    - `server/src/controllers/room/createRoom.ts`
    - `server/src/controllers/room/getRooms.ts`
    - `server/src/controllers/story/createStory.ts`
    - `server/src/controllers/story/getStories.ts`
    - `server/src/sockets/index.ts`
    - `server/src/sockets/room/join.ts`
    - `server/src/sockets/room/vote.ts`
    - `server/src/models/room.ts`
    - `server/src/models/story.ts`
    - `server/src/models/user.ts`
    - `server/src/utils/token.ts`

---

## 8) Verification status

- Server build: passing.
- Client build: currently failing due to TypeScript unused import errors.
- No testing framework or CI pipeline is present.
- No environment template files are present.
- No real-time board implementation is complete.

---

## 9) Recommended next milestone

The most important next milestone is to make the login and room/story flow functional end to end:

1. fix the build,
2. persist auth,
3. connect `/create` and `/rooms` to real APIs,
4. make `/rooms/:id` fetch real board data,
5. implement socket voting and reveal.

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { startApp } from "./setup";

describe("REST API", () => {
    let app: Awaited<ReturnType<typeof startApp>>;
    let owner: { token: string; uid: string; email: string };
    let guest: typeof owner;

    before(async () => {
        app = await startApp();
        owner = await app.signUp("owner");
        guest = await app.signUp("guest");
    });
    after(() => app.stop());

    test("registration validates input, rejects duplicates and ignores a requested role", async () => {
        const body = { name: "Mallory", email: "mallory@example.com", password: "password123", role: "ADMIN" };
        const created = await app.request("POST", "/register", { body });
        assert.equal(created.status, 201);
        assert.equal(created.body.data.role, "USER");
        assert.equal(created.body.data.password, undefined);

        assert.equal((await app.request("POST", "/register", { body })).status, 409);
        const weak = await app.request("POST", "/register", { body: { ...body, email: "x@example.com", password: "short" } });
        assert.equal(weak.status, 400);
    });

    test("login returns a token and no password, and rejects bad credentials", async () => {
        const body = { email: owner.email, password: "password123" };
        const ok = await app.request("POST", "/login", { body });
        assert.equal(ok.status, 200);
        assert.ok(ok.body.data.token);
        assert.equal(ok.body.data.password, undefined);

        assert.equal((await app.request("POST", "/login", { body: { ...body, password: "nope" } })).status, 401);
        assert.equal((await app.request("POST", "/login")).status, 400);
    });

    test("rooms and stories need a valid token", async () => {
        assert.equal((await app.request("GET", "/rooms")).status, 401);
        assert.equal((await app.request("GET", "/stories", { token: "garbage" })).status, 401);
    });

    test("creating a room also creates its first story", async () => {
        const body = { name: "API-1", title: "First", description: "Something to estimate" };
        const created = await app.request("POST", "/rooms", { token: owner.token, body });
        assert.equal(created.status, 201);
        const { id } = created.body.data;

        const room = await app.request("GET", `/rooms/${id}`, { token: guest.token });
        assert.equal(room.body.data.createdBy, owner.email);
        assert.deepEqual(
            room.body.data.stories.map((story: any) => [story.id, story.roomId, story.estimate]),
            [["API-1", id, null]]
        );

        assert.equal((await app.request("POST", "/rooms", { token: owner.token, body })).status, 409);
    });

    test("creating a room links an existing story that has no room", async () => {
        const story = { id: "API-2", title: "Backlog story", description: "Created earlier" };
        await app.request("POST", "/stories", { token: guest.token, body: story });
        const room = await app.request("POST", "/rooms", { token: owner.token, body: { name: "API-2" } });
        assert.equal(room.status, 201);
        assert.equal(room.body.data.stories[0].title, "Backlog story");
    });

    test("a rejected room leaves nothing behind", async () => {
        const missing = await app.request("POST", "/rooms", { token: owner.token, body: { name: "API-3" } });
        assert.equal(missing.status, 400);
        const tooLong = await app.request("POST", "/rooms", {
            token: owner.token,
            body: { name: "X".repeat(21), title: "a", description: "b" },
        });
        assert.equal(tooLong.status, 400);
        const rooms = await app.request("GET", "/rooms", { token: owner.token });
        assert.ok(!rooms.body.data.some((room: any) => room.name === "API-3"));
    });

    test("only the room owner can add stories to a room", async () => {
        const room = await app.request("POST", "/rooms", {
            token: owner.token,
            body: { name: "API-4", title: "a", description: "b" },
        });
        const roomId = room.body.data.id;
        const body = { id: "API-5", title: "Second", description: "More work", roomId };
        assert.equal((await app.request("POST", "/stories", { token: guest.token, body })).status, 403);
        assert.equal((await app.request("POST", "/stories", { token: owner.token, body })).status, 201);
        assert.equal((await app.request("POST", "/stories", { token: owner.token, body })).status, 409);

        const stories = await app.request("GET", `/stories?roomId=${roomId}`, { token: guest.token });
        assert.deepEqual(
            stories.body.data.map((story: any) => story.id),
            ["API-4", "API-5"]
        );
    });

    test("errors share one response format", async () => {
        for (const [route, status] of [["/rooms/abc", 400], ["/rooms/99999", 404], ["/nowhere", 404]] as const) {
            const response = await app.request("GET", route, { token: owner.token });
            assert.equal(response.status, status);
            assert.equal(response.body.status, "failure");
            assert.equal(typeof response.body.msg, "string");
        }
    });
});

import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { startApp, waitFor } from "./setup";

describe("Planning poker sockets", () => {
    let app: Awaited<ReturnType<typeof startApp>>;
    let owner: { token: string; uid: string };
    let guest: typeof owner;
    let ticket = 0;

    before(async () => {
        app = await startApp();
        owner = await app.signUp("owner");
        guest = await app.signUp("guest");
    });
    after(() => app.stop());

    async function createRoom() {
        const name = `SOCK-${++ticket}`;
        const body = { name, title: "Story", description: "Estimate me" };
        const response = await app.request("POST", "/rooms", { token: owner.token, body });
        return { roomId: response.body.data.id as number, storyId: name };
    }

    async function joinBoth(roomId: number) {
        const a = app.openSocket(owner.token);
        const b = app.openSocket(guest.token);
        assert.deepEqual(await a.send("join", { roomId }), { ok: true });
        assert.deepEqual(await b.send("join", { roomId }), { ok: true });
        await waitFor(() => a.latest.session?.participants.length === 2);
        return { a, b };
    }

    const voteOf = (client: any, user: { uid: string }) =>
        client.latest.session.participants.find((participant: any) => participant.userId === user.uid);

    test("a socket without a valid token is rejected", async () => {
        const { socket } = app.openSocket("garbage");
        const error = await new Promise<Error>((resolve) => socket.on("connect_error", resolve));
        assert.equal(error.message, "Invalid session token");
    });

    test("a full round: join, vote, reveal, save the estimate", async () => {
        const { roomId, storyId } = await createRoom();
        const { a, b } = await joinBoth(roomId);
        assert.equal(a.latest.session.activeStoryId, storyId);

        await a.send("vote", { storyId, vote: 3 });
        await b.send("vote", { storyId, vote: 8 });
        await waitFor(() => voteOf(a, guest).hasVoted && a.latest.room.status === "IN_PROGRESS");
        assert.equal(voteOf(a, guest).vote, null, "other votes are hidden before the reveal");
        assert.equal(voteOf(a, owner).vote, 3, "your own vote is visible to you");

        assert.equal((await b.send("reveal")).ok, false, "a guest can not reveal");
        assert.equal((await a.send("estimate", { estimate: 5 })).ok, false, "no estimate before the reveal");

        await a.send("reveal");
        await waitFor(() => b.latest.session.revealed);
        assert.equal(voteOf(b, owner).vote, 3);
        assert.deepEqual(b.latest.session.result, { average: 5.5, suggested: 5, votes: 2 });
        assert.equal((await b.send("vote", { storyId, vote: 1 })).ok, false, "voting is closed after the reveal");

        assert.deepEqual(await a.send("estimate", { estimate: 5 }), { ok: true });
        await waitFor(() => b.latest.room.status === "DONE");
        assert.equal(b.latest.room.stories[0].estimate, 5);
    });

    test("votes must be cards from the deck, for the active story", async () => {
        const { roomId, storyId } = await createRoom();
        const { a } = await joinBoth(roomId);
        assert.equal((await a.send("vote", { storyId, vote: 4 })).ok, false);
        assert.equal((await a.send("vote", { storyId, vote: "3" })).ok, false);
        assert.equal((await a.send("vote", { storyId: "OTHER", vote: 3 })).ok, false);
        assert.equal((await a.send("reveal")).ok, false, "there is nothing to reveal");
    });

    test("a new story reaches the room and can be selected, which starts a new round", async () => {
        const { roomId, storyId } = await createRoom();
        const { a, b } = await joinBoth(roomId);
        await b.send("vote", { storyId, vote: 2 });

        const id = `${storyId}-B`;
        await app.request("POST", "/stories", { token: owner.token, body: { id, title: "t", description: "d", roomId } });
        await waitFor(() => b.latest.room.stories.length === 2);

        assert.equal((await b.send("select-story", { storyId: id })).ok, false);
        assert.equal((await a.send("select-story", { storyId: "OTHER" })).ok, false);
        await a.send("select-story", { storyId: id });
        await waitFor(() => b.latest.session.activeStoryId === id);
        assert.equal(voteOf(b, guest).hasVoted, false);
    });

    test("presence follows disconnects, and a vote survives a refresh", async () => {
        const { roomId, storyId } = await createRoom();
        const { a, b } = await joinBoth(roomId);
        await b.send("vote", { storyId, vote: 13 });
        b.socket.disconnect();
        await waitFor(() => voteOf(a, guest)?.online === false);

        const refreshed = app.openSocket(guest.token);
        await refreshed.send("join", { roomId });
        await waitFor(() => refreshed.latest.session);
        assert.equal(voteOf(refreshed, guest).vote, 13);

        await a.send("reset");
        await waitFor(() => refreshed.latest.session.participants.every((p: any) => !p.hasVoted));
        refreshed.socket.disconnect();
        await waitFor(() => a.latest.session.participants.length === 1);
    });

    test("events are refused before joining a room", async () => {
        const { send } = app.openSocket(owner.token);
        assert.deepEqual(await send("vote", { storyId: "x", vote: 1 }), { ok: false, msg: "Join the room first" });
        assert.equal((await send("join", { roomId: 99999 })).ok, false);
    });
});

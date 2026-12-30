import { createRoom } from "@/controllers/room/createRoom";
import { getRoom, getRooms } from "@/controllers/room/getRooms";
import { verifyToken } from "@/middleware/verifyToken";
import { Router } from "express";

const roomRouter: Router = Router();

roomRouter.post("/rooms", verifyToken, createRoom);
roomRouter.get("/rooms", verifyToken, getRooms);
roomRouter.get("/rooms/:id", verifyToken, getRoom);

export default roomRouter;

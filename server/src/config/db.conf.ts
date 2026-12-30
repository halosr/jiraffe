import "reflect-metadata";

import { DataSource } from "typeorm";

import env from "@/config/env";
import { User } from "@/models/user";
import { Story } from "@/models/story";
import { Room } from "@/models/room";

const AppDataSrc = new DataSource({
    type: "postgres",
    ...env.db,
    synchronize: false,
    entities: [User, Story, Room],
});

export default AppDataSrc;

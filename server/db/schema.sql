-- Jiraffe schema. Safe to run repeatedly: existing tables are left untouched.
-- Requires PostgreSQL 13+ (gen_random_uuid).

CREATE TABLE IF NOT EXISTS users (
    uid        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email      varchar NOT NULL UNIQUE,
    name       varchar NOT NULL,
    password   varchar NOT NULL,
    role       varchar NOT NULL,
    created_by varchar NOT NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rooms (
    id         serial PRIMARY KEY,
    name       varchar(20) NOT NULL,
    status     varchar(50),
    created_by varchar(150) CONSTRAINT fk_room_user REFERENCES users (email),
    created_at timestamp DEFAULT now(),
    updated_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stories (
    id          varchar(20) PRIMARY KEY,
    title       varchar(255),
    description text,
    room_id     bigint CONSTRAINT fk_story_room REFERENCES rooms (id),
    estimate    integer,
    status      varchar(20),
    created_by  varchar(150) CONSTRAINT fk_story_user REFERENCES users (email),
    created_at  timestamp DEFAULT now(),
    updated_at  timestamp DEFAULT now()
);

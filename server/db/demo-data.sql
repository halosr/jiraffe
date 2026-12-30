-- Demo rooms and stories, all named DEMO-..., so the dashboard has something to show.
-- Needs at least one registered user. Running it again replaces the demo data with fresh dates.
-- Remove it with db/remove-demo-data.sql.
\set ON_ERROR_STOP on
BEGIN;

DELETE FROM stories WHERE id LIKE 'DEMO-%';
DELETE FROM rooms WHERE name LIKE 'DEMO-%' AND NOT EXISTS (SELECT 1 FROM stories WHERE room_id = rooms.id);

-- One line per story. The first story of a room has the room's name, as in the app.
-- days_ago is when the story was last changed, which places its points in a week on the dashboard.
CREATE TEMP TABLE demo (room int, part int, title text, status text, estimate int, days_ago int) ON COMMIT DROP;
INSERT INTO demo VALUES
    (1, 1, 'Sign up with email', 'DONE', 5, 52),
    (1, 2, 'Email address verification', 'DONE', 3, 51),
    (1, 3, 'Password strength hint', 'DONE', 1, 50),
    (2, 1, 'Product search', 'DONE', 13, 45),
    (2, 2, 'Search filters', 'DONE', 8, 44),
    (3, 1, 'Shopping cart', 'DONE', 8, 38),
    (3, 2, 'Update cart quantity', 'DONE', 2, 37),
    (3, 3, 'Empty cart message', 'DONE', 1, 37),
    (4, 1, 'Card payments', 'DONE', 21, 31),
    (4, 2, 'Payment error messages', 'DONE', 3, 30),
    (5, 1, 'Order confirmation email', 'DONE', 3, 24),
    (5, 2, 'Order history page', 'DONE', 5, 23),
    (5, 3, 'Fix typo on invoice', 'DONE', 0, 23),
    (6, 1, 'Push notifications', 'DONE', 13, 17),
    (6, 2, 'Notification settings', 'DONE', 5, 16),
    (7, 1, 'Admin user list', 'DONE', 5, 10),
    (7, 2, 'Export users to CSV', 'DONE', 3, 9),
    (7, 3, 'Suspend a user', 'IN_PROGRESS', NULL, 8),
    (8, 1, 'Dark mode', 'DONE', 8, 4),
    (8, 2, 'Remember theme choice', 'DONE', 2, 3),
    (8, 3, 'High contrast theme', 'TODO', NULL, 3),
    (9, 1, 'Profile photo upload', 'DONE', 5, 0),
    (9, 2, 'Crop profile photo', 'IN_PROGRESS', NULL, 0),
    (10, 1, 'Two-factor login', 'IN_PROGRESS', NULL, 1),
    (10, 2, 'Recovery codes', 'TODO', NULL, 1),
    (11, 1, 'Invite teammates', 'TODO', NULL, 2),
    (11, 2, 'Team roles', 'TODO', NULL, 2),
    (12, 1, 'Monthly report', 'TODO', NULL, 0);

-- Shares the rooms between up to four users, admins first
CREATE TEMP TABLE demo_owner ON COMMIT DROP AS
SELECT email, row_number() OVER (ORDER BY (role = 'ADMIN') DESC, created_at, email) - 1 AS position
FROM users
ORDER BY position
LIMIT 4;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM demo_owner) THEN
        RAISE EXCEPTION 'Register a user first: demo rooms need an owner';
    END IF;
END $$;

-- Rooms imported with their own ids leave the id counter behind, and new rooms would then clash with them
SELECT setval('rooms_id_seq', greatest((SELECT max(id) FROM rooms), (SELECT last_value FROM rooms_id_seq)));

INSERT INTO rooms (name, status, created_by, created_at, updated_at)
SELECT 'DEMO-' || lpad(room::text, 2, '0'),
       CASE
           WHEN bool_and(status = 'DONE') THEN 'DONE'
           WHEN bool_and(status = 'TODO') THEN 'TODO'
           ELSE 'IN_PROGRESS'
       END,
       (SELECT email FROM demo_owner WHERE position = (room - 1) % (SELECT count(*) FROM demo_owner)),
       now() - (max(days_ago) + 1) * interval '1 day',
       now() - min(days_ago) * interval '1 day'
FROM demo
GROUP BY room
ORDER BY room;

INSERT INTO stories (id, title, description, room_id, estimate, status, created_by, created_at, updated_at)
SELECT rooms.name || CASE WHEN part = 1 THEN '' ELSE '-' || part END,
       title,
       'Demo story: ' || title,
       rooms.id,
       estimate,
       demo.status,
       rooms.created_by,
       rooms.created_at + part * interval '1 minute',
       now() - days_ago * interval '1 day'
FROM demo
JOIN rooms ON rooms.name = 'DEMO-' || lpad(room::text, 2, '0');

COMMIT;

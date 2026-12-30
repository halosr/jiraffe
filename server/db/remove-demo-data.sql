-- Removes what demo-data.sql added. A demo room is kept if you added your own stories to it.
\set ON_ERROR_STOP on
BEGIN;
DELETE FROM stories WHERE id LIKE 'DEMO-%';
DELETE FROM rooms WHERE name LIKE 'DEMO-%' AND NOT EXISTS (SELECT 1 FROM stories WHERE room_id = rooms.id);
COMMIT;

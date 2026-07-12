-- Links activity-log entries to a real admin user, in addition to the stored actor_email.
alter table admin_activity_log add column if not exists actor_id uuid references users(id) on delete set null;

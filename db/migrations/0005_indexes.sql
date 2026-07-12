-- Indexes for the foreign keys and columns used in frequent filters/sorts across lib/db.ts.
create index if not exists idx_users_role on users(role);

create index if not exists idx_sessions_user_id on sessions(user_id);
create index if not exists idx_sessions_expires_at on sessions(expires_at);

create index if not exists idx_strategies_status on strategies(status);
create index if not exists idx_strategies_is_featured on strategies(is_featured);

create index if not exists idx_plans_is_active on plans(is_active);

create index if not exists idx_testimonials_visible on testimonials(visible);

create index if not exists idx_trading_accounts_user_id on trading_accounts(user_id);
create index if not exists idx_trading_accounts_status on trading_accounts(status);

create index if not exists idx_strategy_links_user_id on strategy_links(user_id);
create index if not exists idx_strategy_links_strategy_id on strategy_links(strategy_id);
create index if not exists idx_strategy_links_trading_account_id on strategy_links(trading_account_id);
create index if not exists idx_strategy_links_status on strategy_links(status);

create index if not exists idx_subscriptions_user_id on subscriptions(user_id);
create index if not exists idx_subscriptions_status on subscriptions(status);

create index if not exists idx_trades_user_id on trades(user_id);
create index if not exists idx_trades_trading_account_id on trades(trading_account_id);
create index if not exists idx_trades_strategy_id on trades(strategy_id);
create index if not exists idx_trades_status on trades(status);
create index if not exists idx_trades_opened_at on trades(opened_at desc);
create index if not exists idx_trades_closed_at on trades(closed_at);

create index if not exists idx_notifications_user_id on notifications(user_id);
create index if not exists idx_notifications_user_unread on notifications(user_id, is_read);
create index if not exists idx_notifications_created_at on notifications(created_at desc);

create index if not exists idx_admin_activity_log_created_at on admin_activity_log(created_at desc);
create index if not exists idx_admin_activity_log_entity on admin_activity_log(entity_type, entity_id);

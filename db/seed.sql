insert into users (id, name, email, role)
values
  ('00000000-0000-0000-0000-000000000001', 'عميل تجريبي', 'demo@tribed.io', 'client')
on conflict (id) do nothing;

insert into strategies (name, description, platform, success_rate, monthly_return, risk_level, copiers, average_trade_duration, symbols, min_balance, status, is_featured, sort_order)
values
  ('Ali Markets', 'استراتيجية اتجاهية لإدارة صفقات الذهب والعملات الرئيسية مع تحكم محافظ في المخاطرة.', 'BOTH', 88.4, 27.43, 'medium', 1245, '45 دقيقة', array['XAUUSD','EURUSD'], 500, 'active', false, 1),
  ('Gold Hunter', 'تركيز على XAUUSD مع فلترة دخول متعددة وتخفيف تلقائي للحجم عند التذبذب.', 'MT5', 91.2, 18.76, 'low', 980, '35 دقيقة', array['XAUUSD'], 750, 'active', true, 2),
  ('Matrix Trades', 'نظام تداول قصير المدى للسيولة العالية على العملات والمؤشرات.', 'MT4', 84.9, 16.21, 'medium', 760, '25 دقيقة', array['GBPUSD','US30','EURUSD'], 400, 'active', false, 3),
  ('Pro Scalper', 'نسخ صفقات سريع بجلسات محددة ووقف خسارة منضبط.', 'BOTH', 79.7, 13.18, 'high', 640, '12 دقيقة', array['EURUSD','GBPUSD'], 300, 'active', false, 4)
on conflict do nothing;

insert into plans (name, price_usd, trial_days, features, is_popular, is_active, sort_order)
values
  ('Demo', 0, 14, array['تجربة كاملة', 'وصول محدود للصفقات', 'دعم أساسي'], false, true, 1),
  ('Starter', 29, 0, array['نسخ صفقة لحساب واحد', 'متداولان متاحان', 'دعم فني'], false, true, 2),
  ('Pro', 59, 0, array['نسخ متعدد', 'إدارة مخاطرة متقدمة', 'تقارير أسبوعية', 'دعم أولوية'], true, true, 3),
  ('VIP', 99, 0, array['استراتيجيات متعددة', 'تحليلات متقدمة', 'مدير حساب مخصص'], false, true, 4),
  ('Funded', 149, 0, array['خدمات الحسابات الممولة', 'استشارة مخصصة', 'دعم كامل حتى القبول'], false, true, 5)
on conflict do nothing;

insert into testimonials (name, country, stars, comment, review_date, visible)
values
  ('محمد التريسي', 'المغرب', 5, 'منصة منظمة وتشرح المخاطر بوضوح قبل ربط الحساب.', current_date - 5, true),
  ('Ahmed K.', 'الإمارات', 5, 'أفضل تجربة متابعة صفقات استخدمتها على الموبايل.', current_date - 9, true),
  ('Youssef B.', 'تونس', 5, 'واجهة سهلة ومؤشرات الأداء واضحة جدًا.', current_date - 14, true)
on conflict do nothing;

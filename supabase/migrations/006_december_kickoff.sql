alter table public.ff_days
  drop constraint ff_days_day_check,
  add constraint ff_days_day_check check (day >= date '2026-12-10');

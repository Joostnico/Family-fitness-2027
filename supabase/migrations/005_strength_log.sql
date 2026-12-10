alter table public.ff_days
 add column exercise_key text,
 add column effort_unit text,
 add column effort integer,
 add constraint ff_strength_measure check (
   (exercise_key is null and effort_unit is null and effort is null)
   or (kind = 'training' and exercise_key is not null and exercise_key ~ '^[A-Za-z][A-Za-z0-9]{0,39}$'
       and effort_unit is not null and effort_unit in ('reps','seconds')
       and effort is not null and effort between 1 and 86400)
 );
grant insert(exercise_key, effort_unit, effort) on public.ff_days to authenticated;
notify pgrst, 'reload schema';

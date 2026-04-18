-- ============================================================
-- CANDIDATURES
-- Quand un remplaçant postule à une annonce
-- ============================================================
create table candidatures (
  id              uuid primary key default uuid_generate_v4(),
  annonce_id      uuid not null references annonces(id) on delete cascade,
  remplacant_id   uuid not null references remplacants(id) on delete cascade,
  message         text,
  statut          text not null default 'en_attente'
                  check (statut in ('en_attente', 'accepte', 'refuse')),
  created_at      timestamptz default now(),
  unique(annonce_id, remplacant_id)  -- un remplaçant ne postule qu'une fois
);

alter table candidatures enable row level security;

create policy "Remplaçant voit ses candidatures"
  on candidatures for select
  using (remplacant_id in (select id from remplacants where user_id = auth.uid()));

create policy "Cabinet voit les candidatures de ses annonces"
  on candidatures for select
  using (annonce_id in (
    select id from annonces where cabinet_id in (
      select id from cabinets where user_id = auth.uid()
    )
  ));

create policy "Remplaçant peut postuler"
  on candidatures for insert
  with check (remplacant_id in (select id from remplacants where user_id = auth.uid()));

create policy "Cabinet peut changer le statut"
  on candidatures for update
  using (annonce_id in (
    select id from annonces where cabinet_id in (
      select id from cabinets where user_id = auth.uid()
    )
  ));

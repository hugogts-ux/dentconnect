-- ============================================================
-- SCHÉMA PRINCIPAL DENTCONNECT
-- ============================================================
-- Ce fichier crée toutes les tables de l'application.
-- À coller dans l'éditeur SQL de Supabase (une seule fois).
-- ============================================================

-- Active l'extension pour les UUID
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES
-- Lié automatiquement à chaque utilisateur créé via l'auth.
-- Stocke le rôle : cabinet ou remplaçant.
-- ============================================================
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null check (role in ('cabinet', 'remplacant')),
  created_at  timestamptz default now()
);

-- ============================================================
-- CABINETS
-- ============================================================
create table cabinets (
  id                      uuid primary key default uuid_generate_v4(),
  user_id                 uuid not null references auth.users(id) on delete cascade,
  nom                     text not null,
  adresse                 text not null,
  ville                   text not null,
  code_postal             text not null,
  telephone               text,
  description             text,
  rpps                    text,                    -- pré-rempli depuis le RPPS
  -- Stripe
  stripe_customer_id      text unique,
  stripe_subscription_id  text unique,
  abonnement_actif        boolean default false,
  abonnement_fin          timestamptz,
  created_at              timestamptz default now()
);

-- ============================================================
-- REMPLACANTS
-- ============================================================
create table remplacants (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  prenom           text not null,
  nom              text not null,
  telephone        text,
  ville_principale text not null,
  rayon_km         integer default 50,
  specialites      text[] default '{"omnipratique"}',
  rpps             text,
  bio              text,
  visible          boolean default true,
  created_at       timestamptz default now()
);

-- ============================================================
-- ANNONCES
-- ============================================================
create table annonces (
  id                  uuid primary key default uuid_generate_v4(),
  cabinet_id          uuid not null references cabinets(id) on delete cascade,
  titre               text not null,
  description         text,
  ville               text not null,
  code_postal         text not null,
  date_debut          date not null,
  date_fin            date not null,
  type_remplacement   text not null check (type_remplacement in ('ponctuel', 'regulier', 'long')),
  specialites         text[] default '{"omnipratique"}',
  retrocession        integer check (retrocession between 0 and 100),
  statut              text not null default 'active' check (statut in ('active', 'pourvue', 'expiree', 'brouillon')),
  created_at          timestamptz default now()
);

-- Index pour les recherches fréquentes
create index annonces_ville_idx    on annonces(lower(ville));
create index annonces_statut_idx   on annonces(statut);
create index annonces_dates_idx    on annonces(date_debut, date_fin);

-- ============================================================
-- MESSAGES
-- ============================================================
create table messages (
  id               uuid primary key default uuid_generate_v4(),
  annonce_id       uuid references annonces(id) on delete set null,
  expediteur_id    uuid not null references auth.users(id) on delete cascade,
  destinataire_id  uuid not null references auth.users(id) on delete cascade,
  contenu          text not null,
  lu               boolean default false,
  created_at       timestamptz default now()
);

create index messages_destinataire_idx on messages(destinataire_id);
create index messages_expediteur_idx   on messages(expediteur_id);

-- ============================================================
-- DISPONIBILITES REMPLACANTS
-- ============================================================
create table disponibilites (
  id              uuid primary key default uuid_generate_v4(),
  remplacant_id   uuid not null references remplacants(id) on delete cascade,
  date_debut      date not null,
  date_fin        date not null,
  created_at      timestamptz default now()
);

-- ============================================================
-- TRIGGER : créer le profil automatiquement à l'inscription
-- Quand un utilisateur crée son compte, son profil est créé
-- en même temps avec le rôle qu'il a choisi.
-- ============================================================
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into profiles (id, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'remplacant')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ============================================================
-- RLS — ROW LEVEL SECURITY
-- Chaque utilisateur ne peut voir/modifier QUE ses propres données.
-- C'est la sécurité de base de Supabase.
-- ============================================================

alter table profiles     enable row level security;
alter table cabinets     enable row level security;
alter table remplacants  enable row level security;
alter table annonces     enable row level security;
alter table messages     enable row level security;
alter table disponibilites enable row level security;

-- PROFILES
create policy "Lecture profil personnel"
  on profiles for select using (auth.uid() = id);

create policy "Modification profil personnel"
  on profiles for update using (auth.uid() = id);

-- CABINETS
create policy "Lecture cabinet personnel"
  on cabinets for select using (auth.uid() = user_id);

create policy "Création cabinet"
  on cabinets for insert with check (auth.uid() = user_id);

create policy "Modification cabinet personnel"
  on cabinets for update using (auth.uid() = user_id);

-- REMPLACANTS — les profils visibles sont publics (pour les cabinets abonnés)
create policy "Lecture remplacant personnel"
  on remplacants for select using (auth.uid() = user_id or visible = true);

create policy "Création remplacant"
  on remplacants for insert with check (auth.uid() = user_id);

create policy "Modification remplacant personnel"
  on remplacants for update using (auth.uid() = user_id);

-- ANNONCES — toutes les annonces actives sont publiques
create policy "Lecture annonces actives"
  on annonces for select using (statut = 'active' or
    cabinet_id in (select id from cabinets where user_id = auth.uid())
  );

create policy "Création annonce (cabinets abonnés)"
  on annonces for insert with check (
    cabinet_id in (select id from cabinets where user_id = auth.uid())
  );

create policy "Modification annonce personnelle"
  on annonces for update using (
    cabinet_id in (select id from cabinets where user_id = auth.uid())
  );

-- MESSAGES
create policy "Lecture messages (envoyés ou reçus)"
  on messages for select using (
    auth.uid() = expediteur_id or auth.uid() = destinataire_id
  );

create policy "Envoi message"
  on messages for insert with check (auth.uid() = expediteur_id);

create policy "Marquer message lu"
  on messages for update using (auth.uid() = destinataire_id);

-- DISPONIBILITES
create policy "Lecture disponibilités"
  on disponibilites for select using (
    remplacant_id in (select id from remplacants where user_id = auth.uid() or visible = true)
  );

create policy "Gestion disponibilités personnelles"
  on disponibilites for all using (
    remplacant_id in (select id from remplacants where user_id = auth.uid())
  );

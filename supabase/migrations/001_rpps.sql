-- ============================================================
-- TABLE RPPS — Référentiel des dentistes français
-- Source : data.gouv.fr (mis à jour mensuellement)
-- ============================================================

create table if not exists rpps_dentistes (
  id              bigserial primary key,
  rpps            text unique not null,   -- numéro RPPS (identifiant unique)
  nom             text not null,
  prenom          text,
  raison_sociale  text,                   -- nom du cabinet si différent
  adresse         text,
  code_postal     text,
  ville           text,
  departement     text,
  -- Colonne de recherche full-text (générée automatiquement)
  recherche       tsvector generated always as (
    to_tsvector('french',
      coalesce(nom, '') || ' ' ||
      coalesce(prenom, '') || ' ' ||
      coalesce(raison_sociale, '') || ' ' ||
      coalesce(ville, '') || ' ' ||
      coalesce(code_postal, '')
    )
  ) stored
);

-- Index pour la recherche rapide par nom/ville
create index rpps_recherche_idx on rpps_dentistes using gin(recherche);
-- Index pour la recherche par code postal
create index rpps_cp_idx on rpps_dentistes(code_postal);
-- Index pour la recherche par ville
create index rpps_ville_idx on rpps_dentistes(lower(ville));

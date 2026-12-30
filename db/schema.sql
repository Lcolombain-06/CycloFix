CREATE TABLE IF NOT EXISTS utilisateurs (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  prenom TEXT NOT NULL,
  nom TEXT NOT NULL,
  mot_de_passe_hash TEXT NOT NULL,
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table attendue par connect-pg-simple + colonne générée pour révoquer les sessions d'un compte
CREATE TABLE IF NOT EXISTS sessions (
  sid VARCHAR PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMPTZ NOT NULL,
  utilisateur_id INT GENERATED ALWAYS AS ((sess->>'utilisateurId')::int) STORED
    REFERENCES utilisateurs (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_expire ON sessions (expire);
CREATE INDEX IF NOT EXISTS idx_sessions_utilisateur_id ON sessions (utilisateur_id);

-- Codes à 6 chiffres pour "Mot de passe oublié" (sans envoi d'email)
CREATE TABLE IF NOT EXISTS codes_reinitialisation (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utilisateur_id INT NOT NULL REFERENCES utilisateurs (id) ON DELETE CASCADE,
    code TEXT NOT NULL,
  tentatives INT NOT NULL DEFAULT 0,
  expire_le TIMESTAMPTZ NOT NULL,
  utilise_le TIMESTAMPTZ,
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_codes_utilisateur_actif
  ON codes_reinitialisation (utilisateur_id, expire_le)
  WHERE utilise_le IS NULL;

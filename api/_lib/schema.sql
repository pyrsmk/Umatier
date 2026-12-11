create table if not exists "user" (
  "id"            uuid primary key default gen_random_uuid(),
  "name"          text not null,
  "email"         text not null unique,
  "emailVerified" boolean not null,
  "image"         text,
  "createdAt"     timestamptz not null default now(),
  "updatedAt"     timestamptz not null default now()
);

create table if not exists "session" (
  "id"        uuid primary key default gen_random_uuid(),
  "expiresAt" timestamptz not null,
  "token"     text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null,
  "ipAddress" text,
  "userAgent" text,
  "userId"    uuid not null references "user" ("id") on delete cascade
);

create index if not exists "session_userId_idx" on "session" ("userId");

create table if not exists "account" (
  "id"                    uuid primary key default gen_random_uuid(),
  "accountId"             text not null,
  "providerId"            text not null,
  "userId"                uuid not null references "user" ("id") on delete cascade,
  "accessToken"           text,
  "refreshToken"          text,
  "idToken"               text,
  "accessTokenExpiresAt"  timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope"                 text,
  "password"              text,
  "createdAt"             timestamptz not null default now(),
  "updatedAt"             timestamptz not null
);

create index if not exists "account_userId_idx" on "account" ("userId");

create table if not exists "verification" (
  "id"         uuid primary key default gen_random_uuid(),
  "identifier" text not null,
  "value"      text not null,
  "expiresAt"  timestamptz not null,
  "createdAt"  timestamptz not null default now(),
  "updatedAt"  timestamptz not null default now()
);

create index if not exists "verification_identifier_idx" on "verification" ("identifier");

create table if not exists "jwks" (
  "id"         uuid primary key default gen_random_uuid(),
  "publicKey"  text not null,
  "privateKey" text not null,
  "createdAt"  timestamptz not null,
  "expiresAt"  timestamptz,
  "alg"        text,
  "crv"        text
);

create table if not exists profiles (
  user_id    text primary key,
  name       text not null,
  avatar     text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_name_key on profiles (lower(name));

create table if not exists lists (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  title_key  text not null unique,
  groups     text[] not null,
  others     boolean not null default false,
  jp         boolean not null default false,
  created_at timestamptz not null default now()
);

alter table lists add column if not exists jp boolean not null default false;

create table if not exists rankings (
  list_id    uuid not null references lists(id) on delete cascade,
  user_id    text not null references profiles(user_id) on delete cascade,
  tiers      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

create index if not exists rankings_user on rankings (user_id);

create or replace function drop_empty_list() returns trigger as $$
begin
  delete from lists l
   where l.id = old.list_id
     and not exists (select 1 from rankings r where r.list_id = old.list_id);
  return null;
end
$$ language plpgsql;

create or replace trigger rankings_drop_empty_list
  after delete on rankings
  for each row execute function drop_empty_list();

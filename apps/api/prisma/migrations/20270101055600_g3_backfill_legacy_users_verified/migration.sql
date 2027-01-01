-- G3 migration policy: every account that existed before e-mail verification was introduced is treated
-- as verified (their address was never unverified; the columns are new). New registrations after this
-- migration start with emailVerified = false.
UPDATE "User" SET "emailVerified" = true, "emailVerifiedAt" = COALESCE("createdAt", now()) WHERE "emailVerified" = false;

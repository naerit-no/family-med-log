# Private web deployment adapter

These sources preserve the shared journal and account-pairing logic used by the private website. This folder is a reference adapter for an authenticated Vinext/Next-compatible Workers application with Drizzle and D1. The portable build at the root runs independently.

1. Start with a server template that provides the authenticated user and D1 binding DB. Use a trusted gateway that supplies and overwrites protected identity headers. Never trust identity headers received from the open internet. An unauthenticated request must fail closed.
2. Copy the portable app folder except main.tsx into the template app directory. Overlay this folder's app and db trees. Use the root alias @/ and a worker runtime supporting cloudflare:workers. Dependencies used by the adapter include drizzle-orm 0.45.2 and zod 3.25.76.
3. Copy the root public icons and manifest. Use the sw.js and offline.html in this folder for the authenticated deployment. Do not serve the portable index.html or static cache worker on this origin.
4. Apply the two SQL migrations in order on a fresh D1 database using your migration runner. Existing installations must preserve migration history. Do not replay migrations on existing data.
5. Validate authentication, revocation and per-user isolation in a test tenant before adding any production data. Private site permission is separate from family pairing.

The web client polls while visible. Server updates compare journal versions and reject conflicting writes. The same person, drug text and minute cannot be logged twice. This is only a narrow duplication check. One family code is valid for 10 minutes and links two authorized accounts. End sharing to remove the guest's access. Do not share credentials.

A web offline draft requires explicit review on reconnect. The web fallback keeps a single device draft. It never submits a dose by itself. Clearing storage removes it. An entire journal has a size limit, so this adapter is a prototype for small families. No production credentials, project metadata, visitor addresses, deployment archives, database contents or test identity overrides are included.

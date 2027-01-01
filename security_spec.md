# Security Specification — Central Ibiapaba Esportes TV

## 1. Data Invariants
1. `/metrics/site` holds only non-PII integer counters (`siteVisits`, `appInstalls`) and server timestamp `updatedAt`. Public clients may only increment one counter by exactly `+1` per write; resets/decrements require a verified admin.
2. `/registrations/{registrationId}` stores personal contact data (`name`, `email`, `phone`, `favoriteTeam`, `profile`). Anyone may create a strictly validated registration document with `createdAt == request.time`, but **only verified admins** (`email_verified == true`) may read, list, or delete registrations.
3. `/admins/{adminId}` stores authorized Google emails and roles. Only verified admins may read, list, create, update, or remove entries. The bootstrap owner (`ibiapabaesportestv@gmail.com`) cannot be removed.
4. All other Firestore paths are denied by default (`match /{document=**} { allow read, write: if false; }`).
5. Admin password checks against the `Admins` Google Sheet tab execute strictly on the Express backend (`POST /api/admin/login`) using constant-time SHA-256 comparison and memory-only Bearer tokens; the client bundle never reads the `Admins` tab.

## 2. Adversarial ("Dirty Dozen") Payloads
1. Unauthenticated `list` on `/registrations` -> `PERMISSION_DENIED`
2. Non-admin verified user `get` on `/registrations/{id}` -> `PERMISSION_DENIED`
3. Registration create with extra shadow field (`isAdmin: true`) -> `PERMISSION_DENIED`
4. Registration create with invalid `profile: "SuperAdmin"` -> `PERMISSION_DENIED`
5. Registration create with client-forged `createdAt` timestamp != `request.time` -> `PERMISSION_DENIED`
6. Registration create with 10KB `name` string -> `PERMISSION_DENIED`
7. Registration create with malformed document ID containing spaces/symbols -> `PERMISSION_DENIED`
8. Spoofed admin email with `email_verified: false` listing `/registrations` -> `PERMISSION_DENIED`
9. Non-admin adding themselves to `/admins/{id}` -> `PERMISSION_DENIED`
10. Admin trying to delete bootstrap owner `ibiapabaesportestv@gmail.com` -> `PERMISSION_DENIED`
11. Public update setting `/metrics/site.siteVisits = 0` or `+1000` -> `PERMISSION_DENIED`
12. Public `delete` on `/metrics/site` -> `PERMISSION_DENIED`

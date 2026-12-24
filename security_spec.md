# NEWS FILE — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Admin Publishing**: Only verified admin (`request.auth.token.email_verified == true` AND matching `newsfiledigitalworld@gmail.com` or `rivautomation@gmail.com`, or an existing `/admins/{uid}` document) may create, update, or delete `/epaperEditions/{editionId}`, `/aiBlogs/{blogId}`, or `/adminNews/{newsId}`.
2. **No Unpublished Leaks**: Public visitors (`get` and `list`) may ONLY read documents where `resource.data.status == 'published'`. Drafts are strictly restricted to admins.
3. **No Self-Assigned Roles**: `/admins/{adminUid}` denies all client `list`, `create`, `update`, and `delete` operations.
4. **Immutable Ownership & Timestamps**: `authorUid` and `createdAt` cannot change after creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
5. **Bounded Types & IDs**: All document IDs match `^[a-zA-Z0-9_\-]+$` (max 128 chars). Every string and array is strictly size-bounded. No PII fields (`email`, `phone`, `address`) exist in public collections.
6. **Strict Key Allowlists**: Create requires exact `hasAll` + `hasOnly` allowlists; update enforces `affectedKeys().hasOnly(...)` inside named action branches wrapped by `isValid*()`.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated create on `/epaperEditions/2026-12-19_en` -> `PERMISSION_DENIED`
2. Authenticated non-admin create on `/aiBlogs/2026-12-19_en` -> `PERMISSION_DENIED`
3. Spoofed admin email with `email_verified: false` creating an E-Paper -> `PERMISSION_DENIED`
4. Admin writing a shadow field (`isFeatured: true`) on `/aiBlogs/2026-12-19_en` -> `PERMISSION_DENIED`
5. Admin creating `/epaperEditions/` with malformed ID (`../../bad id`) -> `PERMISSION_DENIED`
6. Admin creating `/aiBlogs/` with invalid `dateKey` (`19-12-2026`) -> `PERMISSION_DENIED`
7. Admin creating `/aiBlogs/` with forged `authorUid` (`other-uid`) -> `PERMISSION_DENIED`
8. Admin creating `/epaperEditions/` with client-forged `createdAt` instead of `request.time` -> `PERMISSION_DENIED`
9. Admin updating `/aiBlogs/` with `paragraphs` array exceeding max size 12 -> `PERMISSION_DENIED`
10. Public user reading a `draft` document in `/epaperEditions/2026-12-19_en` -> `PERMISSION_DENIED`
11. Signed-in non-admin writing their own `/admins/{uid}` document -> `PERMISSION_DENIED`
12. Public user running an unfiltered `list` query on `/aiBlogs` without `status == 'published'` -> `PERMISSION_DENIED`

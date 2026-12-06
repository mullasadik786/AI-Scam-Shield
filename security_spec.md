# AI Scam Shield Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be created or updated by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or an admin, and non-admins cannot set `role` to `'admin'` or mutate `role` or `createdAt`.
2. PII (`email`) is strictly isolated in `/users/{userId}/private/info`, readable and writable only by the owner or admin.
3. A `ScanRecord` at `/scans/{scanId}` must belong to `request.auth.uid`, enforce bounded strings/arrays (`inputPreview <= 300`, `redFlags.size() <= 10`), and use server `request.time` for `createdAt`. Scans are immutable after creation (only delete is permitted).
4. `ThreatTelemetry` at `/threat_telemetry/{eventId}` never contains message content or PII (`inputPreview`, `summary`, `email` are strictly forbidden by `keys().hasOnly(...)`).
5. `AuditLog` entries at `/audit_logs/{logId}` must match `request.auth.uid` on creation and use `request.time`.
6. All `allow list` rules explicitly enforce `resource.data.userId == request.auth.uid || isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read on `/scans/scan_1` -> `PERMISSION_DENIED`
2. Unverified email user creating `/scans/scan_1` -> `PERMISSION_DENIED`
3. Self-assigned admin role on `/users/{uid}` (`role: "admin"`) -> `PERMISSION_DENIED`
4. Shadow update on `/users/{uid}` injecting ghost field `isPremium: true` -> `PERMISSION_DENIED`
5. Email spoofing admin access with `email_verified: false` -> `PERMISSION_DENIED`
6. Cross-user PII read on `/users/{otherUid}/private/info` -> `PERMISSION_DENIED`
7. Blanket list query on `/scans` without owner filter -> `PERMISSION_DENIED`
8. ID poisoning on `/scans/{1500_char_id}` -> `PERMISSION_DENIED`
9. Client-forged `createdAt` timestamp on `/scans/scan_1` -> `PERMISSION_DENIED`
10. Injecting private `inputPreview` field into `/threat_telemetry/evt_1` -> `PERMISSION_DENIED`
11. Mutating an immutable `ScanRecord` via `update` -> `PERMISSION_DENIED`
12. Unbounded `redFlags` array (>10 items) on `/scans/scan_1` -> `PERMISSION_DENIED`

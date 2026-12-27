# Security Specification — The Psychology Stem

## 1. Data Invariants
1. User PII (`email`, `phone`) is strictly isolated in `/users/{userId}/private/info` and readable only by the owner or a verified admin.
2. Users cannot self-assign `admin` role or mutate `verificationStatus` on their own psychologist profile.
3. Only a verified `psychologist` profile can receive appointment bookings; appointment documents are readable only by `clientUid`, `psychologistUid`, or a verified admin.
4. Once an appointment reaches a terminal status (`completed` or `cancelled`), non-admin updates are blocked.
5. Reviews require an existing `completed` appointment owned by `request.auth.uid` for the target `psychologistId`.
6. All string fields carry strict length caps matching `firebase-blueprint.json`, all IDs match `^[a-zA-Z0-9_\-]+$`, and timestamps match `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read on `/users/{uid}/private/info`
2. Cross-user read on another user's `/appointments/{id}`
3. Self-assigned role `role: "admin"` during `/users/{uid}` create
4. Shadow field `isVerified: true` injected on `/users/{uid}` create
5. Psychologist setting `verificationStatus: "verified"` on create or self-update
6. Spoofed admin email with `email_verified: false`
7. Client setting `paymentStatus: "verified"` directly on appointment create
8. Modifying a `completed` appointment as non-admin client
9. Submitting a review for an appointment belonging to another user or not `completed`
10. Over-length string (`message` > 2000 chars) on `/contactMessages/{id}`
11. Poisoned document ID containing invalid characters or > 128 chars
12. Non-admin listing `/contactMessages`

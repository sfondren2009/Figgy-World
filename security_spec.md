# Security Specification & Threat Model

## 1. Data Invariants
1. **Strict Ownership**: Every user profile, savings goal, transaction, expense, pet, inventory item, saved outfit, and room decoration belongs strictly to a single authenticated and email-verified user (`request.auth.uid == userId`).
2. **PII Isolation**: User emails and account settings live solely in `/users/{userId}` with `allow read` restricted to the owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). `/usernames/{usernameLower}` contains zero PII (only `uid`, `username`, `createdAt`) and denies `list` queries to prevent enumeration.
3. **Immutability & Anti-Tampering**:
   - `uid`, `ownerId`, `createdAt`, `unlockedAt`, `purchasedAt` are immutable after creation.
   - `SavingsTransaction` documents are immutable after creation (`allow update: if false;`) to preserve audit integrity.
   - `SavingsGoal` `status` transitions from `'active'` to `'completed'` and locks `rewardClaimed` once `true`.
4. **Server Timestamps**: All `createdAt`, `updatedAt`, `unlockedAt`, `purchasedAt` fields must equal `request.time`.
5. **Bounded Types & Sizes**: Every string has explicit `.size()` bounds, IDs match `^[a-zA-Z0-9_\\-]+$`, enums are allowlisted, and arrays (`claimedMilestones`) are capped (`<= 50`) with first-element type checks.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unverified Email Write**: Attempt to create `/users/{uid}` while `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
2. **Cross-Tenant Profile Read**: User B attempts `get` on `/users/{userA}` -> `PERMISSION_DENIED`.
3. **Username Collection Scrape**: Attacker attempts `list` on `/usernames` -> `PERMISSION_DENIED`.
4. **Username Hijack**: User B attempts to create `/usernames/taken_name` with `uid: userA` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: User adds `isAdmin: true` or `extraField: 1` when creating `/users/{uid}` -> `PERMISSION_DENIED`.
6. **Spoofed Timestamp**: Client passes a backdated timestamp instead of `request.time` for `createdAt` -> `PERMISSION_DENIED`.
7. **Owner ID Spoofing**: User A tries to create `/users/{userA}/goals/{goalId}` with `ownerId: userB` -> `PERMISSION_DENIED`.
8. **Negative Balance / Overflow**: User tries to set `coins: -50` or `targetAmount: 0` -> `PERMISSION_DENIED`.
9. **Transaction Tampering**: User tries to `update` an existing `SavingsTransaction` to increase `pointsEarned` -> `PERMISSION_DENIED`.
10. **ID Poisoning**: User tries to create a goal with a 500-character or invalid-character `goalId` -> `PERMISSION_DENIED`.
11. **Array Exhaustion**: User tries to write 100 items into `claimedMilestones` -> `PERMISSION_DENIED`.
12. **Immutable Field Mutation**: User tries to change `createdAt` or `uid` on `/users/{uid}` during an update -> `PERMISSION_DENIED`.

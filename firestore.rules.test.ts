/**
 * Security Rule Verification Harness for the Dirty Dozen Payloads.
 * Intended to be run against the Firebase Emulator Suite when installed locally.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Unverified Email Write', path: '/users/userA', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Cross-Tenant Profile Read', path: '/users/userA', operation: 'get', expect: 'PERMISSION_DENIED' },
  { name: 'Username Collection Scrape', path: '/usernames', operation: 'list', expect: 'PERMISSION_DENIED' },
  { name: 'Username Hijack', path: '/usernames/taken_name', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Shadow Field Injection', path: '/users/userA', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Spoofed Timestamp', path: '/users/userA/goals/g1', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Owner ID Spoofing', path: '/users/userA/goals/g1', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Negative Coins Balance', path: '/users/userA', operation: 'update', expect: 'PERMISSION_DENIED' },
  { name: 'Transaction Tampering', path: '/users/userA/transactions/t1', operation: 'update', expect: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning', path: '/users/userA/goals/' + 'x'.repeat(200), operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Array Exhaustion', path: '/users/userA', operation: 'update', expect: 'PERMISSION_DENIED' },
  { name: 'Immutable Field Mutation', path: '/users/userA', operation: 'update', expect: 'PERMISSION_DENIED' }
];

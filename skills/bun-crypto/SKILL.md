---
name: bun-crypto
description: "Bun's crypto toolkit: Bun.password (Argon2id/argon2i/argon2d/bcrypt), Bun.CryptoHasher/HMAC, Bun.hash variants, Bun.sha/SHA classes, Bun.secrets OS keychain, Bun.CSRF, crypto.getRandomValues, SubtleCrypto, and node:crypto. Use when hashing or verifying passwords, computing SHA/BLAKE/SHA3/MD5/CRC/xxHash/Murmur/CityHash checksums, storing credentials in the OS keychain, generating or verifying CSRF tokens, choosing Web Crypto algorithms, or checking node:crypto/BoringSSL gaps."
---

# Bun cryptography, hashing, secrets, CSRF

Bun-native password hashing, cryptographic and non-cryptographic hashing, OS keychain secrets, CSRF tokens, and Web Crypto/node:crypto compatibility.

## Rules

- Use Bun.password.hash/verify (async) in request handlers; hashSync/verifySync block the event loop.
- Default to argon2id; use bcrypt only for compatibility, and note bcrypt >72-byte passwords are SHA-512 pre-hashed.
- Bun.hash is non-cryptographic; use Bun.CryptoHasher, Bun.sha, or node:crypto for security-sensitive digests.
- Prefer Bun.CryptoHasher for incremental hashing/HMAC and Bun.sha or Bun.SHA* classes for one-shot SHA-2.
- Always pass an explicit Bun.CSRF secret and a sessionId in production; the default secret is per-thread and tokens fail across workers/restarts.
- Bun.secrets is experimental and local-tool oriented; use env/config for deployment secrets.
- Check node:crypto BoringSSL gaps (ed448/x448/rsa-pss/dsa/secp256k1, CCM/OCB/XTS) before porting Node code; prefer SubtleCrypto for ML-KEM.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Password hashing (Bun.password)](references/passwords.md) — Open when hashing or verifying passwords with Bun.password (argon2id/argon2i/argon2d/bcrypt).
- [Native hashing: CryptoHasher, Bun.hash, Bun.sha](references/hashing.md) — Open when choosing or calling Bun.CryptoHasher/HMAC, Bun.hash variants, or Bun.sha and SHA/MD5 classes.
- [OS keychain secrets and CSRF tokens](references/secrets-csrf.md) — Open when storing credentials in the OS keychain with Bun.secrets or issuing/verifying Bun.CSRF tokens.
- [Web Crypto and node:crypto compatibility](references/web-node-crypto.md) — Open when using crypto.subtle, crypto.getRandomValues, or node:crypto in Bun, or checking supported algorithms.

## Related skills

- `bun-code` (see-also) — Runtime utilities; Bun.randomUUIDv7 pointer and canonical Bun.hash cross-reference.
- `bun-web-apis` (see-also) — Web Crypto/CryptoKey globals and Web API conformance notes.
- `bun-node-compatibility` (see-also) — node:crypto compatibility status and Node migration checks.
- `bun-config` (see-also) — Sourcing CSRF secrets and application keys from `.env` and bunfig environment variables.
- `bun-http` (see-also) — Integrate Bun.CSRF tokens and Bun.password auth into Bun.serve handlers.

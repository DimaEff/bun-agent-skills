# Presigned URLs & Response redirects

> Reference for `bun-s3`. When generating presigned GET/PUT/DELETE/HEAD/POST URLs, controlling expiry, ACL, response content type/disposition, or redirecting clients to S3 with new Response(s3file).

| API | What | Replaces | Better | Worse | Since | Docs |
| --- | --- | --- | --- | --- | --- | --- |
| `s3file.presign({ expiresIn?, method?, acl?, type?, contentDisposition? }): string; client.presign(path, options?): string; S3Client.presign(path, options?): string` | Synchronous presigned URL (no network call); defaults GET, 86400 s (24 h) expiry; on file, client and static. | `@aws-sdk/s3-request-presigner`, `@aws-sdk/client-s3` | No round trip; supports GET/POST/PUT/DELETE/HEAD, custom expiry, ACLs, response-content-type and response-content-disposition (1.3.7). | Plain URL string with embedded credentials/signature — keep expiry short; `type`/`contentDisposition` become response-* query params. | 1.2.0 | [docs](https://bun.sh/docs/runtime/s3#presigning-urls) |
| `new Response(s3file) → 302 redirect with location header set to the presigned URL` | `new Response(s3file)` returns a 302 redirect to its presigned URL instead of downloading the object on the server. | `@aws-sdk/client-s3` | Saves server memory, time and bandwidth for downloads; ideal return value from Bun.serve handlers; no explicit presign call needed. | Status is 302 with no body; targets downloads (GET presigned URL), not uploads; client must follow redirects. | ≤1.4 | [docs](https://bun.sh/docs/runtime/s3#new-response-s3file) |

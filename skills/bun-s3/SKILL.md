---
name: bun-s3
description: "Bun's native S3 object storage API: Bun.s3, S3Client, S3File extending Blob, file(), write(), writer() multipart uploads, delete/unlink, exists, size, stat, list, presign, ACL/contentDisposition/contentEncoding/requestPayer/storageClass options, credentials env vars, custom endpoints (R2, MinIO, GCS, Spaces, Supabase), s3:// URLs and new Response(s3file). Use when storing or serving files in S3 or S3-compatible buckets, replacing @aws-sdk/client-s3 or @aws-sdk/lib-storage, generating presigned URLs, uploading large files, reading objects as Blob/Stream, or debugging ERR_S3_* errors."
---

# S3-compatible object storage

Bun's native S3 client (Bun.s3, S3Client, S3File): read, write, stream, multipart upload, list, stat and presign objects on AWS S3, Cloudflare R2, MinIO and other S3-compatible services.

## Rules

- Use `import { s3 } from "bun"` with S3_*/AWS_* env vars, or `new S3Client({ ... })` for explicit credentials; every method also accepts options per call (e.g. `s3.file(path, options)`).
- `s3.file(path)` is a lazy Blob-like reference: no network request until `.text()`, `.write()`, `.exists()`, `.stat()`, etc.; `new Response(s3file)` returns a 302 redirect to a presigned URL.
- For large uploads use `file.writer({ partSize, queueSize, retry })` (multipart) or `write()`; Bun 1.5 lowers memory for large multipart parts (partSize min/default 5 MiB).
- `presign()` is synchronous (no network call) and defaults to GET with 86400 s expiry; pass `expiresIn`, `method`, `acl`, `type` or `contentDisposition`.
- Use `await file.stat()` (or `client.stat(path)`) instead of the deprecated `S3File.size` (which is NaN); `size()` and `exists()` use HEAD requests.
- List with `client.list({ prefix, maxKeys, startAfter, continuationToken, fetchOwner })` (up to 1000 keys per page); paginate using `isTruncated` and `nextContinuationToken`.
- Bun 1.5 breaking changes: keys keep trailing slashes (`dir/` is not `dir`); a hostless `S3_ENDPOINT`/`AWS_ENDPOINT` throws `ERR_S3_INVALID_ENDPOINT` instead of falling back to AWS.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [S3 client, credentials, endpoints & options](references/client.md) — When creating Bun.s3 or new S3Client, configuring credentials/env vars/region/endpoint, using S3-compatible services, setting ACL/storageClass/requestPayer/content headers, using s3:// URLs, or handling S3 error codes.
- [S3File: reads, writes, multipart & metadata](references/files.md) — When reading, writing, slicing, streaming, listing, checking, statting or deleting objects: S3File, file(), write(), writer() multipart uploads, delete/unlink, exists, size, stat, list, text encoding.
- [Presigned URLs & Response redirects](references/presign.md) — When generating presigned GET/PUT/DELETE/HEAD/POST URLs, controlling expiry, ACL, response content type/disposition, or redirecting clients to S3 with new Response(s3file).

## Related skills

- `bun-file-io` (see-also) — S3File extends Blob; Bun.write(s3file, data) and Bun.file("s3://...") interop with Bun's file APIs.
- `bun-config` (see-also) — S3_*/AWS_* credentials, region and endpoint are read from .env or the process environment at startup.
- `bun-net` (see-also) — fetch supports s3:// URLs with the { s3 } option; S3 requests honor HTTP_PROXY/HTTPS_PROXY/NO_PROXY.
- `bun-http` (see-also) — new Response(s3file) returns a 302 redirect to a presigned URL in Bun.serve handlers.
- `bun-backend` (see-also) — Uploads, downloads and presigned URLs in backend services and APIs.

# R2 product image cleanup

## Intent

Prevent product images from being left in Cloudflare R2 when an admin cancels or replaces an upload, or when product deletion fails.

## Goals and limits

- Delete temporary uploads when the admin cancels the form or replaces an upload.
- Keep a product record if deleting its R2 image fails, and show the failure so the admin can retry.
- Apply the same fail-visible behavior when replacing a saved product image.
- Do not add a cleanup queue, worker, or migration. Existing orphaned objects are out of scope.

## Approaches

- **Synchronous cleanup (selected):** Add an authenticated endpoint to delete an uploaded object, clean up temporary uploads from the form, and fail product deletion or image replacement when R2 deletion fails. This is a small change that fits the existing API and lets the admin retry.
- **Retryable cleanup:** Record pending R2 deletions in the database and retry them later. This tolerates R2 outages better, but requires durable cleanup state and a retry mechanism.

The synchronous option is selected to keep this fix small. R2 and PostgreSQL cannot be changed atomically; a rare database failure after a successful R2 deletion can leave a product record pointing at a deleted image.

## Implementation scope

- Track image object IDs uploaded by the open product form; delete an unused upload when replaced or canceled, and retain the current upload after a successful save.
- Restrict the cleanup endpoint to generated objects belonging to this R2 bucket.
- Normalize a root-level public image URL to the correct object key.
- Stop swallowing R2 deletion errors in product deletion and saved-image replacement; surface errors to the admin instead of reporting success.
- Add service tests for invalid IDs, images still in use, successful deletion, and R2 deletion failure; type-check and build the frontend form changes.

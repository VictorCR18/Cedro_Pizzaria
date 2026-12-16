import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

function configureEnvironment() {
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
  process.env.JWT_SECRET = 'test-secret';
  process.env.NODE_ENV = 'test';
  process.env.CLOUDFLARE_R2_ENDPOINT = 'https://account.r2.cloudflarestorage.com';
  process.env.CLOUDFLARE_R2_ACCESS_KEY_ID = 'test-access-key';
  process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY = 'test-secret-key';
  process.env.CLOUDFLARE_R2_BUCKET_NAME = 'test-bucket';
  process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL = 'https://images.example.com';
}

async function loadDependencies() {
  configureEnvironment();
  const [{ deleteImage, deleteUploadedImage }, { prisma }, { DeleteObjectCommand, S3Client }] = await Promise.all([
    import('../src/services/r2.js'),
    import('../src/lib/prisma.js'),
    import('@aws-sdk/client-s3'),
  ]);
  return { deleteImage, deleteUploadedImage, prisma, DeleteObjectCommand, S3Client };
}

test('deletes an image URL when the configured public base has no path', async (t) => {
  const { deleteImage, DeleteObjectCommand, S3Client } = await loadDependencies();
  const send = mock.method(S3Client.prototype, 'send', async () => ({}));
  t.after(() => mock.restoreAll());

  const id = '123e4567-e89b-12d3-a456-426614174000.jpg';
  await deleteImage(`https://images.example.com/${id}`);

  assert.equal(send.mock.callCount(), 1);
  const command = send.mock.calls[0].arguments[0];
  assert.ok(command instanceof DeleteObjectCommand);
  assert.equal(command.input.Key, id);
});

function stubProductLookup(prisma: Awaited<ReturnType<typeof loadDependencies>>['prisma'], result: unknown) {
  const original = prisma.product.findFirst;
  let callCount = 0;
  Object.defineProperty(prisma.product, 'findFirst', {
    value: async () => {
      callCount += 1;
      return result;
    },
    configurable: true,
    writable: true,
  });
  return {
    callCount: () => callCount,
    restore: () => {
      Object.defineProperty(prisma.product, 'findFirst', {
        value: original,
        configurable: true,
        writable: true,
      });
    },
  };
}

test('rejects IDs that are not generated upload keys', async (t) => {
  const { deleteUploadedImage, prisma, S3Client } = await loadDependencies();
  const lookup = stubProductLookup(prisma, null);
  const send = mock.method(S3Client.prototype, 'send', async () => ({}));
  t.after(() => {
    lookup.restore();
    mock.restoreAll();
  });

  await assert.rejects(deleteUploadedImage('../other-object'), /Identificador de imagem inválido/);
  assert.equal(lookup.callCount(), 0);
  assert.equal(send.mock.callCount(), 0);
});

test('keeps an uploaded image while a product still references it', async (t) => {
  const { deleteUploadedImage, prisma, S3Client } = await loadDependencies();
  const lookup = stubProductLookup(prisma, { id: 'product-id' });
  const send = mock.method(S3Client.prototype, 'send', async () => ({}));
  t.after(() => {
    lookup.restore();
    mock.restoreAll();
  });

  await deleteUploadedImage('123e4567-e89b-12d3-a456-426614174000.jpg');

  assert.equal(lookup.callCount(), 1);
  assert.equal(send.mock.callCount(), 0);
});

test('deletes an unreferenced generated image from R2', async (t) => {
  const { deleteUploadedImage, prisma, DeleteObjectCommand, S3Client } = await loadDependencies();
  const lookup = stubProductLookup(prisma, null);
  const send = mock.method(S3Client.prototype, 'send', async () => ({}));
  t.after(() => {
    lookup.restore();
    mock.restoreAll();
  });

  const id = '123e4567-e89b-12d3-a456-426614174000.webp';
  await deleteUploadedImage(id);

  assert.equal(lookup.callCount(), 1);
  assert.equal(send.mock.callCount(), 1);
  const command = send.mock.calls[0].arguments[0];
  assert.ok(command instanceof DeleteObjectCommand);
  assert.equal(command.input.Key, id);
});

test('surfaces R2 deletion failures so the caller can keep the product', async (t) => {
  const { deleteUploadedImage, prisma, S3Client } = await loadDependencies();
  const lookup = stubProductLookup(prisma, null);
  const send = mock.method(S3Client.prototype, 'send', async () => {
    throw new Error('R2 unavailable');
  });
  t.after(() => {
    lookup.restore();
    mock.restoreAll();
  });

  await assert.rejects(
    deleteUploadedImage('123e4567-e89b-12d3-a456-426614174000.jpg'),
    /Falha ao remover imagem do Cloudflare R2/
  );
  assert.equal(lookup.callCount(), 1);
  assert.equal(send.mock.callCount(), 1);
});

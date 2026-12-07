import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { getServerEnv } from "@/config/env.server";

let client: S3Client | null = null;

/**
 * Neon object storage speaks the S3 API, so the standard AWS SDK works with a
 * custom endpoint and path-style addressing.
 */
export function getStorageClient(): S3Client {
  if (!client) {
    const env = getServerEnv();

    if (!env.AWS_ENDPOINT_URL_S3 || !env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY || !env.AWS_REGION) {
      throw new Error(
        "S3 storage is not configured. Add AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_REGION to .env.local.",
      );
    }

    client = new S3Client({
      region: env.AWS_REGION,
      endpoint: env.AWS_ENDPOINT_URL_S3,
      forcePathStyle: true,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      },
    });
  }

  return client;
}

export async function uploadObject({
  key,
  body,
  contentType,
}: {
  key: string;
  body: Uint8Array | string;
  contentType?: string;
}): Promise<{ bucket: string; key: string }> {
  const env = getServerEnv();

  await getStorageClient().send(
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );

  return { bucket: env.S3_BUCKET, key };
}

/** Short-lived signed download URL for private objects. */
export async function getObjectUrl(
  key: string,
  expiresInSeconds = 3600,
): Promise<string> {
  const env = getServerEnv();

  return getSignedUrl(
    getStorageClient(),
    new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
    { expiresIn: expiresInSeconds },
  );
}

export async function getObject(key: string) {
  const env = getServerEnv();

  return getStorageClient().send(
    new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
  );
}

export async function deleteObject(key: string): Promise<void> {
  const env = getServerEnv();

  await getStorageClient().send(
    new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
  );
}

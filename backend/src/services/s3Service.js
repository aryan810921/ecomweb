import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config/config.js';

const s3 = new S3Client({ region: config.awsRegion });
const urlExpirySeconds = 60 * 60;

export async function uploadImage({ key, buffer, contentType }) {
  await s3.send(new PutObjectCommand({ Bucket: config.s3Bucket, Key: key, Body: buffer, ContentType: contentType }));
}

export async function deleteImage(key) {
  await s3.send(new DeleteObjectCommand({ Bucket: config.s3Bucket, Key: key }));
}

export async function createImageUrl(key) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: config.s3Bucket, Key: key }), { expiresIn: urlExpirySeconds });
}

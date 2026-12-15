import AppError from "../../utils/AppError.js";

const isNotFound = (error) =>
  error?.$metadata?.httpStatusCode === 404 ||
  error?.name === "NoSuchKey" ||
  error?.name === "NotFound";

export const createS3Driver = async (config) => {
  const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
    DeleteObjectCommand,
  } = await import("@aws-sdk/client-s3");

  const { bucket, region, endpoint, accessKeyId, secretAccessKey, forcePathStyle } = config.s3;

  if (!bucket) {
    throw new Error("S3_BUCKET is required when STORAGE_DRIVER=s3");
  }

  const client = new S3Client({
    region,
    endpoint: endpoint || undefined,
    forcePathStyle,
    credentials:
      accessKeyId && secretAccessKey
        ? { accessKeyId, secretAccessKey }
        : undefined,
  });

  return {
    save: async (buffer, { key, contentType = "application/pdf" }) => {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: buffer,
          ContentType: contentType,
        }),
      );

      return key;
    },

    createReadStream: async (key) => {
      try {
        const response = await client.send(
          new GetObjectCommand({ Bucket: bucket, Key: key }),
        );

        if (!response.Body) {
          throw new AppError("Resume file not found", 404);
        }

        return response.Body;
      } catch (error) {
        if (isNotFound(error)) {
          throw new AppError("Resume file not found", 404);
        }

        throw error;
      }
    },

    exists: async (key) => {
      try {
        await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
        return true;
      } catch (error) {
        if (isNotFound(error)) {
          return false;
        }

        throw error;
      }
    },

    remove: async (key) => {
      try {
        await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
      } catch {
        // Removal is best effort; a stale object is harmless.
      }
    },
  };
};

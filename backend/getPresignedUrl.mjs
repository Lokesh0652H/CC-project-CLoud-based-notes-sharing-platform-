import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client();
const BUCKET_NAME = process.env.UPLOAD_BUCKET_NAME;

export const handler = async (event) => {
  try {
    const { filename, fileType, title, subject } = JSON.parse(event.body || "{}");
    const userId = event.requestContext?.authorizer?.claims?.sub || "anonymous";

    if (!filename || !fileType) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing filename or fileType" }) };
    }

    const uniqueId = Date.now().toString() + "-" + Math.random().toString(36).substr(2, 5);
    const key = `user-uploads/${userId}/${uniqueId}-${filename}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      ContentType: fileType,
      Metadata: {
        title: encodeURIComponent(title || "Untitled"),
        subject: encodeURIComponent(subject || "General"),
        userid: userId,
      },
      // CORS requires allowing PUT, ensuring the bucket has proper CORS policy
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({
        uploadUrl,
        key,
        userId,
      }),
    };
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({ error: "Failed to generate presigned URL" }),
    };
  }
};

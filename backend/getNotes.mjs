import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const client = new DynamoDBClient();
const docClient = DynamoDBDocumentClient.from(client);
const s3Client = new S3Client();

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const userId = event.requestContext?.authorizer?.claims?.sub || "anonymous";

    const command = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: {
        ":uid": userId,
      },
    });

    const response = await docClient.send(command);

    const items = await Promise.all((response.Items || []).map(async (item) => {
      if (item.fileKey && item.fileUrl) {
         try {
           let bucketName = process.env.UPLOAD_BUCKET_NAME;
           if (!bucketName) {
             const url = new URL(item.fileUrl);
             bucketName = url.hostname.split('.')[0];
           }
           const getObjCommand = new GetObjectCommand({
             Bucket: bucketName,
             Key: item.fileKey,
             ResponseContentDisposition: `attachment; filename="${encodeURIComponent(item.title || 'note')}"`
           });
           const signedUrl = await getSignedUrl(s3Client, getObjCommand, { expiresIn: 3600 });
           item.fileUrl = signedUrl; 
         } catch (e) {
           console.error("Error signing url for note", item.noteId, e);
         }
      }
      return item;
    }));

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify(items),
    };
  } catch (error) {
    console.error("Error fetching notes:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({ error: "Failed to fetch notes" }),
    };
  }
};

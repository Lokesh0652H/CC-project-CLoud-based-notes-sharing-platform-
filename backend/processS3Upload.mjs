import { S3Client, HeadObjectCommand } from "@aws-sdk/client-s3";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand, DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const s3 = new S3Client();
const dynamodb = new DynamoDBClient();
const docClient = DynamoDBDocumentClient.from(dynamodb);

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    for (const record of event.Records) {
      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));

      console.log(`Processing upload: bucket=${bucket}, key=${key}`);

      // Fetch metadata from S3 object
      const headOjectCmd = new HeadObjectCommand({ Bucket: bucket, Key: key });
      const headResult = await s3.send(headOjectCmd);
      
      const metadata = headResult.Metadata || {};
      const title = decodeURIComponent(metadata.title || "Untitled");
      const subject = decodeURIComponent(metadata.subject || "General");
      const userId = metadata.userid || "anonymous";

      // Insert record to DynamoDB
      const noteId = Date.now().toString(); // Use timestamp as unique sort key and ID
      
      await docClient.send(new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          userId: userId,
          noteId: noteId,
          title: title,
          subject: subject,
          fileKey: key,
          fileUrl: `https://${bucket}.s3.amazonaws.com/${key}`,
          uploadTimestamp: Date.now(),
          isFavorite: false
        }
      }));

      console.log(`Successfully saved metadata for ${key}`);
    }
    return { statusCode: 200, body: "Processed" };
  } catch (error) {
    console.error("Error processing S3 upload:", error);
    throw error;
  }
};

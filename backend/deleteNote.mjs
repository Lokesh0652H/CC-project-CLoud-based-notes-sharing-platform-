import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const docClient = DynamoDBDocumentClient.from(new DynamoDBClient());
const s3 = new S3Client();

const TABLE_NAME = process.env.TABLE_NAME;
const BUCKET_NAME = process.env.UPLOAD_BUCKET_NAME;

export const handler = async (event) => {
  try {
    const userId = event.requestContext?.authorizer?.claims?.sub || "anonymous";
    const noteId = event.pathParameters?.id;

    if (!noteId) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing noteId" }) };
    }

    // 1. Verify note belongs to user and get fileKey
    const getResult = await docClient.send(new GetCommand({
      TableName: TABLE_NAME,
      Key: { userId, noteId }
    }));

    const note = getResult.Item;
    if (!note) {
      return { statusCode: 404, body: JSON.stringify({ error: "Note not found or unauthorized" }) };
    }

    // 2. Delete from S3
    if (note.fileKey) {
      await s3.send(new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: note.fileKey
      }));
    }

    // 3. Delete from DynamoDB
    await docClient.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { userId, noteId }
    }));

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({ message: "Deleted successfully" }),
    };
  } catch (error) {
    console.error("Error deleting note:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({ error: "Failed to delete note" }),
    };
  }
};

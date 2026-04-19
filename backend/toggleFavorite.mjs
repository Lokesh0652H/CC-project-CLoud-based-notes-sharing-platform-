import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient();
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const userId = event.requestContext?.authorizer?.claims?.sub || "anonymous";
    const noteId = event.pathParameters?.id;
    const { isFavorite } = JSON.parse(event.body || "{}");

    if (!noteId || typeof isFavorite !== "boolean") {
      return { statusCode: 400, body: JSON.stringify({ error: "Invalid request payload" }) };
    }

    const command = new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { userId, noteId },
      UpdateExpression: "SET isFavorite = :fav",
      ExpressionAttributeValues: {
        ":fav": isFavorite,
      },
      ReturnValues: "ALL_NEW"
    });

    const response = await docClient.send(command);

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify(response.Attributes),
    };
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return {
      statusCode: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify({ error: "Failed to toggle favorite" }),
    };
  }
};

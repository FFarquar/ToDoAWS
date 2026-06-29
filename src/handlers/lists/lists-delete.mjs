import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const listId = event.pathParameters?.listId;
    if (!listId) {
      return { statusCode: 400, body: JSON.stringify({ message: 'listId is required' }) };
    }

    // Fetch all records for this list (metadata + all items)
    const result = await ddb.send(new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk',
      ExpressionAttributeValues: { ':pk': `LIST#${listId}` },
    }));

    const items = result.Items || [];
    if (items.length === 0) {
      return { statusCode: 404, body: JSON.stringify({ message: 'List not found' }) };
    }

    // Batch delete in chunks of 25
    for (let i = 0; i < items.length; i += 25) {
      const chunk = items.slice(i, i + 25);
      await ddb.send(new BatchWriteCommand({
        RequestItems: {
          [TABLE_NAME]: chunk.map(item => ({
            DeleteRequest: { Key: { PK: item.PK, SK: item.SK } }
          }))
        }
      }));
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'List deleted', listId }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: err.message }) };
  }
};

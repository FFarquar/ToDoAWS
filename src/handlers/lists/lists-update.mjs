import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const listId = event.pathParameters?.listId;
    if (!listId) {
      return { statusCode: 400, body: JSON.stringify({ message: 'listId is required' }) };
    }

    const body = JSON.parse(event.body || '{}');
    const name = (body.name || '').trim();

    if (!name) {
      return { statusCode: 400, body: JSON.stringify({ message: 'List name is required' }) };
    }

    await ddb.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: `LIST#${listId}`, SK: 'METADATA' },
      UpdateExpression: 'SET #name = :name, updatedDate = :updatedDate',
      ExpressionAttributeNames: { '#name': 'name' },
      ExpressionAttributeValues: {
        ':name': name,
        ':updatedDate': new Date().toISOString(),
      },
      ConditionExpression: 'attribute_exists(PK)',
    }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'List updated', listId, name }),
    };
  } catch (err) {
    if (err.name === 'ConditionalCheckFailedException') {
      return { statusCode: 404, body: JSON.stringify({ message: 'List not found' }) };
    }
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: err.message }) };
  }
};

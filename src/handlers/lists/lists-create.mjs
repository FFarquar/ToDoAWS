import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import crypto from 'node:crypto';

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || '{}');
    const name = (body.name || '').trim();

    if (!name) {
      return { statusCode: 400, body: JSON.stringify({ message: 'List name is required' }) };
    }

    const authContext = event.requestContext?.authorizer?.lambda || {};
    const listId = crypto.randomUUID();

    const item = {
      PK: `LIST#${listId}`,
      SK: 'METADATA',
      entityType: 'LIST',
      listId,
      name,
      createdBy: authContext.loginID || 'unknown',
      createdDate: new Date().toISOString(),
    };

    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: err.message }) };
  }
};

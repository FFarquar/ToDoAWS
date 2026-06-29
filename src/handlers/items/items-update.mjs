import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

export const handler = async (event) => {
  try {
    const { listId, itemId } = event.pathParameters || {};
    if (!listId || !itemId) {
      return { statusCode: 400, body: JSON.stringify({ message: 'listId and itemId are required' }) };
    }

    const body = JSON.parse(event.body || '{}');

    const updateParts = [];
    const names = {};
    const values = { ':updatedDate': new Date().toISOString() };

    if (body.text !== undefined) {
      updateParts.push('#text = :text');
      names['#text'] = 'text';
      values[':text'] = body.text.trim();
    }

    if (body.completed !== undefined) {
      updateParts.push('completed = :completed');
      values[':completed'] = Boolean(body.completed);
    }

    if (updateParts.length === 0) {
      return { statusCode: 400, body: JSON.stringify({ message: 'No fields to update' }) };
    }

    updateParts.push('updatedDate = :updatedDate');

    await ddb.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: `LIST#${listId}`, SK: `ITEM#${itemId}` },
      UpdateExpression: `SET ${updateParts.join(', ')}`,
      ExpressionAttributeNames: Object.keys(names).length ? names : undefined,
      ExpressionAttributeValues: values,
      ConditionExpression: 'attribute_exists(PK)',
    }));

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Item updated', listId, itemId }),
    };
  } catch (err) {
    if (err.name === 'ConditionalCheckFailedException') {
      return { statusCode: 404, body: JSON.stringify({ message: 'Item not found' }) };
    }
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ message: err.message }) };
  }
};

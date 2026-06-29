// Run: node dataSeeding/seedData.mjs
// Seeds sample todo lists and items into the staging DynamoDB table.
// Requires AWS credentials with DynamoDB write access.

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({ region: 'ap-southeast-2' });
const ddb = DynamoDBDocumentClient.from(client);

const TABLE_NAME = 'TODOAWS-STAGING-Data';

const records = [
  // Lists
  {
    PK: 'LIST#list-001',
    SK: 'METADATA',
    entityType: 'LIST',
    listId: 'list-001',
    name: 'Shopping',
    createdBy: 'Dean_P',
    createdDate: '2026-01-01T00:00:00.000Z',
  },
  {
    PK: 'LIST#list-002',
    SK: 'METADATA',
    entityType: 'LIST',
    listId: 'list-002',
    name: 'Work Tasks',
    createdBy: 'Dean_P',
    createdDate: '2026-01-02T00:00:00.000Z',
  },
  {
    PK: 'LIST#list-003',
    SK: 'METADATA',
    entityType: 'LIST',
    listId: 'list-003',
    name: 'Home Projects',
    createdBy: 'Jenny_P',
    createdDate: '2026-01-03T00:00:00.000Z',
  },

  // Items for Shopping
  { PK: 'LIST#list-001', SK: 'ITEM#item-001', entityType: 'ITEM', listId: 'list-001', itemId: 'item-001', text: 'Buy milk', completed: false, createdDate: '2026-01-01T01:00:00.000Z' },
  { PK: 'LIST#list-001', SK: 'ITEM#item-002', entityType: 'ITEM', listId: 'list-001', itemId: 'item-002', text: 'Buy bread', completed: true, createdDate: '2026-01-01T02:00:00.000Z' },
  { PK: 'LIST#list-001', SK: 'ITEM#item-003', entityType: 'ITEM', listId: 'list-001', itemId: 'item-003', text: 'Buy eggs', completed: false, createdDate: '2026-01-01T03:00:00.000Z' },
  { PK: 'LIST#list-001', SK: 'ITEM#item-004', entityType: 'ITEM', listId: 'list-001', itemId: 'item-004', text: 'Buy coffee', completed: false, createdDate: '2026-01-01T04:00:00.000Z' },

  // Items for Work Tasks
  { PK: 'LIST#list-002', SK: 'ITEM#item-005', entityType: 'ITEM', listId: 'list-002', itemId: 'item-005', text: 'Finish quarterly report', completed: false, createdDate: '2026-01-02T01:00:00.000Z' },
  { PK: 'LIST#list-002', SK: 'ITEM#item-006', entityType: 'ITEM', listId: 'list-002', itemId: 'item-006', text: 'Send team update email', completed: true, createdDate: '2026-01-02T02:00:00.000Z' },
  { PK: 'LIST#list-002', SK: 'ITEM#item-007', entityType: 'ITEM', listId: 'list-002', itemId: 'item-007', text: 'Review pull requests', completed: false, createdDate: '2026-01-02T03:00:00.000Z' },

  // Items for Home Projects
  { PK: 'LIST#list-003', SK: 'ITEM#item-008', entityType: 'ITEM', listId: 'list-003', itemId: 'item-008', text: 'Paint back fence', completed: false, createdDate: '2026-01-03T01:00:00.000Z' },
  { PK: 'LIST#list-003', SK: 'ITEM#item-009', entityType: 'ITEM', listId: 'list-003', itemId: 'item-009', text: 'Fix leaking tap', completed: true, createdDate: '2026-01-03T02:00:00.000Z' },
];

for (const record of records) {
  await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: record }));
  console.log('Seeded:', record.SK === 'METADATA' ? `List: ${record.name}` : `Item: ${record.text}`);
}

console.log('\nDone. Data seeded to', TABLE_NAME);

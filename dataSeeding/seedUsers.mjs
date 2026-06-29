// Run: node dataSeeding/seedUsers.mjs
// Seeds admin and regular user accounts into the staging DynamoDB table.
// Requires AWS credentials with DynamoDB write access.
// Password for all seeded users: password123

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({ region: 'ap-southeast-2' });
const ddb = DynamoDBDocumentClient.from(client);

const TABLE_NAME = 'TODOAWS-STAGING-Data';

const users = [
  {
    PK: 'USER#Dean_P',
    SK: 'PROFILE',
    entityType: 'USER',
    loginID: 'Dean_P',
    role: 'ADMIN',
    active: true,
    // bcrypt hash for "password123"
    passwordHash: '$2a$10$FXXV8JUy.YhZEQs2V.Wv/O75bxhdRHC2gq3SvCGOAkfZtylDp9xni',
    createdDate: new Date().toISOString(),
  },
  {
    PK: 'USER#Jenny_P',
    SK: 'PROFILE',
    entityType: 'USER',
    loginID: 'Jenny_P',
    role: 'USER',
    active: true,
    passwordHash: '$2a$10$FXXV8JUy.YhZEQs2V.Wv/O75bxhdRHC2gq3SvCGOAkfZtylDp9xni',
    createdDate: new Date().toISOString(),
  },
];

for (const user of users) {
  await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: user }));
  console.log('Seeded user:', user.loginID, '(', user.role, ')');
}

console.log('Done. Users seeded to', TABLE_NAME);

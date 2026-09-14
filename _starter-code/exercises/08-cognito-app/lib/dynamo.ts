import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";

/**
 * A single DynamoDB Document client for the whole app.
 *
 * The NextAuth DynamoDB adapter stores users, accounts, sessions, and
 * verification tokens in ONE table (single-table design) keyed by pk/sk.
 * In production, prefer an IAM role over static keys.
 */
const config: ConstructorParameters<typeof DynamoDBClient>[0] = {
  region: process.env.AWS_REGION,
};

// Only pass static credentials if provided (local dev). Otherwise the SDK's
// default provider chain (IAM role, SSO, etc.) is used.
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  config.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

export const dynamo = DynamoDBDocument.from(new DynamoDBClient(config), {
  marshallOptions: {
    convertEmptyValues: true,
    removeUndefinedValues: true,
    convertClassInstanceToMap: true,
  },
});

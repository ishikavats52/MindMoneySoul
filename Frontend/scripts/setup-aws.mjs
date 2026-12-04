import fs from "node:fs";
import path from "node:path";
import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
  waitUntilTableExists,
} from "@aws-sdk/client-dynamodb";
import {
  S3Client,
  CreateBucketCommand,
  HeadBucketCommand,
  PutPublicAccessBlockCommand,
} from "@aws-sdk/client-s3";

function loadDotEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

const region = process.env.AWS_REGION || "ap-south-1";
const tableName = process.env.DYNAMODB_TABLE_NAME || "MindMoneySoul";
const bucketName = process.env.AWS_S3_BUCKET || "";

async function ensureDynamoTable() {
  const client = new DynamoDBClient({
    region,
    ...(process.env.DYNAMODB_ENDPOINT
      ? { endpoint: process.env.DYNAMODB_ENDPOINT }
      : {}),
  });

  try {
    await client.send(new DescribeTableCommand({ TableName: tableName }));
    console.log(`DynamoDB table "${tableName}" already exists in ${region}.`);
    return;
  } catch (err) {
    if (err?.name !== "ResourceNotFoundException") {
      throw err;
    }
  }

  console.log(`Creating DynamoDB table "${tableName}" in ${region}...`);
  await client.send(
    new CreateTableCommand({
      TableName: tableName,
      BillingMode: "PAY_PER_REQUEST",
      AttributeDefinitions: [
        { AttributeName: "PK", AttributeType: "S" },
        { AttributeName: "SK", AttributeType: "S" },
        { AttributeName: "GSI1PK", AttributeType: "S" },
        { AttributeName: "GSI1SK", AttributeType: "S" },
        { AttributeName: "GSI2PK", AttributeType: "S" },
        { AttributeName: "GSI2SK", AttributeType: "S" },
      ],
      KeySchema: [
        { AttributeName: "PK", KeyType: "HASH" },
        { AttributeName: "SK", KeyType: "RANGE" },
      ],
      GlobalSecondaryIndexes: [
        {
          IndexName: "GSI1",
          KeySchema: [
            { AttributeName: "GSI1PK", KeyType: "HASH" },
            { AttributeName: "GSI1SK", KeyType: "RANGE" },
          ],
          Projection: { ProjectionType: "ALL" },
        },
        {
          IndexName: "GSI2",
          KeySchema: [
            { AttributeName: "GSI2PK", KeyType: "HASH" },
            { AttributeName: "GSI2SK", KeyType: "RANGE" },
          ],
          Projection: { ProjectionType: "ALL" },
        },
      ],
    })
  );

  await waitUntilTableExists({ client, maxWaitTime: 120 }, { TableName: tableName });
  console.log(`DynamoDB table "${tableName}" is ACTIVE.`);
}

async function ensureS3Bucket() {
  if (!bucketName) {
    console.log("AWS_S3_BUCKET not set; skipping S3 bucket check (local credential disk fallback remains active).");
    return;
  }

  const s3 = new S3Client({ region });
  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucketName }));
    console.log(`S3 bucket "${bucketName}" is reachable in ${region}.`);
    return;
  } catch (err) {
    const code = err?.$metadata?.httpStatusCode;
    if (code && code !== 404) {
      throw err;
    }
  }

  console.log(`Creating private S3 bucket "${bucketName}" in ${region}...`);
  await s3.send(
    new CreateBucketCommand({
      Bucket: bucketName,
      ...(region !== "us-east-1"
        ? { CreateBucketConfiguration: { LocationConstraint: region } }
        : {}),
    })
  );

  await s3.send(
    new PutPublicAccessBlockCommand({
      Bucket: bucketName,
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: true,
        IgnorePublicAcls: true,
        BlockPublicPolicy: true,
        RestrictPublicBuckets: true,
      },
    })
  );
  console.log(`S3 bucket "${bucketName}" created with Public Access Blocked.`);
}

async function main() {
  await ensureDynamoTable();
  await ensureS3Bucket();
  console.log("AWS DynamoDB + S3 setup complete.");
}

main().catch((err) => {
  console.error("AWS setup failed:", err);
  process.exit(1);
});

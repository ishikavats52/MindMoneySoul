import "server-only";
import crypto from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  TransactWriteCommand,
  BatchGetCommand,
  type QueryCommandInput,
  type TransactWriteCommandInput,
} from "@aws-sdk/lib-dynamodb";

export const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "MindMoneySoul";
export const AWS_REGION = process.env.AWS_REGION || "ap-south-1";

const globalForAdminDdb = globalThis as unknown as {
  __mmsAdminDdb?: DynamoDBDocumentClient;
};

function createDocClient(): DynamoDBDocumentClient {
  const client = new DynamoDBClient({
    region: AWS_REGION,
    ...(process.env.DYNAMODB_ENDPOINT
      ? { endpoint: process.env.DYNAMODB_ENDPOINT }
      : {}),
  });
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: false,
    },
  });
}

export const ddb: DynamoDBDocumentClient =
  globalForAdminDdb.__mmsAdminDdb ?? createDocClient();

if (process.env.NODE_ENV !== "production") {
  globalForAdminDdb.__mmsAdminDdb = ddb;
}

export function newId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export async function ddbGet<T>(pk: string, sk: string): Promise<T | null> {
  const res = await ddb.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: sk },
    })
  );
  return (res.Item as T | undefined) ?? null;
}

export async function ddbPut(
  item: Record<string, unknown>,
  conditionExpression?: string
): Promise<void> {
  await ddb.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
      ...(conditionExpression ? { ConditionExpression: conditionExpression } : {}),
    })
  );
}

export async function ddbUpdate(params: {
  pk: string;
  sk: string;
  updates: Record<string, unknown>;
}): Promise<Record<string, unknown> | null> {
  const entries = Object.entries(params.updates).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return null;

  const names: Record<string, string> = {};
  const values: Record<string, unknown> = {};
  const sets: string[] = [];

  entries.forEach(([key, val], idx) => {
    const n = `#k${idx}`;
    const v = `:v${idx}`;
    names[n] = key;
    values[v] = val;
    sets.push(`${n} = ${v}`);
  });

  const res = await ddb.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: params.pk, SK: params.sk },
      UpdateExpression: `SET ${sets.join(", ")}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ReturnValues: "ALL_NEW",
    })
  );
  return (res.Attributes as Record<string, unknown> | undefined) ?? null;
}

export async function ddbDelete(pk: string, sk: string): Promise<void> {
  await ddb.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: sk },
    })
  );
}

export async function ddbQuery<T>(input: {
  indexName?: "GSI1" | "GSI2";
  pkName?: string;
  pkValue: string;
  skPrefix?: string;
  skName?: string;
  scanIndexForward?: boolean;
  limit?: number;
}): Promise<T[]> {
  const pkAttr =
    input.pkName ||
    (input.indexName === "GSI1"
      ? "GSI1PK"
      : input.indexName === "GSI2"
      ? "GSI2PK"
      : "PK");
  const skAttr =
    input.skName ||
    (input.indexName === "GSI1"
      ? "GSI1SK"
      : input.indexName === "GSI2"
      ? "GSI2SK"
      : "SK");

  const names: Record<string, string> = { "#pk": pkAttr };
  const values: Record<string, unknown> = { ":pk": input.pkValue };
  let keyCondition = "#pk = :pk";

  if (input.skPrefix) {
    names["#sk"] = skAttr;
    values[":sk"] = input.skPrefix;
    keyCondition += " AND begins_with(#sk, :sk)";
  }

  const results: T[] = [];
  let exclusiveStartKey: Record<string, unknown> | undefined;

  do {
    const params: QueryCommandInput = {
      TableName: TABLE_NAME,
      ...(input.indexName ? { IndexName: input.indexName } : {}),
      KeyConditionExpression: keyCondition,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ScanIndexForward: input.scanIndexForward ?? true,
      ...(input.limit ? { Limit: input.limit - results.length } : {}),
      ...(exclusiveStartKey ? { ExclusiveStartKey: exclusiveStartKey } : {}),
    };

    const res = await ddb.send(new QueryCommand(params));
    if (res.Items) {
      results.push(...(res.Items as T[]));
    }
    exclusiveStartKey = res.LastEvaluatedKey as Record<string, unknown> | undefined;
    if (input.limit && results.length >= input.limit) break;
  } while (exclusiveStartKey);

  return results;
}

export async function ddbBatchGet<T>(
  keys: { PK: string; SK: string }[]
): Promise<T[]> {
  if (keys.length === 0) return [];
  const results: T[] = [];
  for (let i = 0; i < keys.length; i += 100) {
    const chunk = keys.slice(i, i + 100);
    const res = await ddb.send(
      new BatchGetCommand({
        RequestItems: {
          [TABLE_NAME]: { Keys: chunk },
        },
      })
    );
    const items = res.Responses?.[TABLE_NAME] as T[] | undefined;
    if (items) results.push(...items);
  }
  return results;
}

export async function ddbTransact(
  items: NonNullable<TransactWriteCommandInput["TransactItems"]>
): Promise<void> {
  if (items.length === 0) return;
  await ddb.send(
    new TransactWriteCommand({
      TransactItems: items,
    })
  );
}

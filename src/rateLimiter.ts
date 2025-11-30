import {
  DynamoDBClient,
  GetItemCommand,
  PutItemCommand,
} from "@aws-sdk/client-dynamodb";

const dynamo = new DynamoDBClient({});

const RATE_LIMIT_TABLE = process.env.RATE_LIMIT_TABLE!;
const MAX_UPLOADS_PER_MINUTE = Number(process.env.MAX_UPLOADS_PER_MINUTE ?? 20);
const WINDOW_MS = 60_000;

export class RateLimitError extends Error {
  name = "RateLimitExceeded";
}

export const checkRateLimit = async (clientId: string): Promise<void> => {
  const now = Date.now();

  const result = await dynamo.send(
    new GetItemCommand({
      TableName: RATE_LIMIT_TABLE,
      Key: { clientId: { S: clientId } },
      ConsistentRead: true,
    })
  );

  let count = 1;
  let windowStart = now;

  if (result.Item?.windowStart?.N && result.Item?.count?.N) {
    const storedStart = Number(result.Item.windowStart.N);
    const storedCount = Number(result.Item.count.N);

    if (now - storedStart < WINDOW_MS) {
      count = storedCount + 1;
      windowStart = storedStart;
    }
  }

  if (count > MAX_UPLOADS_PER_MINUTE) {
    throw new RateLimitError("Too many requests");
  }

  await dynamo.send(
    new PutItemCommand({
      TableName: RATE_LIMIT_TABLE,
      Item: {
        clientId: { S: clientId },
        windowStart: { N: windowStart.toString() },
        count: { N: count.toString() },
      },
    })
  );
};

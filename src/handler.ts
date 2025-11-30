import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import {
  DynamoDBClient,
  PutItemCommand,
  GetItemCommand,
  DeleteItemCommand,
} from "@aws-sdk/client-dynamodb";
import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";

const s3 = new S3Client({});
const dynamo = new DynamoDBClient({});

const BUCKET_NAME = process.env.BUCKET_NAME!;
const TABLE_NAME = process.env.TABLE_NAME!;

const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  const method = event.requestContext.http.method;
  const path = event.rawPath;

  try {
    if (method === "POST" && path === "/upload") {
      if (!event.body) {
        return {
          statusCode: 400,
          body: JSON.stringify({ message: "No file provided" }),
        };
      }

      const buffer = Buffer.from(
        event.body,
        event.isBase64Encoded ? "base64" : "utf-8"
      );

      const imageId = generateId();
      const key = `uploads/${imageId}.jpg`;

      await s3.send(
        new PutObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: "image/jpeg",
        })
      );

      await dynamo.send(
        new PutItemCommand({
          TableName: TABLE_NAME,
          Item: {
            imageId: { S: imageId },
            s3Key: { S: key },
            createdAt: { N: `${Date.now()}` },
          },
        })
      );

      return {
        statusCode: 200,
        body: JSON.stringify({ message: "Uploaded", imageId }),
      };
    }

    if (method === "GET" && path.startsWith("/image/")) {
      const imageId = path.split("/")[2];

      const result = await dynamo.send(
        new GetItemCommand({
          TableName: TABLE_NAME,
          Key: { imageId: { S: imageId } },
        })
      );

      if (!result.Item) {
        return { statusCode: 404, body: JSON.stringify({ message: "Image not found" }) };
      }

      const key = result.Item.s3Key.S;

      const object = await s3.send(
        new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
        })
      );

const streamToBuffer = (stream: NodeJS.ReadableStream): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    stream.on("error", reject);
    stream.on("end", () => resolve(Buffer.concat(chunks)));
  });

const buffer = await streamToBuffer(object.Body as NodeJS.ReadableStream);

      return {
        statusCode: 200,
        headers: { "Content-Type": "image/jpeg" },
        body: buffer.toString("base64"),
        isBase64Encoded: true,
      };
    }

    if (method === "DELETE" && path.startsWith("/image/")) {
      const imageId = path.split("/")[2];

      const result = await dynamo.send(
        new GetItemCommand({
          TableName: TABLE_NAME,
          Key: { imageId: { S: imageId } },
        })
      );

      if (!result.Item) {
        return { statusCode: 404, body: "Image not found" };
      }

      const key = result.Item.s3Key.S;

      await s3.send(new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }));
      await dynamo.send(
        new DeleteItemCommand({ TableName: TABLE_NAME, Key: { imageId: { S: imageId } } })
      );

      return {
        statusCode: 200,
        body: JSON.stringify({ message: "Image deleted", imageId }),
      };
    }

    return { statusCode: 400, body: JSON.stringify({ message: "Invalid route" }) };
  } catch (err: any) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: err.message ?? "Internal error" }),
    };
  }
};

# Serverless Image Upload Service

A simple backend-only image upload and retrieval service built using:

- **AWS Lambda** (single function with routing)
- **Amazon S3** (image storage)
- **Amazon DynamoDB** (image metadata)
- **TypeScript + Jest** for implementation and tests

---

## Live Deployment

The service is already deployed and publicly accessible via **Lambda Function URL**:

```text
Base URL:
https://v2w3trhf5xkr7e6rr7oelh2nnm0tlgdl.lambda-url.ap-south-1.on.aws

API Endpoints
1. Upload Image

Endpoint

POST /upload


Description

Accepts a binary image payload (e.g. image/jpeg)

Stores the image in S3

Stores metadata in DynamoDB (imageId -> s3Key)

Returns a unique imageId

Example (curl)

BASE_URL="https://v2w3trhf5xkr7e6rr7oelh2nnm0tlgdl.lambda-url.ap-south-1.on.aws"

curl -X POST "$BASE_URL/upload" \
  --data-binary "@example.jpg" \
  -H "Content-Type: image/jpeg"


Response

{
  "message": "Uploaded",
  "imageId": "1764537200929-z1fzea"
}

2. Retrieve Image

Endpoint

GET /image/{imageId}

# 📦 Serverless Image Upload Service (Lambda + S3 + DynamoDB)

A serverless backend service for uploading, retrieving, and deleting images via an HTTP API using AWS Lambda.

### 🔗 Live Endpoint
Base URL:
`https://v2w3trhf5xkr7e6rr7oelh2nnm0tlgdl.lambda-url.ap-south-1.on.aws`

---

## 🚀 Features
| Feature | Status |
|---------|--------|
| Upload image | ✅ |
| Retrieve image | ✅ |
| Delete image | ✅ |
| Rate limit uploads | ⚙ Optional |
| DynamoDB metadata | ✅ |
| Unit tests | 🧪 Running |
| Infrastructure as Code | 🛠 Provided via SAM template |

---

## Running Tests

```bash
npm test
API Usage
Upload Image
curl -X POST "$BASE_URL/upload" \
 --data-binary "@example.jpg" \
 -H "Content-Type: image/jpeg"

Retrieve Image
curl "$BASE_URL/image/<imageId>" --output output.jpg

Delete Image
curl -X DELETE "$BASE_URL/image/<imageId>"

Project Structure
image-service
 ├── src
 │   ├── handler.ts
 │   └── rateLimiter.ts
 ├── tests
 │   └── handler.test.ts
 ├── template.yaml
 ├── tsconfig.json
 ├── jest.config.cjs
 ├── package.json
 └── README.md

Deployment (SAM)
sam build
sam deploy --guided

Architecture

AWS Lambda → S3 + DynamoDB

Lambda routes:

POST   /upload
GET    /image/{id}
DELETE /image/{id}

Author: Aniruddha Mitra

Description

Looks up imageId in DynamoDB

Reads corresponding object from S3

Returns the image as a base64-encoded payload with Content-Type: image/jpeg

Example (curl)

curl "$BASE_URL/image/1764537200929-z1fzea" --output downloaded.jpg

3. Delete Image

Endpoint

DELETE /image/{imageId}


Description

Looks up imageId in DynamoDB

Deletes the object from S3

Removes the metadata from DynamoDB

Example (curl)

curl -X DELETE "$BASE_URL/image/1764537200929-z1fzea"


Response

{
  "message": "Image deleted",
  "imageId": "1764537200929-z1fzea"
}

Project Structure
image-service/
  src/
    handler.ts        # Lambda entrypoint with routing (upload/get/delete)
    rateLimiter.ts    # (optional) rate limiting helper via DynamoDB
  tests/
    handler.test.ts   # Jest tests for basic behavior
  package.json
  tsconfig.json
  jest.config.cjs
  template.yaml       # (optional) SAM template for infra-as-code
  README.md

Running Locally
Install dependencies
npm install

Run tests
npm test

Build TypeScript
npm run build

Infrastructure (optional – SAM)

An AWS SAM template (template.yaml) is included to provision:

S3 bucket for image storage

DynamoDB table for image metadata

(Optional) DynamoDB table for rate limiting

Lambda function with HTTP interface

Deploy via:

sam build
sam deploy --guided

Notes

Assignment constraints respected:

Single Lambda function with routing (upload / retrieve / delete)

Object storage: S3

Database: DynamoDB

No auth (per requirements)

Basic rate-limiting support scaffolded via rateLimiter.ts

Unit tests are provided with Jest.

The existing live deployment can be used by the reviewer to verify the solution end-to-end.

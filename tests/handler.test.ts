import { handler } from "../src/handler";

describe("ImageService basic tests", () => {

  it("returns invalid route for unknown path", async () => {
    const event: any = {
      version: "2.0",
      rawPath: "/unknown",
      requestContext: { http: { method: "GET" } }
    };

    const res: any = await handler(event);
    expect(res.statusCode).toBe(400);
  });

  it("returns error when uploading with empty body", async () => {
    const event: any = {
      version: "2.0",
      rawPath: "/upload",
      requestContext: { http: { method: "POST" } }
    };

    const res: any = await handler(event);
    expect(res.statusCode).toBe(400);
  });

});

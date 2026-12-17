
const request = require("supertest");
const app = require("../app");

describe("CloudOps API", () => {
  test("GET / should return API health status", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("CloudOps API is running!");
  });

  test("Unknown endpoint should return 404", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("Unauthenticated user should not access incidents", async () => {
    const response = await request(app).get("/api/incidents");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("Unauthenticated user should not access activity logs", async () => {
    const response = await request(app).get("/api/activity-logs");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("Unauthenticated user should not create incidents", async () => {
    const response = await request(app)
      .post("/api/incidents")
      .send({
        title: "Unauthorized Incident",
        description: "This incident should not be created",
        severity: "high",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("Unauthenticated user should not access /api/auth/me", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("Unauthenticated user should not access user management endpoints", async () => {
    const [usersRes, engineersRes, createRes, updateRes] = await Promise.all([
      request(app).get("/api/auth/users"),
      request(app).get("/api/auth/engineers"),
      request(app).post("/api/auth/engineers").send({
        name: "Test Eng",
        email: "eng@example.com",
        password: "Password123!",
      }),
      request(app)
        .patch("/api/auth/users/000000000000000000000000")
        .send({ role: "engineer" }),
    ]);

    expect(usersRes.statusCode).toBe(401);
    expect(engineersRes.statusCode).toBe(401);
    expect(createRes.statusCode).toBe(401);
    expect(updateRes.statusCode).toBe(401);
  });
});

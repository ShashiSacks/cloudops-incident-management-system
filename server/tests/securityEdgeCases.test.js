jest.mock("jsonwebtoken", () => ({
  verify: jest.fn(),
  sign: jest.fn(() => "test-token"),
}));

jest.mock("../src/models/User", () => ({
  findById: jest.fn(),
  findOne: jest.fn(),
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const User = require("../src/models/User");
const app = require("../app");
const { protect } = require("../src/middleware/auth");

describe("Security edge cases", () => {
  beforeEach(() => {
    jwt.verify.mockReset();
    User.findById.mockReset();
    User.findOne.mockReset();
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });
  });

  test("rejects malformed and incomplete auth bodies", async () => {
    const malformed = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{");
    expect(malformed.statusCode).toBe(400);

    const incomplete = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "not-an-email", password: "1" });
    expect(incomplete.statusCode).toBe(400);
    expect(incomplete.body.success).toBe(false);
  });

  test("rejects invalid incident and activity-log query values", async () => {
    jwt.verify.mockReturnValue({ id: "507f1f77bcf86cd799439011" });
    User.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      isActive: true,
      role: "admin",
    });

    const incidentQuery = await request(app)
      .get("/api/incidents")
      .query({ status: "destroyed", severity: "unknown", page: -1 })
      .set("Cookie", "token=valid");
    expect(incidentQuery.statusCode).toBe(400);

    const activityQuery = await request(app)
      .get("/api/activity-logs")
      .query({ page: 0, limit: 500 })
      .set("Cookie", "token=valid");
    expect(activityQuery.statusCode).toBe(400);
  });

  test("does not return CORS credentials to a disallowed origin", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", "https://untrusted.example")
      .send({ email: "valid@example.com", password: "Password123!" });

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  test("rejects missing, malformed, and expired JWTs", async () => {
    const missing = await request(app).get("/api/auth/me");
    expect(missing.statusCode).toBe(401);

    jwt.verify.mockImplementation(() => {
      throw new Error("jwt malformed");
    });

    const malformed = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "token=bad.token");
    expect(malformed.statusCode).toBe(401);

    jwt.verify.mockImplementation(() => {
      const error = new Error("jwt expired");
      error.name = "TokenExpiredError";
      throw error;
    });

    const expired = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "token=expired.token");
    expect(expired.statusCode).toBe(401);
  });

  test("rejects an authenticated inactive account", async () => {
    jwt.verify.mockReturnValue({ id: "507f1f77bcf86cd799439011" });
    User.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      isActive: false,
      role: "viewer",
    });

    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };
    const next = jest.fn();

    await protect(
      { cookies: { token: "inactive-user-token" } },
      res,
      next
    );

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
    expect(next).not.toHaveBeenCalled();
  });
});

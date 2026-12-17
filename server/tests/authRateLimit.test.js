jest.mock("../src/controllers/authController", () => ({
  register: (req, res) => res.status(201).json({ success: true }),
  login: (req, res) =>
    req.body.password === "CorrectPassword123!"
      ? res.status(200).json({ success: true })
      : res.status(401).json({ success: false }),
  logout: (req, res) => res.sendStatus(200),
  me: (req, res) => res.sendStatus(200),
  getEngineers: (req, res) => res.sendStatus(200),
  getUsers: (req, res) => res.sendStatus(200),
  createEngineer: (req, res) => res.sendStatus(200),
  updateUser: (req, res) => res.sendStatus(200),
}));

const request = require("supertest");
const app = require("../app");

describe("Login rate limiting", () => {
  test("limits failed attempts per IP but not successful logins or registration", async () => {
    app.set("trust proxy", 1);
    const login = (ip, password) =>
      request(app)
        .post("/api/auth/login")
        .set("X-Forwarded-For", ip)
        .send({ email: "user@example.com", password });

    const firstIp = "198.51.100.10";
    const secondIp = "198.51.100.11";

    expect((await login(firstIp, "CorrectPassword123!")).statusCode).toBe(200);

    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await login(firstIp, "wrong-password")).statusCode).toBe(401);
    }

    const limitedResponse = await login(firstIp, "wrong-password");
    expect(limitedResponse.statusCode).toBe(429);
    expect(limitedResponse.body.success).toBe(false);

    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await login(secondIp, "wrong-password")).statusCode).toBe(401);
    }

    for (let attempt = 0; attempt < 11; attempt += 1) {
      const registrationResponse = await request(app)
        .post("/api/auth/register")
        .set("X-Forwarded-For", firstIp)
        .send({
          name: "Test Employee",
          email: `employee${attempt}@example.com`,
          password: "Password123!",
        });
      expect(registrationResponse.statusCode).toBe(201);
    }
  });
});

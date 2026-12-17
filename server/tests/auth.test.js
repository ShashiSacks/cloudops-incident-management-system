
const { authorize } = require("../src/middleware/auth");

describe("Role-Based Authorization", () => {
  const mockRequest = (role) => ({
    user: role ? { role } : null,
  });

  const mockResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  });

  let mockNext;

  beforeEach(() => {
    mockNext = jest.fn();
  });

  test("Viewer should not create incidents", () => {
    const req = mockRequest("viewer");
    const res = mockResponse();

    authorize("admin", "engineer")(req, res, mockNext);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
    expect(mockNext).not.toHaveBeenCalled();
  });

  test("Engineer should be allowed to create incidents", () => {
    const req = mockRequest("engineer");
    const res = mockResponse();

    authorize("admin", "engineer")(req, res, mockNext);

    expect(mockNext).toHaveBeenCalledTimes(1);
  });

  test("Admin should be allowed to delete incidents", () => {
    const req = mockRequest("admin");
    const res = mockResponse();

    authorize("admin")(req, res, mockNext);

    expect(mockNext).toHaveBeenCalledTimes(1);
  });

  test("Engineer should not be allowed to delete incidents", () => {
    const req = mockRequest("engineer");
    const res = mockResponse();

    authorize("admin")(req, res, mockNext);

    expect(res.statusCode).toBe(403);
    expect(mockNext).not.toHaveBeenCalled();
  });

  test("Unauthenticated user should be denied access", () => {
    const req = mockRequest(null);
    const res = mockResponse();

    authorize("admin", "engineer")(req, res, mockNext);

    expect(res.statusCode).toBe(403);
    expect(mockNext).not.toHaveBeenCalled();
  });
});

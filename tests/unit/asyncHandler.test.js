const asyncHandler = require("../../utils/asyncHandler");

describe("asyncHandler", () => {
  test("should call the wrapped controller", async () => {
    const req = {};
    const res = {};
    const next = jest.fn();

    const controller = jest.fn(async (req, res, next) => {
      return "success";
    });

    const wrapped = asyncHandler(controller);

    await wrapped(req, res, next);

    expect(controller).toHaveBeenCalledWith(req, res, next);
  });

  test("should pass rejected errors to next", async () => {
    const req = {};
    const res = {};
    const next = jest.fn();

    const error = new Error("Something went wrong");

    const controller = jest.fn(async () => {
      throw error;
    });

    const wrapped = asyncHandler(controller);

    await wrapped(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
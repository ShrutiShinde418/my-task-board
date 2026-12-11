import request from "supertest";
import { beforeAll, describe, it, assert, afterAll } from "vitest";
import randomString from "randomstring";
import app from "../../src/index.js";
import { objectIdRegex, TestcaseHelper } from "../utility/testcaseHelper.js";

const helper = new TestcaseHelper();
let result;

describe("Integration testcases for tasks controller", function () {
  describe("Integration testcases for createTaskController", function () {
    describe("Negative testcases for createTaskController", function () {
      beforeAll(async () => {
        result = await helper.createUserWithBoard();
      });

      it("should fail to create a task when request body passed is empty", async () => {
        const requestBody = {};

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Invalid input: expected string, received undefined, Invalid input: expected string, received undefined",
        );
      });

      it("should fail to create a task when request body contains invalid JSON", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody + "fsdklsdcd");

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Request Body contains invalid JSON",
        );
      });

      it("should fail to create a task when cookie containing the token is not passed", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .send(requestBody);

        assert.equal(response.status, 401);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 401);
        assert.equal(response.body.error.message, "Authentication failed");
      });

      it("should fail to create a task when cookie containing the token cannot be decrypted by the key", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set(
            "Cookie",
            `auth_session=ciaGoZ+FjeSzjiqmk1no0FcSU/a3q4XlI3p9P4zU/OM+7Eg7yKzDMGkCueyl9qIq4RpYtdSeeH1F5fCaGwtbEqAdaR1LJ/RPdT/sd/XK+Xn1GrBw0wHjN9w/Plhg/3wdUweTom9yYwr9d98lWx0ydVZduTZefgw6w0q26GTryh7rN/e5xu2eGk6CKQpTGs/wO08wc3SycXZL5YByHf6QskeYuu26zANv/meFiwV0MQrmTApsaGgc+VUXVfEwxLgY6iB10jv007HuRtfCH9EShjATdT7ElB84/lzglU73vZSyn1WjfXTj194NoWk7V4w=`,
          )
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(response.body.error.message, "Data validation failed");
      });

      it("should fail to create a task when cookie containing the token is expired", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set(
            "Cookie",
            `auth_session=25cd72be0950fcba8009705b:4d483cd487c89657ec3d6efd9fce8471:01cdcb1951a37538942be7da0803deb8bfb1d61b5d0677d6395cc926311d157f6a35091b6e5fe4df6291e26e03db07146e60c67f1a5a008483f9c375556b3ffa30c081c392bdce639de0a2d771898ffac371e8e8360f287cce906eff6ffc7f3523bb76d28668fd49745df7c152827409ae7ca0eaea883e17ff525db20c03b2e1530bf9a6538df4a14706943b67b5b7e45c665c5f8699bc65c6b717df76fdb8837b943bec884c396c637f804a69394a9aaadc5e71d3a8e0b5675ba8db09929569dc0e3e659e0b7d3c4cca9bc800b59f52a356d30d7f4721c49ef4554a7b40740a6e36ee7f06a73bda658684154051d2bb4bf0f7388c19e0587ccb956a92546643fa97c3f1c31a57d36c58c6956ab48631225fbad943f82958c48b1345ea2f2c8d7fe085eee2a22ce14993d506f31c984388818fbee78245e0c5201092c67bb94c10`,
          )
          .send(requestBody);

        assert.equal(response.status, 401);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 401);
        assert.equal(
          response.body.error.message,
          "The authentication token has expired",
        );
      });

      it("should fail to create a task when cookie containing the token is of a user that doesn't exist", async () => {
        const newUser = await helper.createUserWithBoard();

        await helper.removeUser(newUser.userId);

        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: newUser.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${newUser.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 424);
        assert.equal(response.body.error.message, "Something went wrong");
      });

      it("should fail to create a task when the task name has less than 5 characters", async () => {
        const requestBody = {
          name: "svo",
          description: "dmvkdmfvdfmf",
          boardId: result.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Task should have at least 5 characters",
        );
      });

      it("should fail to create a task when the task description has less than 5 characters", async () => {
        const requestBody = {
          name: "svosdffserrcrecwecee",
          description: "dmv",
          boardId: result.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Description should have at least 5 characters",
        );
      });

      it("should fail to create a task when the board ID is not provided", async () => {
        const requestBody = {
          name: "svosdffserrcrecwecee",
          description: "dmvvfdvfvfvdvsvdff",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Invalid input: expected string, received undefined",
        );
      });

      it("should fail to create a task when the board ID provided doesn't exist", async () => {
        const requestBody = {
          name: "svosdffserrcrecwecee",
          description: "dmvvfdvfvdfvdfvsfvssfvf",
          boardId: "693489108f88775aa3f275eb",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 404);
        assert.equal(
          response.body.error.message,
          "The requested resource could not be located",
        );
      });

      it("should fail to create a task when the board ID provided is an invalid ObjectID", async () => {
        const requestBody = {
          name: "svosdffserrcrecwecee",
          description: "dmvsvsvffvffvf",
          boardId: "693489108f88775aa3f275ebfff",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(response.body.error.message, "ObjectId passed is invalid");
      });

      it("should fail to create a task when the request body contains unknown parameters", async () => {
        const requestBody = {
          name: "svosdffserrcrecwecee",
          description: "dmvsvsvffvffvf",
          boardId: result.boardId,
          unknown: "dfnsdksmfd",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "The request includes unsupported or unrecognized parameter(s).",
        );
      });

      it("should fail to create a task when the name parameter is passed as an object", async () => {
        const requestBody = {
          name: {},
          description: "dmvsvsvffvffvf",
          boardId: result.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Invalid input: expected string, received object",
        );
      });

      it("should fail to create a task when invalid status is passed", async () => {
        const requestBody = {
          name: "svosdffserrcrecwecee",
          description: "dmvsvsvffvffvf",
          boardId: result.boardId,
          status: "sdkfsdkfdkf",
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          'Invalid option: expected one of "inProgress"|"completed"|"wontDo"|"toDo"',
        );
      });

      afterAll(async () => {
        await helper.removeUser(result.userId);
      });
    });

    describe("Positive testcases for createTaskController controller", () => {
      beforeAll(async () => {
        result = await helper.createUserWithBoard();
      });

      it("should create a task successfully when valid parameters are passed", async () => {
        const requestBody = {
          name: randomString.generate({
            length: 12,
            charset: "alphabetic",
          }),
          description: randomString.generate({
            length: 30,
            charset: "alphabetic",
          }),
          boardId: result.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task._id);
        assert.equal(response.body.task.name, requestBody.name);
        assert.equal(response.body.task.description, requestBody.description);
        assert.equal(response.body.task.status, "toDo");
        assert.match(response.body.task._id, objectIdRegex);
      });

      it("should create a task successfully with a status of wontDo", async () => {
        const requestBody = {
          name: randomString.generate({
            length: 12,
            charset: "alphabetic",
          }),
          description: randomString.generate({
            length: 30,
            charset: "alphabetic",
          }),
          status: "wontDo",
          boardId: result.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task._id);
        assert.equal(response.body.task.name, requestBody.name);
        assert.equal(response.body.task.description, requestBody.description);
        assert.equal(response.body.task.status, requestBody.status);
        assert.match(response.body.task._id, objectIdRegex);
      });

      it("should create a task successfully with a status of completed", async () => {
        const requestBody = {
          name: randomString.generate({
            length: 12,
            charset: "alphabetic",
          }),
          description: randomString.generate({
            length: 30,
            charset: "alphabetic",
          }),
          status: "completed",
          boardId: result.boardId,
        };

        const response = await request(app)
          .post("/api/tasks/create")
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task._id);
        assert.equal(response.body.task.name, requestBody.name);
        assert.equal(response.body.task.description, requestBody.description);
        assert.equal(response.body.task.status, requestBody.status);
        assert.match(response.body.task._id, objectIdRegex);
      });

      afterAll(async () => {
        await helper.removeUser(result.userId);
      });
    });
  });

  describe("Integration testcases for updateTaskController", () => {
    describe("Negative testcases for updateTaskController", () => {
      beforeAll(async () => {
        result = await helper.createUserWithBoard();

        const { task } = await helper.createSingleRandomTaskHandler(
          result.boardId,
          result.token,
        );

        result = { ...result, task };
      });

      it("should fail to update a task when request body passed is empty", async () => {
        const requestBody = {};

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "At least one key (name, description, status, or icon) must be present.",
        );
      });

      it("should fail to update a task when the name parameter is passed as null", async () => {
        const requestBody = {
          name: null,
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Invalid input: expected string, received null",
        );
      });

      it("should fail to update a task when the description is passed as an empty string", async () => {
        const requestBody = {
          description: "",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Description should have at least 5 characters",
        );
      });

      it("should fail to update a task when request body contains invalid JSON", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody + "fsdklsdcd");

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(
          response.body.error.message,
          "Request Body contains invalid JSON",
        );
      });

      it("should fail to update a task when cookie containing the token is not passed", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .send(requestBody);

        assert.equal(response.status, 401);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 401);
        assert.equal(response.body.error.message, "Authentication failed");
      });

      it("should fail to update a task when cookie containing the token cannot be decrypted by the key", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set(
            "Cookie",
            `auth_session=ciaGoZ+FjeSzjiqmk1no0FcSU/a3q4XlI3p9P4zU/OM+7Eg7yKzDMGkCueyl9qIq4RpYtdSeeH1F5fCaGwtbEqAdaR1LJ/RPdT/sd/XK+Xn1GrBw0wHjN9w/Plhg/3wdUweTom9yYwr9d98lWx0ydVZduTZefgw6w0q26GTryh7rN/e5xu2eGk6CKQpTGs/wO08wc3SycXZL5YByHf6QskeYuu26zANv/meFiwV0MQrmTApsaGgc+VUXVfEwxLgY6iB10jv007HuRtfCH9EShjATdT7ElB84/lzglU73vZSyn1WjfXTj194NoWk7V4w=`,
          )
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(response.body.error.message, "Data validation failed");
      });

      it("should fail to update a task when cookie containing the token is expired", async () => {
        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: "6934806d5785f87b8cf40225",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set(
            "Cookie",
            `auth_session=25cd72be0950fcba8009705b:4d483cd487c89657ec3d6efd9fce8471:01cdcb1951a37538942be7da0803deb8bfb1d61b5d0677d6395cc926311d157f6a35091b6e5fe4df6291e26e03db07146e60c67f1a5a008483f9c375556b3ffa30c081c392bdce639de0a2d771898ffac371e8e8360f287cce906eff6ffc7f3523bb76d28668fd49745df7c152827409ae7ca0eaea883e17ff525db20c03b2e1530bf9a6538df4a14706943b67b5b7e45c665c5f8699bc65c6b717df76fdb8837b943bec884c396c637f804a69394a9aaadc5e71d3a8e0b5675ba8db09929569dc0e3e659e0b7d3c4cca9bc800b59f52a356d30d7f4721c49ef4554a7b40740a6e36ee7f06a73bda658684154051d2bb4bf0f7388c19e0587ccb956a92546643fa97c3f1c31a57d36c58c6956ab48631225fbad943f82958c48b1345ea2f2c8d7fe085eee2a22ce14993d506f31c984388818fbee78245e0c5201092c67bb94c10`,
          )
          .send(requestBody);

        assert.equal(response.status, 401);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 401);
        assert.equal(
          response.body.error.message,
          "The authentication token has expired",
        );
      });

      it("should fail to update a task when cookie containing the token is of a user that doesn't exist", async () => {
        const newUser = await helper.createUserWithBoard();

        await helper.removeUser(newUser.userId);

        const requestBody = {
          name: "svojsfvspvksvpkvkf",
          description: "dmvkdmfvdfmf",
          boardId: newUser.boardId,
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${newUser.token}`)
          .send(requestBody);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 424);
        assert.equal(response.body.error.message, "Something went wrong");
      });

      afterAll(async () => {
        await helper.removeUser(result.userId);
      });
    });

    describe("Positive testcases for updateTaskController Board", () => {
      beforeAll(async () => {
        result = await helper.createUserWithBoard();

        const { task } = await helper.createSingleRandomTaskHandler(
          result.boardId,
          result.token,
        );

        result = { ...result, task };
      });

      it("should successfully update a task's name", async () => {
        const requestBody = {
          name: "Complete MERN Stack Course",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotEmpty(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task);
        assert.equal(response.body.task._id, result.task._id);
        assert.equal(response.body.task.name, requestBody.name);
      });

      it("should successfully update a task's description", async () => {
        const requestBody = {
          description:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam gravida ligula ligula, non semper sapien rutrum eget. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotEmpty(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task);
        assert.equal(response.body.task._id, result.task._id);
        assert.equal(response.body.task.description, requestBody.description);
      });

      it("should successfully update a task's status to completed", async () => {
        const requestBody = {
          status: "completed",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotEmpty(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task);
        assert.equal(response.body.task._id, result.task._id);
        assert.equal(response.body.task.status, requestBody.status);
      });

      it("should successfully update a task's status to inProgress", async () => {
        const requestBody = {
          status: "inProgress",
        };

        const response = await request(app)
          .put(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`)
          .send(requestBody);

        assert.equal(response.status, 200);
        assert.isNotEmpty(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.task);
        assert.equal(response.body.task._id, result.task._id);
        assert.equal(response.body.task.status, requestBody.status);
      });

      afterAll(async () => {
        await helper.removeUser(result.userId);
      });
    });
  });

  describe("Integration testcases for deleteTaskController", () => {
    describe("Negative testcases for deleteTaskController", () => {
      beforeAll(async () => {
        result = await helper.createUserWithBoard();

        const { task } = await helper.createSingleRandomTaskHandler(
          result.boardId,
          result.token,
        );

        result = { ...result, task };
      });

      it("should fail to delete a task when the user doesn't exist", async () => {
        const newUser = await helper.createUserWithBoard();

        await helper.removeUser(newUser.userId);

        const response = await request(app)
          .delete(`/api/tasks/6941a3fef6195895de78985b`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${newUser.token}`);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 424);
        assert.equal(response.body.error.message, "Something went wrong");
      });

      it("should fail to delete a task when an invalid ObjectID is passed as the query params", async () => {
        const response = await request(app)
          .delete(`/api/tasks/6941a3fef6195895de78985bsdfjsdkfdkmfdd`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 422);
        assert.equal(response.body.error.message, "ObjectId passed is invalid");
      });

      it("should fail to delete a task when the task to be deleted does not exist", async () => {
        const response = await request(app)
          .delete(`/api/tasks/6941a3fef6195895de78985b`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`);

        assert.equal(response.status, 400);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, false);
        assert.exists(response.body.error);
        assert.notExists(response.body.error.name);
        assert.equal(response.body.error.code, 404);
        assert.equal(
          response.body.error.message,
          "The requested resource could not be located",
        );
      });

      afterAll(async () => {
        await helper.removeUser(result.userId);
      });
    });

    describe("Positive testcases for deleteTaskController", () => {
      beforeAll(async () => {
        result = await helper.createUserWithBoard();

        const { task } = await helper.createSingleRandomTaskHandler(
          result.boardId,
          result.token,
        );

        result = { ...result, task };
      });

      it("should successfully delete a created task", async () => {
        const response = await request(app)
          .delete(`/api/tasks/${result.task._id}`)
          .set("Content-Type", "application/json")
          .set("Cookie", `auth_session=${result.token}`);

        assert.equal(response.status, 200);
        assert.isNotNull(response.body);
        assert.equal(response.body.success, true);
        assert.exists(response.body.message);
        assert.equal(
          response.body.message,
          `Task with ID ${result.task._id} deleted successfully`,
        );
      });

      afterAll(async () => {
        await helper.removeUser(result.userId);
      });
    });
  });
});

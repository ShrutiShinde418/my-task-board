import request from "supertest";
import { beforeAll, describe, it, assert, afterAll } from "vitest";
import app from "../../src/index.js";
import { TestcaseHelper } from "../utility/testcaseHelper.js";

const helper = new TestcaseHelper();
let result;

describe("Integration testcases for updateLastVisitedBoardController", function () {
  describe("Negative testcases for updateLastVisitedBoardController", function () {
    beforeAll(async () => {
      result = await helper.createUser();
    });

    it("should fail to update last visited board when the request body is empty", async () => {
      const requestBody = {};

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody);

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.isNotEmpty(response.body.error);
      assert.notExists(response.body.error.name);
      assert.equal(response.body.error.code, 422);
      assert.equal(
        response.body.error.message,
        "Invalid input: expected string, received undefined",
      );
    });

    it("should fail to update the last visited board when the request body contains invalid JSON", async () => {
      const requestBody = {
        boardId: "69595fd15f5537eae419ba50",
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody + "sdfjdkjfd");

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.isNotEmpty(response.body.error);
      assert.equal(response.body.error.code, 422);
      assert.equal(
        response.body.error.message,
        "Request Body contains invalid JSON",
      );
      assert.notExists(response.body.error.name);
    });

    it("should fail to update the last visited board when the token is not passed", async () => {
      const requestBody = {
        boardId: "69595fd15f5537eae419ba50",
      };

      const response = await request(app)
        .post("/api/update/user")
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

    it("should fail to update the last visited board when the token passed cannot be decrypted by the key", async () => {
      const requestBody = {
        boardId: "69595fd15f5537eae419ba50",
      };

      const response = await request(app)
        .post("/api/update/user")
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

    it("should fail to update the last visited board when the token passed is expired", async () => {
      const requestBody = {
        boardId: "69595fd15f5537eae419ba50",
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set(
          "Cookie",
          `auth_session=612ccc0b66d7f3c6eccf1243:52a84abf8f7f647e93fc2f1b9d06f691:d2228d6739b7a6d19d5a73c3ca2ccfda4ea5a61b69d1d896094be50ae199d30862852f9e661a5da38cb197075b95c7ef73cd6a41290dd1fc254c0241d5d170947577aae8bab69a130ea4c1b782108e6acc751fc96b78fc6c2925fe62b0f438c3bc3ea889e60cfe29d50059bdc48384469f905ed18d6b3babb65d4a9ccc7cb4067f8abe07470b27afd62db5c3f945e437e8a0e4d21bd87f3d0a836804a397c25bb2ca67427dbadc2e975308d4e841b3e764a672a98539c5617486c60244fcd6d1a8dfcbd1b2b8143e0e670517d439725749ac78dcff7124484c52684328648a1b24d8a01ba5d54d475a84d4c5c1b30f540f7d26f4e43e7df94177911c1c88288bfd16469f45dd351341c4b1244ac30bd8a0ba977f343aebf21667a9568dcf20764a68b26abe7acb03a8c5e13bd4033ed56e80c2ca05d22b6075a3f88764c0aad1f3`,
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

    it("should fail to update the last visited board when the boardId is passed as an object", async () => {
      const requestBody = {
        boardId: {},
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody);

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.isNotEmpty(response.body.error);
      assert.notExists(response.body.error.name);
      assert.equal(response.body.error.code, 422);
      assert.equal(
        response.body.error.message,
        "Invalid input: expected string, received object",
      );
    });

    it("should fail to update the last visited board when the boardId is passed as null", async () => {
      const requestBody = {
        boardId: null,
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody);

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.isNotEmpty(response.body.error);
      assert.notExists(response.body.error.name);
      assert.equal(response.body.error.code, 422);
      assert.equal(
        response.body.error.message,
        "Invalid input: expected string, received null",
      );
    });

    it("should fail to update the last visited board when an invalid ObjectID is passed as the boardId", async () => {
      const requestBody = {
        boardId: "FF125DF6E977404A9E8C600CDAFEFF5",
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody);

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.isNotEmpty(response.body.error);
      assert.equal(response.body.error.code, 422);
      assert.equal(response.body.error.message, "ObjectId passed is invalid");
      assert.notExists(response.body.error.name);
    });

    it("should fail to update the last visited board when the boardId of the particular board does not exist", async () => {
      const requestBody = {
        boardId: "69595fd15f5537eae419ba50",
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody);

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.isNotEmpty(response.body.error);
      assert.equal(response.body.error.code, 404);
      assert.equal(
        response.body.error.message,
        "The requested resource could not be located",
      );
      assert.notExists(response.body.error.name);
    });

    afterAll(async () => {
      await helper.removeUser(result.userId);
    });
  });

  describe("Positive testcases for updateLastVisitedBoardController", function () {
    beforeAll(async () => {
      result = await helper.createUser();
    });

    it("should successfully update the last visited board when a valid boardId is passed", async () => {
      const { boardId } = await helper.createBoard(result.token);

      const requestBody = {
        boardId,
      };

      const response = await request(app)
        .post("/api/update/user")
        .set("Content-Type", "application/json")
        .set("Cookie", `auth_session=${result.token}`)
        .send(requestBody);

      assert.equal(response.status, 200);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, true);
      assert.exists(response.body.message);
      assert.equal(
        response.body.message,
        `Last Visited Board updated to ${boardId} successfully`,
      );
    });

    afterAll(async () => {
      await helper.removeUser(result.userId);
    });
  });
});

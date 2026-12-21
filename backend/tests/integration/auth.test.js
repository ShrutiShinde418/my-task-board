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

describe("Integration testcases for refresh token endpoint", function () {
  describe("Positive testcases for refresh token endpoint", function () {
    it("should successfully refresh a token and set the cookie", async () => {
      const response = await request(app)
        .post("/api/refresh/token")
        .set("Content-Type", "application/json")
        .set(
          "Cookie",
          `auth_session=e16ef5c1d3062bc7939b3a4e:4b5acadc3dad5d2c5cf3e0e9193d169c:f9eddc9afa7675c35838ba1ae36796f520697084197c21293821aa51555033fd0a9da7dc2e9bb0404399196541a4ad90904071f2522c9039e26b69ebf7c99073944855f30cc0fb1295ef54821c19bde3cce8425f1afe0452f5dba9701ec938e5b2aeb10063bea1960b8499372049fd878799c7b342a1744ab19153ad405663bdd8b61cebfe80de6b4fb346d602d38a9ff12e31ee5a05f10942b4c2499b85103d688825d507c55212c9b99811a82517f9c02ab64aeaa0f9e883e15d6c1f932c04aa5daea0cd8dac5759b06bab4d0c77c1886537ebeed29fb271c7d8325861cdb3f4e460af521edc122ea9c8d39babe4ba2368305facc49648781365f12e8d41c2b4cc7fd7c9bc298f202a7153368fc150fa9b9b98dcd97f380d57a51925244ba5868b280c6f3dca21289d6ed400d6bbd3cfd7b6ed1d95649675781a6f6c5938d444`,
        );

      assert.equal(response.status, 200);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, true);
      assert.exists(response.body.message);
      assert.equal(
        response.body.message,
        `User with id 6b145f476dff2fd0ce310f62 logged in successfully`,
      );
      assert.exists(response.body.boards);
      assert.isArray(response.body.boards);
      assert.exists(response.body.lastVisitedBoard);
      assert.exists(response.body.isAccountVerified);
      assert.equal(response.body.isAccountVerified, false);
    });
  });

  describe("Negative testcases for refresh token endpoint", () => {
    it("should fail to refresh user's token when cookie is not passed", async () => {
      const response = await request(app)
        .post("/api/refresh/token")
        .set("Content-Type", "application/json");

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.exists(response.body.error.message);
      assert.equal(response.body.error.message, "Authentication failed");
      assert.exists(response.body.error.code);
      assert.equal(response.body.error.code, 401);
    });

    it("should fail to refresh the token for a user who does not exist", async () => {
      const response = await request(app)
        .post("/api/refresh/token")
        .set("Content-Type", "application/json")
        .set(
          "Cookie",
          `auth_session=9056968b3f9f54b2add89d45:3857f5447452cc1add9b2c41421a7bb0:0adaccecf8393d7edfb63ad037dd8063cc58e6c81486b1d4ec117a59fb5fbd93327e65ac5a220246d87f548ec0a282db63f867881b7afbed112aa07ed0faffd6f615627dedf562b4f3a49a6c0e2d9394748fd7dff581f58491afd7634ded819a58e1ba5700f105153a575bd4dbd1018c5cb4001c6b13a66ff6ea14496bb14f1de76d948466f81951d8aa5f2ac57f7d06b057f230027d67a0e78ce11a20f132072dde9c572d6a961c4eb2b733ca8a8843b6382d04a31dfe67c396dd7179e5c05bf09defd664115f789d2f280d0eb6981ded297f401ddddb59bcbd8806978273699ecd3738d5b66c5a0bd389f67d78af2a10173db9e706778a28d8bdf93a7ce3299c122a185f0eac213a153856bf02a8e28c381c28ff905750c3045922e1ce37e92a9bd122ba548a16ecbb5620f24efc6dad6e52c382fbd2b021d4788e666fda5294`,
        );

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.exists(response.body.error.message);
      assert.equal(response.body.error.message, "Something went wrong");
      assert.exists(response.body.error.code);
      assert.equal(response.body.error.code, 424);
    });

    it("should fail to refresh the token when the cookie passed is tampered", async () => {
      const response = await request(app)
        .post("/api/refresh/token")
        .set("Content-Type", "application/json")
        .set(
          "Cookie",
          `auth_session=9056968b3f9f54b2add89d45:3857f5447452cc1add9b2c41421a7bb0:0adaccecf8393d7edfb63ad037dd8063cc58e6c81486b1d4ec117a59fb5fbd93327e65ac5a220246d87f548ec0a282db63f867881b7afbed112aa07ed0faffd6f615627dedf562b4f3a49a6c0e2d9394748fd7dff581f58491afd7634ded819a58e1ba5700f105153a575bd4dbd1018c5cb4001c6b13a66ff6ea14496bb14f1de76d948466f81951d8aa5f2ac57f7d06b057f230027d67a0e78ce11a20f132072dde9c572d6a961c4eb2b733ca8a8843b6382d04a31dfe67c396dd7179e5c05bf09defd664115f789d2f280d0eb6981ded297f401ddddb59bcbd8806978273699ecd3738d5b66c5a0`,
        );

      assert.equal(response.status, 400);
      assert.isNotEmpty(response.body);
      assert.equal(response.body.success, false);
      assert.exists(response.body.error.message);
      assert.equal(response.body.error.message, "Data validation failed");
      assert.exists(response.body.error.code);
      assert.equal(response.body.error.code, 422);
    });
  });
});

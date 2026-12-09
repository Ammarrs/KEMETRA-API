const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const jwt = require("jsonwebtoken");

const profileRouter = require("../routes/profile/profile.routes.js");

const TEST_SECRET = "local-profile-test-secret";
const TEST_USER_ID = "507f1f77bcf86cd799439011";
const TEST_ITEM_ID = "507f1f77bcf86cd799439012";

process.env.secret_key = TEST_SECRET;

const app = express();

app.use(express.json());
app.use("/api/v1/profile", profileRouter);

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0, "127.0.0.1");

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1/profile`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

// TEST PROTECTED ROUTES

const protectedRoutes = [
  ["GET", "/"],
  ["GET", "/saved-places"],
  ["POST", `/saved-places/${TEST_ITEM_ID}`],
  ["DELETE", `/saved-places/${TEST_ITEM_ID}`],
  ["GET", "/saved-stories"],
  ["POST", `/saved-stories/${TEST_ITEM_ID}`],
  ["DELETE", `/saved-stories/${TEST_ITEM_ID}`],
  ["GET", "/recently-explored"],
  ["POST", `/recently-explored/${TEST_ITEM_ID}`],
];

for (const [method, path] of protectedRoutes) {
  test(`${method} ${path} rejects missing token`, async () => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
    });

    const data = await response.json();

    assert.equal(response.status, 401);
    assert.equal(data.message, "Authentication required");
  });
}

// TEST INVALID TOKEN

test("Profile rejects invalid token", async () => {
  const response = await fetch(baseUrl, {
    headers: {
      Authorization: "Bearer invalid-token",
    },
  });

  const data = await response.json();

  assert.equal(response.status, 401);
  assert.equal(data.message, "Invalid or expired token");
});

// TEST EXPIRED TOKEN

test("Profile rejects expired token", async () => {
  const token = jwt.sign(
    {
      id: TEST_USER_ID,
      role: "user",
    },
    TEST_SECRET,
    {
      expiresIn: -1,
    }
  );

  const response = await fetch(baseUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  assert.equal(response.status, 401);
});

// TEST VALID TOKEN

test("Profile accepts valid token", async () => {
  const token = jwt.sign(
    {
      id: TEST_USER_ID,
      role: "user",
    },
    TEST_SECRET,
    {
      expiresIn: "5m",
    }
  );

  const response = await fetch(baseUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.data.id, TEST_USER_ID);
});
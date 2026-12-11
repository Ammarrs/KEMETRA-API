const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const jwt = require("jsonwebtoken");

const USER = require("../models/user/user.model.js");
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

// GENERATE TEST TOKEN

const generateToken = () => {
  return jwt.sign(
    {
      id: TEST_USER_ID,
      role: "user",
    },
    TEST_SECRET,
    {
      expiresIn: "5m",
    }
  );
};

// TEST PROTECTED ROUTES

const protectedRoutes = [
  ["GET", "/"],
  ["PATCH", "/"],
  ["PATCH", "/image"],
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

// TEST GET PROFILE

test("Profile returns user data with valid token", async (t) => {
  const mockUser = {
    _id: TEST_USER_ID,
    name: "Test User",
    email: "test@example.com",
    location: "Cairo",
    profileImage: {
      image_url: "",
      image_id: "",
    },
    createdAt: new Date("2026-01-01"),
  };

  t.mock.method(USER, "findById", (id) => {
    assert.equal(id, TEST_USER_ID);

    return {
      select: async () => mockUser,
    };
  });

  const response = await fetch(baseUrl, {
    headers: {
      Authorization: `Bearer ${generateToken()}`,
    },
  });

  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.data.id, TEST_USER_ID);
  assert.equal(data.data.fullName, "Test User");
  assert.equal(data.data.email, "test@example.com");
  assert.equal(data.data.location, "Cairo");
  assert.equal(data.data.password, undefined);
});

// TEST USER NOT FOUND

test("Profile returns 404 when user does not exist", async (t) => {
  t.mock.method(USER, "findById", () => ({
    select: async () => null,
  }));

  const response = await fetch(baseUrl, {
    headers: {
      Authorization: `Bearer ${generateToken()}`,
    },
  });

  assert.equal(response.status, 404);
});

// TEST UPDATE PROFILE

test("Profile updates user details", async (t) => {
  t.mock.method(USER, "findByIdAndUpdate", (id, update, options) => {
    assert.equal(id, TEST_USER_ID);
    assert.equal(update.$set.name, "Updated User");
    assert.equal(update.$set.location, "Giza");
    assert.equal(options.runValidators, true);

    return {
      select: async () => ({
        _id: TEST_USER_ID,
        name: "Updated User",
        email: "test@example.com",
        location: "Giza",
        profileImage: {
          image_url: "",
          image_id: "",
        },
        createdAt: new Date("2026-01-01"),
      }),
    };
  });

  const response = await fetch(baseUrl, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${generateToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fullName: "Updated User",
      location: "Giza",
    }),
  });

  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.data.fullName, "Updated User");
  assert.equal(data.data.location, "Giza");
});

// TEST INVALID EMAIL

test("Profile rejects invalid email", async () => {
  const response = await fetch(baseUrl, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${generateToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: "invalid-email",
    }),
  });

  assert.equal(response.status, 400);
});

// TEST MISSING PROFILE IMAGE

test("Profile rejects missing image", async () => {
  const response = await fetch(`${baseUrl}/image`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${generateToken()}`,
    },
  });

  assert.equal(response.status, 400);
});
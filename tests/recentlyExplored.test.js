const test = require("node:test");
const assert = require("node:assert/strict");

const RecentlyExplored = require("../models/profile/recentlyExplored.model");
const Temple = require("../models/tour/temple.model");

const {
  getRecentlyExplored,
  recordVisit,
} = require("../controllers/profile/recentlyExplored.controller");

const USER_ID = "507f1f77bcf86cd799439011";
const TEMPLE_ID = "507f1f77bcf86cd799439012";

function createResponse() {
  return {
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
  };
}

function createRequest(templeId = TEMPLE_ID) {
  return {
    user_info: { id: USER_ID },
    params: { templeId },
  };
}

function next(error) {
  throw error;
}

// TEST GET RECENTLY EXPLORED

test("User can view recently explored places", async (t) => {
  const mockVisits = [
    {
      user: USER_ID,
      temple: {
        _id: TEMPLE_ID,
        name: "Karnak Temple",
        location: "Luxor",
      },
      visitedAt: new Date(),
    },
  ];

  t.mock.method(RecentlyExplored, "find", (filter) => {
    assert.deepEqual(filter, { user: USER_ID });

    return {
      populate(options) {
        assert.equal(options.path, "temple");
        assert.deepEqual(options.match, {
          isPublished: true,
        });

        return this;
      },

      async sort(order) {
        assert.deepEqual(order, { visitedAt: -1 });
        return mockVisits;
      },
    };
  });

  const res = createResponse();

  await getRecentlyExplored(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.length, 1);
  assert.equal(res.body.data[0].temple.name, "Karnak Temple");
});

// TEST EMPTY HISTORY

test("User with no visits receives an empty list", async (t) => {
  t.mock.method(RecentlyExplored, "find", () => ({
    populate() {
      return this;
    },

    async sort() {
      return [];
    },
  }));

  const res = createResponse();

  await getRecentlyExplored(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
});

// TEST UNAVAILABLE TEMPLES

test("Unavailable temples are excluded from history", async (t) => {
  t.mock.method(RecentlyExplored, "find", () => ({
    populate() {
      return this;
    },

    async sort() {
      return [
        { user: USER_ID, temple: null },
      ];
    },
  }));

  const res = createResponse();

  await getRecentlyExplored(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
});

// TEST HISTORY LIMIT

test("Recently explored returns a maximum of 10 places", async (t) => {
  const mockVisits = Array.from(
    { length: 15 },
    (_, index) => ({
      user: USER_ID,
      temple: {
        name: `Temple ${index + 1}`,
      },
    })
  );

  t.mock.method(RecentlyExplored, "find", () => ({
    populate() {
      return this;
    },

    async sort() {
      return mockVisits;
    },
  }));

  const res = createResponse();

  await getRecentlyExplored(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.length, 10);
});

// TEST RECORD VISIT

test("User can record a temple visit", async (t) => {
  t.mock.method(Temple, "findOne", async (filter) => {
    assert.deepEqual(filter, {
      _id: TEMPLE_ID,
      isPublished: true,
    });

    return {
      _id: TEMPLE_ID,
      isPublished: true,
    };
  });

  t.mock.method(
    RecentlyExplored,
    "findOneAndUpdate",
    async (filter, update, options) => {
      assert.equal(filter.user, USER_ID);
      assert.equal(filter.temple, TEMPLE_ID);
      assert.ok(update.$set.visitedAt instanceof Date);
      assert.equal(options.upsert, true);
      assert.equal(options.new, true);
      assert.equal(options.runValidators, true);

      return {
        ...filter,
        visitedAt: update.$set.visitedAt,
      };
    }
  );

  const res = createResponse();

  await recordVisit(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.message, "Visit recorded successfully");
});

// TEST INVALID ID

test("Invalid temple ID is rejected", async () => {
  const res = createResponse();

  await recordVisit(createRequest("invalid-id"), res, next);

  assert.equal(res.statusCode, 400);
});

// TEST MISSING OR UNPUBLISHED TEMPLE

test("Missing or unpublished temple cannot be recorded", async (t) => {
  t.mock.method(Temple, "findOne", async (filter) => {
    assert.equal(filter.isPublished, true);
    return null;
  });

  const updateMock = t.mock.method(
    RecentlyExplored,
    "findOneAndUpdate",
    async () => {
      throw new Error("Visit should not be recorded");
    }
  );

  const res = createResponse();

  await recordVisit(createRequest(), res, next);

  assert.equal(res.statusCode, 404);
  assert.equal(updateMock.mock.callCount(), 0);
});
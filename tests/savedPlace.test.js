const test = require("node:test");
const assert = require("node:assert/strict");

const SavedPlace = require("../models/profile/savedPlace.model");
const Temple = require("../models/tour/temple.model");

const {
  getSavedPlaces,
  savePlace,
  removeSavedPlace,
} = require("../controllers/profile/savedPlace.controller");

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

// TEST GET SAVED PLACES

test("User can view their published saved places", async (t) => {
  const mockPlaces = [
    {
      user: USER_ID,
      temple: {
        _id: TEMPLE_ID,
        name: "Karnak Temple",
        location: "Luxor",
      },
    },
  ];

  t.mock.method(SavedPlace, "find", (filter) => {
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
        assert.deepEqual(order, { createdAt: -1 });
        return mockPlaces;
      },
    };
  });

  const res = createResponse();

  await getSavedPlaces(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.length, 1);
  assert.equal(res.body.data[0].temple.name, "Karnak Temple");
});

// TEST EMPTY SAVED PLACES

test("User with no saved places receives an empty list", async (t) => {
  t.mock.method(SavedPlace, "find", () => ({
    populate() {
      return this;
    },

    async sort() {
      return [];
    },
  }));

  const res = createResponse();

  await getSavedPlaces(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
});

// TEST UNAVAILABLE TEMPLES

test("Deleted or unpublished temples are excluded from saved places", async (t) => {
  t.mock.method(SavedPlace, "find", () => ({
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

  await getSavedPlaces(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
});

// TEST SAVE PLACE

test("User can save a published place", async (t) => {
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

  t.mock.method(SavedPlace, "create", async (data) => {
    assert.equal(data.user, USER_ID);
    assert.equal(data.temple, TEMPLE_ID);

    return data;
  });

  const res = createResponse();

  await savePlace(createRequest(), res, next);

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.message, "Place saved successfully");
});

// TEST INVALID ID

test("Invalid temple ID is rejected", async () => {
  const res = createResponse();

  await savePlace(createRequest("invalid-id"), res, next);

  assert.equal(res.statusCode, 400);
});

// TEST MISSING OR UNPUBLISHED TEMPLE

test("Missing or unpublished temple cannot be saved", async (t) => {
  t.mock.method(Temple, "findOne", async (filter) => {
    assert.deepEqual(filter, {
      _id: TEMPLE_ID,
      isPublished: true,
    });

    return null;
  });

  const createMock = t.mock.method(
    SavedPlace,
    "create",
    async () => {
      throw new Error("Temple should not be saved");
    }
  );

  const res = createResponse();

  await savePlace(createRequest(), res, next);

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.message, "Published temple not found");
  assert.equal(createMock.mock.callCount(), 0);
});

// TEST DUPLICATE PLACE

test("Duplicate saved place is rejected", async (t) => {
  t.mock.method(Temple, "findOne", async () => ({
    _id: TEMPLE_ID,
    isPublished: true,
  }));

  t.mock.method(SavedPlace, "create", async () => {
    const error = new Error("Duplicate place");
    error.code = 11000;
    throw error;
  });

  const res = createResponse();

  await savePlace(createRequest(), res, next);

  assert.equal(res.statusCode, 409);
});

// TEST REMOVE PLACE

test("User can remove a saved place", async (t) => {
  t.mock.method(
    SavedPlace,
    "findOneAndDelete",
    async (filter) => {
      assert.deepEqual(filter, {
        user: USER_ID,
        temple: TEMPLE_ID,
      });

      return filter;
    }
  );

  const res = createResponse();

  await removeSavedPlace(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
});

// TEST REMOVE MISSING PLACE

test("Removing a missing saved place returns 404", async (t) => {
  t.mock.method(
    SavedPlace,
    "findOneAndDelete",
    async () => null
  );

  const res = createResponse();

  await removeSavedPlace(createRequest(), res, next);

  assert.equal(res.statusCode, 404);
});
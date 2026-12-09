const test = require("node:test");
const assert = require("node:assert/strict");

const SavedStory = require("../models/profile/savedStory.model");
const Story = require("../models/story/story.model");

const {
  getSavedStories,
  saveStory,
  removeSavedStory,
} = require("../controllers/profile/savedStory.controller");

const USER_ID = "507f1f77bcf86cd799439011";
const STORY_ID = "507f1f77bcf86cd799439012";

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

function createRequest(storyId = STORY_ID) {
  return {
    user_info: { id: USER_ID },
    params: { storyId },
  };
}

function next(error) {
  throw error;
}

// TEST GET SAVED STORIES

test("User can view their saved stories", async (t) => {
  const mockStories = [
    {
      user: USER_ID,
      story: {
        _id: STORY_ID,
        story_title: "Ancient Egypt",
        story_era: "Pharaonic",
      },
    },
  ];

  t.mock.method(SavedStory, "find", (filter) => {
    assert.deepEqual(filter, { user: USER_ID });

    return {
      populate(options) {
        assert.equal(options.path, "story");
        assert.deepEqual(options.match, {
          story_status: "Published",
        });

        return this;
      },

      async sort(order) {
        assert.deepEqual(order, { createdAt: -1 });
        return mockStories;
      },
    };
  });

  const res = createResponse();

  await getSavedStories(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.length, 1);
  assert.equal(
    res.body.data[0].story.story_title,
    "Ancient Egypt"
  );
});

// TEST EMPTY SAVED STORIES

test("User with no saved stories receives an empty list", async (t) => {
  t.mock.method(SavedStory, "find", () => ({
    populate() {
      return this;
    },

    async sort() {
      return [];
    },
  }));

  const res = createResponse();

  await getSavedStories(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
});

// TEST UNAVAILABLE STORIES

test("Unavailable stories are excluded from saved stories", async (t) => {
  t.mock.method(SavedStory, "find", () => ({
    populate() {
      return this;
    },

    async sort() {
      return [
        { user: USER_ID, story: null },
      ];
    },
  }));

  const res = createResponse();

  await getSavedStories(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
});

// TEST SAVE STORY

test("User can save a published story", async (t) => {
  t.mock.method(Story, "findOne", async (filter) => {
    assert.deepEqual(filter, {
      _id: STORY_ID,
      story_status: "Published",
    });

    return {
      _id: STORY_ID,
      story_status: "Published",
    };
  });

  t.mock.method(SavedStory, "create", async (data) => {
    assert.equal(data.user, USER_ID);
    assert.equal(data.story, STORY_ID);

    return data;
  });

  const res = createResponse();

  await saveStory(createRequest(), res, next);

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.message, "Story saved successfully");
});

// TEST INVALID ID

test("Invalid story ID is rejected", async () => {
  const res = createResponse();

  await saveStory(createRequest("invalid-id"), res, next);

  assert.equal(res.statusCode, 400);
});

// TEST MISSING OR UNPUBLISHED STORY

test("Missing or unpublished story cannot be saved", async (t) => {
  t.mock.method(Story, "findOne", async (filter) => {
    assert.equal(filter.story_status, "Published");
    return null;
  });

  const createMock = t.mock.method(
    SavedStory,
    "create",
    async () => {
      throw new Error("Story should not be saved");
    }
  );

  const res = createResponse();

  await saveStory(createRequest(), res, next);

  assert.equal(res.statusCode, 404);
  assert.equal(createMock.mock.callCount(), 0);
});

// TEST DUPLICATE STORY

test("Duplicate saved story is rejected", async (t) => {
  t.mock.method(Story, "findOne", async () => ({
    _id: STORY_ID,
    story_status: "Published",
  }));

  t.mock.method(SavedStory, "create", async () => {
    const error = new Error("Duplicate story");
    error.code = 11000;
    throw error;
  });

  const res = createResponse();

  await saveStory(createRequest(), res, next);

  assert.equal(res.statusCode, 409);
});

// TEST REMOVE STORY

test("User can remove a saved story", async (t) => {
  t.mock.method(
    SavedStory,
    "findOneAndDelete",
    async (filter) => {
      assert.equal(filter.user, USER_ID);
      assert.equal(filter.story, STORY_ID);

      return filter;
    }
  );

  const res = createResponse();

  await removeSavedStory(createRequest(), res, next);

  assert.equal(res.statusCode, 200);
});

// TEST REMOVE MISSING STORY

test("Removing a missing saved story returns 404", async (t) => {
  t.mock.method(
    SavedStory,
    "findOneAndDelete",
    async () => null
  );

  const res = createResponse();

  await removeSavedStory(createRequest(), res, next);

  assert.equal(res.statusCode, 404);
});
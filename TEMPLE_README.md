# KEMETRA API --- Temple & 3D Tour Documentation

This document describes the Temple and Scene endpoints currently
implemented in the KEMETRA backend.

## Base URL

Replace `PORT` with the port configured by your backend:

``` text
http://localhost:PORT/api/v1
```

All endpoints return JSON using this response structure:

``` json
{
  "status": 200,
  "message": "Request successful",
  "data": {}
}
```

For errors, `data` may be `null`.

## Table of Contents

-   [Temples](#temples)
    -   [Create a Temple](#1-create-a-temple)
    -   [Get All Temples](#2-get-all-temples)
    -   [Get a Single Temple](#3-get-a-single-temple)
    -   [Update a Temple](#4-update-a-temple)
    -   [Delete a Temple](#5-delete-a-temple)
-   [Scenes](#scenes)
    -   [Create a Scene](#1-create-a-scene)
    -   [Get All Scenes of a Temple](#2-get-all-scenes-of-a-temple)
    -   [Get a Single Scene](#3-get-a-single-scene)
    -   [Update a Scene](#4-update-a-scene)
    -   [Delete a Scene](#5-delete-a-scene)
-   [Data Models](#data-models)
-   [Hotspot Behaviour](#hotspot-behaviour)
-   [Important Notes](#important-notes)

------------------------------------------------------------------------

# Temples

A Temple represents an Egyptian heritage location available in the
KEMETRA 3D tour. It stores general information and the main 3D model
metadata.

**Base path:** `/api/v1/temples`

  -----------------------------------------------------------------------
  Method                  Endpoint                Description
  ----------------------- ----------------------- -----------------------
  `POST`                  `/temples`              Create a temple

  `GET`                   `/temples`              Retrieve all temples

  `GET`                   `/temples/:id`          Retrieve one temple

  `PATCH`                 `/temples/:id`          Update a temple

  `DELETE`                `/temples/:id`          Delete a temple and its
                                                  associated scenes
  -----------------------------------------------------------------------

## 1. Create a Temple

Creates a new temple.

**Request**

``` http
POST /api/v1/temples
Content-Type: multipart/form-data
```

**Form-data fields**

  Key             Type     Required Description
  --------------- ------ ---------- --------------------------------
  `name`          Text          Yes Temple name
  `slug`          Text          Yes Unique URL-friendly identifier
  `description`   Text          Yes Temple description
  `location`      Text          Yes Temple location
  `period`        Text           No Historical period
  `thumbnail`     File           No Temple thumbnail image

The image field must be named exactly `thumbnail`. The upload middleware
accepts image files up to 5 MB.

**Example response --- `201 Created`**

``` json
{
  "status": 201,
  "message": "Temple created successfully",
  "data": {
    "_id": "TEMPLE_ID",
    "name": "Karnak Temple",
    "slug": "karnak-temple",
    "description": "The largest ancient religious complex in Egypt.",
    "location": "Luxor, Egypt",
    "period": "New Kingdom",
    "thumbnail": {
      "image_url": "https://res.cloudinary.com/...",
      "image_id": "kemetra/temples/..."
    },
    "model": {
      "url": null,
      "format": "glb",
      "status": "pending",
      "license": null
    },
    "isPublished": false
  }
}
```

The model object shown above represents the schema defaults; the create
endpoint's documented input fields are the form-data fields listed
above.

## 2. Get All Temples

Retrieves the temple records.

**Request**

``` http
GET /api/v1/temples
```

No request body or query parameters are required.

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Temples retrieved successfully",
  "data": [
    {
      "_id": "TEMPLE_ID",
      "name": "Karnak Temple",
      "slug": "karnak-temple",
      "description": "Temple description",
      "location": "Luxor, Egypt",
      "period": "New Kingdom",
      "thumbnail": {
        "image_url": "https://res.cloudinary.com/...",
        "image_id": "kemetra/temples/..."
      },
      "isPublished": false
    }
  ]
}
```

**Note:** The current implementation returns unpublished temples as
well. Apply publication filtering before exposing this endpoint as a
public catalogue if unpublished records should remain private.

## 3. Get a Single Temple

Retrieves a temple by its MongoDB ObjectId.

**Request**

``` http
GET /api/v1/temples/:id
```

**Example**

``` http
GET /api/v1/temples/6b17eaaecd95a7fe86435bda
```

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Temple retrieved successfully",
  "data": {
    "_id": "TEMPLE_ID",
    "name": "Karnak Temple",
    "slug": "karnak-temple",
    "description": "Temple description",
    "location": "Luxor, Egypt",
    "period": "New Kingdom",
    "thumbnail": {
      "image_url": "https://res.cloudinary.com/...",
      "image_id": "kemetra/temples/..."
    },
    "isPublished": false
  }
}
```

Possible errors include an invalid MongoDB ID (`400`) or a temple that
does not exist (`404`).

## 4. Update a Temple

Updates an existing temple. This endpoint accepts `multipart/form-data`
so a new thumbnail can be uploaded.

**Request**

``` http
PATCH /api/v1/temples/:id
Content-Type: multipart/form-data
```

**Supported fields**

  Key             Type           Description
  --------------- -------------- --------------------------------
  `name`          Text           Temple name
  `slug`          Text           Unique URL-friendly identifier
  `description`   Text           Temple description
  `location`      Text           Temple location
  `period`        Text           Historical period
  `model`         JSON/text      Main 3D model metadata
  `isPublished`   Boolean/text   Publication state
  `thumbnail`     File           Replacement thumbnail image

Only send fields that need to be changed. The thumbnail field must be
named `thumbnail`.

**Example form-data values**

``` text
name        = Karnak Temple
description = Updated temple description
thumbnail   = [select an image file]
```

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Temple updated successfully",
  "data": {
    "_id": "TEMPLE_ID",
    "name": "Karnak Temple",
    "thumbnail": {
      "image_url": "https://res.cloudinary.com/...",
      "image_id": "kemetra/temples/..."
    }
  }
}
```

When a new thumbnail is uploaded, the implementation attempts to delete
the previous Cloudinary image after the update.

## 5. Delete a Temple

Deletes a temple by ID and removes its associated scenes from the
database.

**Request**

``` http
DELETE /api/v1/temples/:id
```

**Example**

``` http
DELETE /api/v1/temples/6b17eaaecd95a7fe86435bda
```

No request body is required.

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Temple and its scenes deleted successfully",
  "data": {
    "_id": "TEMPLE_ID"
  }
}
```

The controller also attempts to delete the temple thumbnail from
Cloudinary. Verify external asset cleanup separately if needed.

------------------------------------------------------------------------

# Scenes

A Scene represents a specific position or area inside a temple's 3D
environment. A temple can contain multiple scenes.

Scenes are connected through hotspots. A navigation hotspot moves the
visitor to another scene, while an information hotspot displays
contextual information.

**Base path:** `/api/v1/scenes`

  ----------------------------------------------------------------------------
  Method                  Endpoint                     Description
  ----------------------- ---------------------------- -----------------------
  `POST`                  `/scenes/temple/:templeId`   Create a scene under a
                                                       temple

  `GET`                   `/scenes/temple/:templeId`   Retrieve all scenes
                                                       belonging to a temple

  `GET`                   `/scenes/:id`                Retrieve one scene

  `PATCH`                 `/scenes/:id`                Update a scene

  `DELETE`                `/scenes/:id`                Delete a scene
  ----------------------------------------------------------------------------

## 1. Create a Scene

Creates a scene belonging to the temple specified in the URL.

**Request**

``` http
POST /api/v1/scenes/temple/:templeId
Content-Type: application/json
```

**Example**

``` http
POST /api/v1/scenes/temple/6b17eaaecd95a7fe86435bda
```

**Request body**

``` json
{
  "title": "Main Entrance",
  "description": "The main entrance area of Karnak Temple.",
  "camera": {
    "position": {
      "x": 0,
      "y": 1.6,
      "z": 0
    },
    "rotation": {
      "x": 0,
      "y": 0,
      "z": 0
    },
    "fov": 75
  },
  "hotspots": [],
  "order": 1,
  "isPublished": false
}
```

  Field               Type      Description
  ------------------- --------- -----------------------------------------
  `title`             String    Scene title
  `description`       String    Scene description
  `camera.position`   Object    Initial camera position (`x`, `y`, `z`)
  `camera.rotation`   Object    Initial camera rotation (`x`, `y`, `z`)
  `camera.fov`        Number    Camera field of view
  `hotspots`          Array     Hotspots available in this scene
  `order`             Number    Scene ordering
  `isPublished`       Boolean   Publication state

The `templeId` is supplied through the URL; it is not required in the
request body.

**Example response --- `201 Created`**

``` json
{
  "status": 201,
  "message": "Scene created successfully",
  "data": {
    "_id": "SCENE_ID",
    "temple": "TEMPLE_ID",
    "title": "Main Entrance",
    "description": "The main entrance area of Karnak Temple.",
    "camera": {
      "position": { "x": 0, "y": 1.6, "z": 0 },
      "rotation": { "x": 0, "y": 0, "z": 0 },
      "fov": 75
    },
    "hotspots": [],
    "order": 1,
    "isPublished": false
  }
}
```

## 2. Get All Scenes of a Temple

Retrieves all scenes associated with a specific temple. Results are
sorted by `order`.

**Request**

``` http
GET /api/v1/scenes/temple/:templeId
```

**Example**

``` http
GET /api/v1/scenes/temple/6b17eaaecd95a7fe86435bda
```

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Temple scenes retrieved successfully",
  "data": [
    {
      "_id": "SCENE_ID_1",
      "temple": "TEMPLE_ID",
      "title": "Main Entrance",
      "order": 1,
      "hotspots": [],
      "isPublished": false
    },
    {
      "_id": "SCENE_ID_2",
      "temple": "TEMPLE_ID",
      "title": "Great Hypostyle Hall",
      "order": 2,
      "hotspots": [],
      "isPublished": false
    }
  ]
}
```

The example is abbreviated; actual responses include camera settings,
descriptions, and timestamps.

## 3. Get a Single Scene

Retrieves one scene by its MongoDB ObjectId.

**Request**

``` http
GET /api/v1/scenes/:id
```

**Example**

``` http
GET /api/v1/scenes/6b17ef910fadffb463ae9f1c
```

The endpoint populates: - `temple` with the temple's `_id`, `name`, and
`slug`. - `hotspots.targetScene` with the destination scene's `_id`,
`title`, and `order`.

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Scene retrieved successfully",
  "data": {
    "_id": "SCENE_ID",
    "temple": {
      "_id": "TEMPLE_ID",
      "name": "Karnak Temple",
      "slug": "karnak-temple"
    },
    "title": "Main Entrance",
    "description": "The main entrance area of Karnak Temple.",
    "camera": {
      "position": { "x": 0, "y": 1.6, "z": 0 },
      "rotation": { "x": 0, "y": 0, "z": 0 },
      "fov": 75
    },
    "hotspots": [
      {
        "_id": "HOTSPOT_ID",
        "title": "Enter Great Hypostyle Hall",
        "description": "Move from the entrance into the Great Hypostyle Hall.",
        "type": "navigation",
        "targetScene": {
          "_id": "DESTINATION_SCENE_ID",
          "title": "Great Hypostyle Hall",
          "order": 2
        },
        "position": {
          "x": 0,
          "y": 1.5,
          "z": -4
        }
      }
    ],
    "order": 1,
    "isPublished": false
  }
}
```

## 4. Update a Scene

Updates scene properties. Only include the fields that need to change.

**Request**

``` http
PATCH /api/v1/scenes/:id
Content-Type: application/json
```

**Example --- update camera settings**

``` json
{
  "camera": {
    "position": {
      "x": 3,
      "y": 1.8,
      "z": 2
    },
    "rotation": {
      "x": 0,
      "y": 0.8,
      "z": 0
    },
    "fov": 80
  }
}
```

Supported fields:

-   `title`
-   `description`
-   `camera`
-   `hotspots`
-   `order`
-   `isPublished`

**Important --- hotspots are replaced as an array.** If you PATCH
`hotspots`, send the complete array you want the scene to have. Existing
hotspots not included in the submitted array will be removed.

**Example --- replace the scene hotspots**

``` json
{
  "hotspots": [
    {
      "title": "Return to Main Entrance",
      "description": "Go back to the main entrance.",
      "type": "navigation",
      "targetScene": "MAIN_ENTRANCE_SCENE_ID",
      "position": {
        "x": 0,
        "y": 1.5,
        "z": 4
      }
    },
    {
      "title": "The Great Columns",
      "description": "Learn about the columns in the hall.",
      "type": "information",
      "position": {
        "x": 2,
        "y": 2,
        "z": 3
      }
    }
  ]
}
```

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Scene updated successfully",
  "data": {
    "_id": "SCENE_ID",
    "title": "Great Hypostyle Hall",
    "hotspots": []
  }
}
```

The response above is abbreviated. The actual response returns the
updated scene document.

### Hotspot fields

  -----------------------------------------------------------------------
  Field             Type              Required /        Description
                                      behaviour         
  ----------------- ----------------- ----------------- -----------------
  `title`           String            Required by the   Hotspot label
                                      hotspot schema    

  `description`     String            Optional          Information shown
                                                        to the visitor

  `type`            String            Required;         Hotspot behaviour
                                      `navigation` or   
                                      `information`     

  `targetScene`     ObjectId          Required for      Destination scene
                                      `navigation`; not 
                                      needed for        
                                      `information`     

  `position.x`      Number            Required          X coordinate in
                                                        the 3D world

  `position.y`      Number            Required          Y coordinate in
                                                        the 3D world

  `position.z`      Number            Required          Z coordinate in
                                                        the 3D world
  -----------------------------------------------------------------------

**Navigation hotspot example**

``` json
{
  "title": "Enter Great Hypostyle Hall",
  "description": "Move into the Great Hypostyle Hall.",
  "type": "navigation",
  "targetScene": "DESTINATION_SCENE_ID",
  "position": {
    "x": 0,
    "y": 1.5,
    "z": -4
  }
}
```

**Information hotspot example**

``` json
{
  "title": "The Great Columns",
  "description": "Learn about the columns in this hall.",
  "type": "information",
  "position": {
    "x": 2,
    "y": 2,
    "z": 3
  }
}
```

The backend validates navigation destinations. A destination must exist
and belong to the same temple as the scene containing the hotspot.
Invalid or cross-temple destinations are rejected with
`400 Bad Request`.

## 5. Delete a Scene

Deletes a scene by ID.

**Request**

``` http
DELETE /api/v1/scenes/:id
```

**Example**

``` http
DELETE /api/v1/scenes/SCENE_ID
```

No request body is required.

When a scene is deleted, the controller also removes navigation hotspots
in other scenes that point to the deleted scene.

**Example response --- `200 OK`**

``` json
{
  "status": 200,
  "message": "Scene deleted successfully",
  "data": {
    "_id": "SCENE_ID"
  }
}
```

------------------------------------------------------------------------

# Data Models

## Temple

A Temple document contains the following main fields:

  Field                   Type      Description
  ----------------------- --------- ----------------------------------
  `name`                  String    Temple name
  `slug`                  String    Unique, lowercase URL identifier
  `description`           String    Temple description
  `location`              String    Geographic location
  `period`                String    Historical period
  `thumbnail.image_url`   String    Cloudinary image URL
  `thumbnail.image_id`    String    Cloudinary public ID
  `model.url`             String    Main 3D model URL
  `model.format`          String    `glb` or `gltf`
  `model.status`          String    `pending` or `ready`
  `model.license`         String    Model license information
  `isPublished`           Boolean   Publication state

## Scene

A Scene document contains:

  Field               Type       Description
  ------------------- ---------- -------------------------------------
  `temple`            ObjectId   Reference to the parent Temple
  `title`             String     Scene title
  `description`       String     Scene description
  `camera.position`   Object     Initial camera position
  `camera.rotation`   Object     Initial camera rotation
  `camera.fov`        Number     Camera field of view
  `hotspots`          Array      Navigation and information hotspots
  `order`             Number     Scene order within the temple
  `isPublished`       Boolean    Publication state

------------------------------------------------------------------------

# Hotspot Behaviour

There are two hotspot types:

### 1. Navigation

A navigation hotspot connects the current scene to another scene in the
same temple.

``` text
Main Entrance
      |
      | Navigation hotspot
      v
Great Hypostyle Hall
```

The frontend can read `hotspot.targetScene._id` from the populated
single-scene response to identify the destination.

### 2. Information

An information hotspot displays contextual content and does not navigate
to another scene. Its `targetScene` is not required and is returned as
`null` in the tested response.

------------------------------------------------------------------------

# Important Notes

1.  **Scene coordinates:** Camera and hotspot coordinates must match the
    coordinate system and scale of the selected 3D model. The sample
    coordinates in this document are illustrative test values, not final
    placements.
2.  **One model, multiple scenes:** A temple has its main 3D model;
    scenes represent different locations or camera positions within that
    environment. They are not necessarily separate 3D model files.
3.  **Publication:** The current GET endpoints return unpublished
    records too. The current documentation does not imply that
    public/private filtering is implemented.
4.  **Authentication:** The documented routes are the routes currently
    registered. Authentication and authorization requirements should be
    documented when middleware is added.
5.  **ObjectIds:** Replace placeholders such as `TEMPLE_ID`, `SCENE_ID`,
    and `DESTINATION_SCENE_ID` with actual MongoDB ObjectIds.
6.  **Uploads:** Temple thumbnail uploads use the multipart field
    `thumbnail`. The upload middleware restricts uploads to image files
    with a maximum size of 5 MB.

const mongoose = require("mongoose");
require("dotenv").config();
const TEMPLE = require("../models/tour/temple.model.js");

// Editorial sample records. Verify descriptions and media before publication.
const places = [
  {
    name: "Giza Pyramids",
    slug: "giza-pyramids",
    description: "A pyramid landscape on the Giza Plateau, associated with the Old Kingdom.",
    location: "Giza Plateau",
    period: "Old Kingdom",
    era: "Pharaonic",
    type: "Pyramid complex",
    guide: "Not attached",
  },
  {
    name: "Karnak Temple",
    slug: "karnak-temple",
    description: "A major temple complex at Luxor, shaped by successive periods of construction.",
    location: "Luxor",
    period: "New Kingdom and later",
    era: "Pharaonic",
    type: "Temple complex",
    guide: "Not attached",
  },
  {
    name: "Philae Temple",
    slug: "philae-temple",
    description: "A temple complex near Aswan associated with the worship of Isis.",
    location: "Aswan",
    period: "Greco-Roman",
    era: "Pharaonic",
    type: "Temple",
    guide: "Not attached",
  },
  {
    name: "Saints Sergius & Bacchus",
    slug: "saints-sergius-and-bacchus",
    description: "A historic church in Old Cairo associated with Egypt's Coptic heritage.",
    location: "Old Cairo",
    period: "Coptic Egypt",
    era: "Coptic",
    type: "Church",
    guide: "Not attached",
  },
  {
    name: "Sultan Hassan",
    slug: "sultan-hassan",
    description: "A monumental mosque and madrasa complex in historic Cairo.",
    location: "Historic Cairo",
    period: "Mamluk period",
    era: "Islamic",
    type: "Mosque & madrasa",
    guide: "Not attached",
  },
  {
    name: "The Hanging Church",
    slug: "the-hanging-church",
    description: "A historic Coptic church located in Old Cairo.",
    location: "Old Cairo",
    period: "Coptic Egypt",
    era: "Coptic",
    type: "Church",
    guide: "Not attached",
  },
];

const seedPlaces = async () => {
  try {
    if (!process.env.DB) throw new Error("DB is missing from .env");
    await mongoose.connect(process.env.DB);

    let inserted = 0;
    for (const place of places) {
      const result = await TEMPLE.updateOne(
        { slug: place.slug },
        {
          $setOnInsert: {
            ...place,
            status: "Draft",
            isPublished: false,
          },
        },
        { upsert: true, runValidators: true }
      );
      inserted += result.upsertedCount || 0;
    }

    console.log(`Places seed complete: ${inserted} new drafts, ${places.length - inserted} already present.`);
  } catch (error) {
    console.error("Places seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedPlaces();

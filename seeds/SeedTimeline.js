const mongoose = require("mongoose");
require("dotenv").config();
const TIMELINE = require("../models/timeline/timeline.model.js");

const eras = [
  [
    "predynastic",
    "Predynastic and Early Dynastic",
    "c. 6000–2686 BCE",
    "Origins take form.",
    "Pharaonic",
    "The Nile landscape supported communities whose craft, belief, and political organization shaped the foundations of ancient Egypt.",
    "Upper and Lower Egypt",
    "Settlement, ritual and early kingship",
    "Burial grounds, ceremonial objects and early cities",
  ],
  [
    "old-kingdom",
    "Old Kingdom",
    "c. 2686–2181 BCE",
    "A horizon takes shape.",
    "Pharaonic",
    "The pyramid landscapes offer a way into the Old Kingdom. Look beyond their silhouettes to a wider world of architecture, belief and human endeavour.",
    "Giza Plateau · Memphis region",
    "Architecture, kingship and remembrance",
    "Pyramid complexes, tombs and connecting spaces",
  ],
  [
    "middle-kingdom",
    "Middle Kingdom",
    "c. 2055–1650 BCE",
    "The kingdom is renewed.",
    "Pharaonic",
    "A renewed state connected royal authority with regional traditions, literature, engineering and a changing sacred landscape.",
    "Thebes · Fayoum · Middle Egypt",
    "Renewal, literature and regional power",
    "Temples, settlements and royal building programmes",
  ],
  [
    "new-kingdom",
    "New Kingdom",
    "c. 1550–1069 BCE",
    "Egypt looks beyond its borders.",
    "Pharaonic",
    "Monumental temples, international exchange and richly decorated tombs reveal an era of expansion and cultural production.",
    "Thebes · Nile Valley",
    "Empire, devotion and royal memory",
    "Temple precincts, tombs and processional routes",
  ],
  [
    "late-period",
    "Late Period",
    "c. 664–332 BCE",
    "Tradition meets a changing world.",
    "Pharaonic",
    "Older forms were revisited as Egypt navigated renewed local rule, foreign powers and far-reaching Mediterranean connections.",
    "Delta · Memphis · Upper Egypt",
    "Revival, exchange and resilience",
    "Temple additions, sculpture and sacred animal sites",
  ],
  [
    "greco-roman",
    "Greco-Roman",
    "332 BCE–395 CE",
    "Cultures gather along the Nile.",
    "Greco-Roman",
    "Egyptian, Greek and Roman traditions met in cities, temples, ports and everyday life across the country.",
    "Alexandria · Delta · Nile Valley",
    "Cultural exchange, cities and belief",
    "Libraries, temples, ports and domestic life",
  ],
  [
    "coptic",
    "Coptic Egypt",
    "c. 1st–7th centuries CE",
    "Faith reshapes the landscape.",
    "Coptic",
    "Churches, monasteries, manuscripts and textiles trace the growth of Christian communities within Egypt’s layered heritage.",
    "Old Cairo · Desert monasteries · Upper Egypt",
    "Faith, community and pilgrimage",
    "Churches, monasteries, manuscripts and textiles",
  ],
  [
    "islamic",
    "Islamic Egypt",
    "from 641 CE",
    "A city of learning and craft grows.",
    "Islamic",
    "Mosques, schools, markets and workshops reveal connected traditions of worship, learning, architecture and urban life.",
    "Historic Cairo · Delta · regional cities",
    "Urban life, learning and craftsmanship",
    "Mosques, madrasas, streets and decorative arts",
  ],
];

async function seed() {
  if (!process.env.DB) throw new Error("DB is missing from .env");
  await mongoose.connect(process.env.DB);
  let inserted = 0;
  for (const [order, values] of eras.entries()) {
    const [
      slug,
      name,
      period,
      subtitle,
      category,
      description,
      landscape,
      focus,
      closer,
    ] = values;
    const result = await TIMELINE.updateOne(
      { slug },
      {
        $setOnInsert: {
          slug,
          name,
          period,
          subtitle,
          category,
          description,
          landscape,
          focus,
          closer,
          order,
          status: "Draft",
          certainty: "Approximate",
          sourceNote:
            "Sample editorial content; requires historical review before publication.",
        },
      },
      { upsert: true, runValidators: true },
    );
    if (result.upsertedCount) inserted++;
  }
  console.log(
    `Timeline seed complete: ${inserted} new draft eras, ${eras.length - inserted} already present.`,
  );
}

seed()
  .catch((error) => {
    console.error("Timeline seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

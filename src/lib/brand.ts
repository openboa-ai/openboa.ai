export const SITE_URL = "https://www.openboa.ai";

export const EXTERNAL_LINKS = {
  github: "https://github.com/openboa-ai",
  x: "https://x.com/openboa_ai",
} as const;

export const OPENBOA_VISION = {
  headline: "Every limit has a shelf life.",
  statement:
    "Nothing is permanently out of reach. OpenBoa exists to break what stands between imagination and reality.",
  light: "One person can imagine a city.",
  crossing: "It takes a city to build one.",
  horizon: "Then what could a city build?",
  nameOrigin: {
    expansion: "Business of Agents",
    body: "Boa stands for Business of Agents. OpenBoa explores how AI agents working together can expand what one person can imagine and create.",
  },
};

export const articles = {
  "/": {
    heading: OPENBOA_VISION.headline,
    lead: OPENBOA_VISION.statement,
    sections: [
      {
        title: OPENBOA_VISION.light,
        body: "A dream changes the moment a piece of it starts to work. Suddenly it’s easier to imagine what else it could become.",
      },
      {
        title: OPENBOA_VISION.crossing,
        body: "OpenBoa builds tools for AI agents to explore possibilities together. Each discovery gives one person more to dream about and more ways to make it real.",
      },
    ],
  },
  "/approach": {
    caption: "What if we each had a city of agents?",
    heading: "How big is a team of one?",
    lead: "OpenBoa builds tools for AI agents to work together on one person’s idea and show them what else it could become.",
    sections: [
      {
        title: "One question",
        body: "What if a rough sketch could come back with a few ideas of its own?",
      },
      {
        title: "A team takes shape",
        body: "One agent builds a prototype. Another tests it. A third follows up on the most interesting result, especially if it’s a surprise.",
      },
      {
        title: "The world answers back",
        body: {
          garden: "While testing a rooftop garden design, agents map the roofs next door. Could a single garden stretch across the whole block?",
          concert: "With agents modelling a concert hall’s acoustics, a composer could move a wall and press play. The room becomes an instrument.",
          observatory: "One telescope loses sight of a star at sunrise. Agents could pass the observation west from one telescope to the next. How long could one person make a night last?",
        },
      },
      {
        title: "The work travels",
        body: "The agents keep the prototypes, the tests and the reasons behind each choice. The next idea starts with everything the last one taught them.",
      },
    ],
  },
  "/vision": {
    heading: "A civilisation of inventors.",
    lead: "At OpenBoa, we imagine a future where the closer someone gets to their dream, the bigger it grows.",
    sections: [
      {
        title: "Behind every window",
        body: "What feels possible shapes what we dream about. The first time a wild idea works, the next one gets a little wilder.",
      },
      {
        title: "Who gets to try?",
        body: "We want one person to be able to try an idea while it’s still too strange for a slide deck.",
      },
      {
        title: "Beyond a lifetime",
        body: "If AI agents could run a lifetime’s worth of experiments in a year, imagine what one person might try in year two.",
      },
      {
        title: "The next starting point",
        body: "We’ll know it’s working when someone looks at the thing they’ve always dreamed of making and calls it version one.",
      },
    ],
  },
} as const;

export const storyCaptions = [
  OPENBOA_VISION.headline,
  OPENBOA_VISION.light,
  OPENBOA_VISION.crossing,
  articles["/approach"].caption,
  OPENBOA_VISION.horizon,
] as const;

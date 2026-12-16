import type { Subject } from "./drawings";

// Numeric slots select a resident from this palette.
export const cast = [
  { form: "cloud", pigment: "coral", span: 112 },
  { form: "arch", pigment: "ochre", span: 103 },
  { form: "sprout", pigment: "teal", span: 102 },
  { form: "clover", pigment: "violet", span: 83 },
  { form: "pebble", pigment: "sky", span: 78 },
  { form: "ghost", pigment: "sage", span: 79 },
] as const;

export const slots: (Subject | number)[] = [
  "Spoons",
  "Canister",
  "Penne",
  3,
  "Milk",
  "Sardines",
  "Olives",
  "Pitcher",
  "Bottle",
  "Bowls",
  4,
  "Cheese",
  "Rice",
  5,
  "Pear",
  "Mill",
  "Moka",
  "Cups",
  0,
  "Kettle",
  1,
  "Baguettes",
  2,
  "Doughnuts",
];

// Silhouettes share a baseline at 120. Outlines keep a constant printed weight
// across the different sizes of objects on each shelf.
type Drawing = {
  top: number;
  width: number;
  shell: string;
  line?: string;
  black?: string;
  cut?: string;
};
const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const drawings = {
  Spoons: {
    top: -16,
    width: 68,
    shell: "M5 46H63V114Q63 120 57 120H11Q5 120 5 114Z M41 45L46 24C39 17 48 -7 58 0C65 4 59 25 50 25L45 45Z",
    black: "M26 46L18 18C5 18 -3 -15 9 -16C22 -18 29 11 22 16L30 46Z",
  },
  Canister: {
    top: 44,
    width: 82,
    shell: "M2 64H80V114Q80 120 74 120H8Q2 120 2 114Z",
    black: "M2 77H80V114Q80 120 74 120H8Q2 120 2 114Z M0 59Q6 54 41 54T82 59V65H0Z" + circle(41, 50, 6),
  },
  Penne: {
    top: 10,
    width: 80,
    shell: "M10 18H70V32Q78 36 78 45V111Q78 120 69 120H11Q2 120 2 111V45Q2 36 10 32Z",
    line: "M10 31H70M19 96L19 51M27 96V49M35 96V51M43 96V48M51 96V51M59 96V50",
    black: "M7 10H73V21H7Z",
  },
  Milk: {
    top: -6,
    width: 57,
    shell: "M13 -6H44V20C44 32 55 35 55 54V113Q55 120 48 120H9Q2 120 2 113V54C2 35 13 32 13 20Z",
    line: "M2 67H55M13 3H44",
  },
  Sardines: {
    top: 67,
    width: 96,
    shell: "M2 84Q2 75 11 75H85Q94 75 94 84V111Q94 120 85 120H11Q2 120 2 111Z",
    line: "M11 75Q13 64 30 68L47 75",
    black: "M24 98Q38 80 60 96L72 87V108L60 100Q39 115 24 98Z",
    cut: circle(33, 97, 1.8),
  },
  Olives: {
    top: 35,
    width: 84,
    shell: "M14 38H70V49C88 56 87 120 66 120H18C-3 120 -4 56 14 49Z",
    line: "M14 48H70",
    black:
      "M11 35H73V42H11Z" + circle(22, 92, 11) + circle(45, 99, 11) + circle(63, 84, 10) + circle(41, 77, 10),
  },
  Pitcher: {
    top: 15,
    width: 100,
    shell: "M1 15H65Q66 39 76 79Q81 105 65 120H21Q6 107 11 81Q20 38 15 32Z",
    line: "M66 36C105 16 112 76 77 82M67 45C95 28 99 69 76 74",
    black: "M11 81Q6 107 21 120H65Q81 105 76 79L73 68C55 48 30 89 11 81Z",
  },
  Bottle: {
    top: -19,
    width: 51,
    shell: "M15 -16H36V25Q49 30 49 45V114Q49 120 43 120H8Q2 120 2 114V45Q2 30 15 25Z",
    black: "M13 -19H38V-10H13Z M15 -6H36V25Q49 30 49 45V114Q49 120 43 120H8Q2 120 2 114V45Q2 30 15 25Z",
    cut: "M2 60H49V85H2Z",
  },
  Bowls: {
    top: 62,
    width: 96,
    shell: "M1 98H95Q86 120 70 120H26Q10 120 1 98Z",
    black: "M2 88H94L89 96H7Z M2 75H94L89 83H7Z M2 62H94L89 70H7Z",
  },
  Rice: {
    top: 2,
    width: 87,
    shell: "M10 19H77L85 38V112Q85 120 77 120H10Q2 120 2 112V38Z",
    black: "M7 2H80V22H7Z",
    line: "M2 59H85V97H2" + circle(43, 78, 8),
  },
  Pear: {
    top: 23,
    width: 72,
    shell: "M26 54C30 38 44 38 48 59C51 74 70 77 70 97Q70 120 39 120Q2 120 2 97C2 77 22 70 26 54Z",
    line: "M36 44Q34 31 42 22",
    black: "M38 34Q48 12 71 27Q59 44 38 34Z",
  },
  Mill: {
    top: -5,
    width: 59,
    shell: "M8 38H51C39 63 46 74 53 88Q57 95 57 120H2Q2 99 6 89C13 73 19 63 8 38Z",
    black: circle(29.5, 16, 21) + "M5 33H54V42H5Z M2 107H57V120H2Z",
  },
  Moka: {
    top: 24,
    width: 105,
    shell: "M0 43L38 32L77 43L62 83H24Z M24 83H62L74 120H12Z",
    line: "M0 43H77M28 43L34 83L28 120M53 43L50 83L55 120",
    black: "M74 43H104V77H93V52H72ZM23 79H64V87H23ZM32 24H44V35H32Z",
  },
  Cups: {
    top: 42,
    width: 83,
    shell: "M17 53L73 42L72 80H31Z M2 76H67Q67 120 46 120H23Q2 120 2 76Z",
    line: "M67 82H76C88 82 77 106 62 105",
    black: "M2 76H67Q67 120 46 120H23Q2 120 2 76Z",
  },
  Kettle: {
    top: 18,
    width: 113,
    shell: "M40 62L26 86L8 69H0L24 107Q26 120 44 120H91Q122 113 105 78Q99 66 91 62Z",
    line: "M33 76C24 3 113 3 103 76M39 62H94",
    black: "M32 63Q67 44 101 63Z" + circle(67, 50, 5) + "M46 28Q67 14 88 28L84 35Q67 25 50 35Z",
  },
  Baguettes: {
    top: -25,
    width: 97,
    shell: "M18 64L5 -8C1 -32 31 -36 34 -10L44 68ZM46 68L62 3C68 -17 95 -7 90 12L77 68Z M1 60H96L86 120H11Z",
    line: "M12 3L26 -7M16 22L30 12M19 41L33 31M67 18L85 11M63 37L80 31",
    black: "M2 60H18L25 120H11ZM35 60H51L51 120H38ZM68 60H84L78 120H63Z",
  },
  Cheese: {
    top: 58,
    width: 94,
    shell: "M2 87L74 58Q91 68 92 87V120H2Z",
    line: "M2 87H92",
    black: circle(23, 104, 5) + circle(49, 98, 4) + circle(73, 108, 7),
  },
  Doughnuts: {
    top: 30,
    width: 85,
    shell:
      "M17 90H68A15 15 0 0 1 68 120H17A15 15 0 0 1 17 90Z M17 60H68A15 15 0 0 1 68 90H17A15 15 0 0 1 17 60Z M17 30H68A15 15 0 0 1 68 60H17A15 15 0 0 1 17 30Z",
    black: "M17 60H68A15 15 0 0 1 68 90H17A15 15 0 0 1 17 60Z",
  },
} satisfies Record<string, Drawing>;
export type Subject = keyof typeof drawings;
export function engraving(name: Subject): Drawing {
  return drawings[name];
}

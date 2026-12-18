export type Pt = [number, number];

export const AGE_GROUPS = ["U8", "U9", "U10", "U11", "U12", "U13", "U14", "U15", "U16", "U17", "U19", "Senior"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export type Category =
  | "warmup"
  | "batting"
  | "running"
  | "bowling"
  | "spin"
  | "fielding"
  | "catching"
  | "keeping"
  | "game"
  | "conditioning"
  | "cooldown";

export const CATEGORY_LABEL: Record<Category, string> = {
  warmup: "Warm-up",
  batting: "Batting",
  running: "Running between wickets",
  bowling: "Pace bowling",
  spin: "Spin bowling",
  fielding: "Fielding",
  catching: "Catching",
  keeping: "Wicketkeeping",
  game: "Game",
  conditioning: "Conditioning",
  cooldown: "Cool-down",
};

export type Theme =
  | "drives"
  | "defence"
  | "backfoot"
  | "running"
  | "decision"
  | "pace"
  | "spin"
  | "groundfielding"
  | "catching"
  | "throwing"
  | "keeping"
  | "conditioning"
  | "communication"
  | "fun";

export const THEMES: { id: Theme; label: string }[] = [
  { id: "drives", label: "Front-foot drives" },
  { id: "defence", label: "Batting defence" },
  { id: "backfoot", label: "Back-foot shots (pull & cut)" },
  { id: "running", label: "Running between the wickets" },
  { id: "decision", label: "Game awareness" },
  { id: "pace", label: "Pace bowling" },
  { id: "spin", label: "Spin bowling" },
  { id: "groundfielding", label: "Ground fielding" },
  { id: "catching", label: "Catching" },
  { id: "throwing", label: "Throwing & run-outs" },
  { id: "keeping", label: "Wicketkeeping" },
  { id: "conditioning", label: "Fitness (with the ball)" },
  { id: "communication", label: "Calling & communication" },
  { id: "fun", label: "Fun & engagement" },
];

/** Ball and protection level.
 *  0 = soft ball (tennis / foam), 1 = safety ball (windball / incrediball),
 *  2 = hard ball, controlled (throwdowns, feeds; helmets for batters and keepers up),
 *  3 = hard ball at full pace (nets, match play) */
export type ContactLevel = 0 | 1 | 2 | 3;

export const CONTACT_LABEL: Record<ContactLevel, string> = {
  0: "Soft ball (tennis / foam)",
  1: "Safety ball (windball / incrediball)",
  2: "Hard ball, controlled feeds",
  3: "Hard ball, full pace",
};

export type Kit = "cones" | "stumps" | "bats" | "soft balls" | "hard balls" | "helmets & pads" | "nets" | "bibs";

/** a = batting side (navy), d = fielding side (red), n = bowler/feeder (gold), c = coach, b = unused */
export type Team = "a" | "d" | "n" | "c" | "b";

export interface Actor {
  id: string;
  t: Team;
  /** one position per frame; shorter paths hold their last point */
  p: Pt[];
  /** carries a bat */
  s?: boolean;
  /** frames where the player dives */
  down?: number[];
  /** frames where the player jumps */
  up?: number[];
  label?: string;
}

export interface Diagram {
  w: number;
  h: number;
  /** ms per frame */
  ms?: number;
  frames: number;
  actors: Actor[];
  /** holder id or point, one per frame */
  ball?: (string | Pt)[];
  cones?: Pt[];
  /** sets of stumps */
  stumps?: Pt[];
  /** pitch / net strips */
  strips?: { x: number; y: number; w: number; h: number }[];
  /** boundary / crease markings: y values */
  lines?: { y: number; label?: string }[];
  zones?: { x: number; y: number; w: number; h: number; label?: string }[];
}

export interface Drill {
  id: string;
  name: string;
  cat: Category;
  themes: Theme[];
  /** inclusive index range into AGE_GROUPS */
  ages: [number, number];
  contact: ContactLevel;
  /** players per group */
  players: { min: number; ideal: number; max: number };
  /** default and allowed minutes */
  mins: number;
  minMins: number;
  maxMins: number;
  area: string;
  kit: Kit[];
  intensity: 1 | 2 | 3;
  summary: string;
  setup: string[];
  run: string[];
  points: string[];
  /** short phrases read aloud in Pitch Mode */
  cues: string[];
  prog: string[];
  reg: string[];
  safety?: string;
  diagram: Diagram;
}

export interface SessionInput {
  age: number;
  squad: number;
  minutes: number;
  themes: Theme[];
  contact: ContactLevel;
  kit: Kit[];
  coaches: number;
  seed: number;
  /** weather-aware tweaks */
  weather?: "dry" | "wet" | "hot" | "cold";
  /** drill that must be in the session */
  include?: string;
}

export interface SessionBlock {
  kind: "drill" | "water";
  drillId?: string;
  minutes: number;
  groups?: number;
  groupSize?: number;
  note?: string;
}

export interface Session {
  title: string;
  input: SessionInput;
  blocks: SessionBlock[];
  notes: string[];
  createdAt: string;
  source?: "builder" | "ai" | "shared";
}

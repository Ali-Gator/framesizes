# size-engine Specification

## Purpose

The single source of every size the site shows. It holds the frame size catalog and derives from it everything a page prints or draws: centimetres, the written form of a size, orientation, the next size up, mat pairings, frame anatomy, the true-scale wall scene and the wall tool's geometry. Pages never type a size by hand.

## Public Interface

```typescript
// packages/sizes (@framesizes/sizes), source-only: exports ./src/index.ts
interface Size {
  w: number;
  h: number;
} // inches, width first
type Unit = "in" | "cm";
type SizeForm = "search" | Unit; // "8x10" | "8 × 10 in" | "20.3 × 25.4 cm"
function toCm(inches: number): number; // one decimal
function toWholeCm(inches: number): number;
function writeSize(size: Size, form: SizeForm): string;
function feetAndInches(inches: number): string; // "5 ft 9 in"
function eighthsOf(inches: number): { whole: number; eighths: number }; // nearest eighth: 16.378 → 16, 3
function inEighths(inches: number): string; // nearest eighth: "7½", "¼", "10"
function writeEighths(size: Size): string; // "7½ × 9½ in"
function readLength(text: string): number | undefined; // "8", "8.125", "8,5", "3/4", "8 1/8", "8-1/8", "8⅛"

type Orientation = "portrait" | "landscape" | "square";
interface Frame extends Size {
  id: string; // oriented: "10x8" is a landscape 8x10
  orientation: Orientation;
  use: string;
  common: boolean; // one of the six most common sizes
  major: boolean; // labelled first in a comparison drawing
  mat: Size | null; // the usual mat image, turned with the frame
}
const CATALOG: readonly Frame[]; // upright: rectangular, then square
function framesFor(orientation: Orientation): readonly Frame[];
function findFrame(id: string): Frame | undefined;
function commonFrames(): readonly Frame[];
function nextSizeUp(frame: Frame): Frame | undefined;
const MOULDING = 1; // in, the example moulding
const MAT_OVERLAP = 0.25; // in, per side
function frameAnatomy(args: { frame: Size; image: Size; moulding?: number; overlap?: number }): {
  outside: Size;
  frame: Size;
  matOpening: Size;
  image: Size;
};
const CHECK: { date: string; sources: readonly { name: string; url: string }[] };

type ReferenceId = "sofa" | "person" | "door";
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
} // in; x from the centre line, y above the floor
const WALL_HEIGHT = 96,
  ABOVE_SOFA = 8,
  PERSON_HEIGHT = 69,
  CENTRE_LINE = 57;
const SOFA = { width: 84, back: 34 },
  DOOR = { width: 30, height: 80 };
const REFERENCE_IDS: readonly ReferenceId[];
const REFERENCES: Record<
  ReferenceId,
  { name: string; frameX: number; centred: boolean; box: Rect }
>;
function wallScene(args: {
  frame: Size;
  ghost?: Size | null;
  reference: ReferenceId;
  moulding?: number;
}): {
  frame: { outside: Rect; art: Rect };
  ghost: Rect | null;
  reference: { id: ReferenceId; box: Rect };
  centreLine: number | null;
};
function referenceSentence(reference: ReferenceId, unit: Unit): string;

// The wall tool (wall.ts): Rect in inches, x from the wall's or photo's left edge, y up from its bottom.
type KnownId = "wall" | "door" | "sofa" | "bed" | "letter" | "a4" | "card";
type KnownLength =
  | { kind: "fixed"; inches: number }
  | { kind: "default"; in: number; cm: number }
  | { kind: "none" };
const KNOWN_THINGS: readonly { id: KnownId; name: string; edge: string; length: KnownLength }[];
const KNOWN_IDS: readonly KnownId[];
function defaultLength(id: KnownId, unit: Unit): number | null;
interface Point {
  x: number;
  y: number;
} // photo pixels, top-left origin
interface Photo {
  width: number;
  height: number;
} // pixels
function scaleFromMark(a: Point, b: Point, inches: number): number | null; // px per inch
function photoSize(photo: Photo, scale: number): Size;
function rectToPhoto(rect: Rect, photo: Photo, scale: number): Rect; // pixels, top-left origin
function photoPointToWall(p: Point, photo: Photo, scale: number): Point; // inches
interface Edges {
  left: number | null;
  right: number | null;
  top: number | null;
  bottom: number | null;
}
interface Wall {
  bounds: Rect;
  edges: Edges;
} // a frame never leaves bounds
const DEMO_ROOM: { wall: Wall; sofa: Rect; frame: Rect };
type Side = "left" | "right" | "above" | "below";
type Distances = Record<Side, number | null>;
function frameDistances(frame: Rect, others: readonly Rect[], wall: Wall): Distances;
function setDistance(
  frame: Rect,
  side: Side,
  value: number,
  others: readonly Rect[],
  wall: Wall,
): Rect;
function photoEdges(
  photo: Photo,
  scale: number,
  marks: { floor?: number | null; wall?: readonly [Point, Point] | null },
): Edges;
function markedFurniture(
  known: KnownId,
  mark: readonly [Point, Point],
  scale: number,
  photo: Photo,
  edges: Edges,
): Rect | null;
const SNAP = 1,
  PLACE_GAP = 3; // in
function snapFrame(
  frame: Rect,
  others: readonly Rect[],
  furniture: readonly Rect[],
  wall?: Wall, // given: no snap leaves its bounds
): { frame: Rect; lines: { vertical: number[]; horizontal: number[] } };
function placeBeside(size: Size, selected: Rect | null, others: readonly Rect[], wall: Wall): Rect;

// gallery.ts
interface Stack {
  dir: "row" | "column";
  items: readonly (string | Stack)[];
} // leaves are oriented catalog ids
interface Template {
  id: string;
  name: string;
  stack: Stack;
}
const TEMPLATES: readonly Template[]; // five, in page order
const GALLERY_GAP = 3; // in, = PLACE_GAP
interface Layout {
  frames: { id: string; rect: Rect }[];
  box: Rect;
}
function layoutTemplate(
  stack: Stack,
  gap: number,
  wall: Wall,
  furniture: Rect | null,
): Layout | null;
type Hanger =
  { kind: "one"; drop: number | null } | { kind: "two"; drop: number | null; inset: number | null };
type NoNail = "no-drop" | "drop-out-of-range" | "no-inset" | "inset-out-of-range";
function nailMarks(rect: Rect, hanger: Hanger): { ring: "left" | "right" | null; point: Point }[];
interface Nail {
  frame: number; // index into the measured items
  ring: "left" | "right" | null;
  across: number; // from the group's left edge
  down: number; // from the group's top edge
  floor: number | null;
}
interface GroupMeasure {
  width: number;
  height: number;
  aboveFloor: number | null;
  toCeiling: number | null;
  left: number | null;
  right: number | null; // negative past the edge
  nails: Nail[]; // in rows
  missing: { frame: number; reason: NoNail }[];
}
function measureGroup(
  items: readonly { rect: Rect; hanger: Hanger }[],
  wall: Wall,
): GroupMeasure | null;
function groupDistances(rects: readonly Rect[], furniture: Rect | null, wall: Wall): Distances;
function setGroupDistance(
  rects: readonly Rect[],
  side: Side,
  value: number,
  furniture: Rect | null,
  wall: Wall,
): Rect[];
function centreGroup(rects: readonly Rect[], wall: Wall): Rect[];

// screen.ts: the actual size viewer's sizes and a screen's scale (CSS px per inch)
interface ActualSize extends Size {
  id: string; // "8x10", "A4"
  label: string; // "8×10", "A4"
}
const ACTUAL_SIZES: readonly ActualSize[]; // 4x6, 5x7, 8x10, 11x14, 16x20 from the catalog, A4, A3 from mm
function oneDecimal(n: number): string; // "8", "8.3"
function writeActual(size: Size, unit: Unit): string; // "8.3 × 11.7 in", "21.0 × 29.7 cm"
const CHECK_OBJECTS: { card: Edges; letter: Edges; a4: Edges }; // { short, long } in inches
function scaleFromDiagonal(w: number, h: number, diagonal: number): number | null;
interface ScreenInfo {
  w: number;
  h: number;
  coarse: boolean;
}
function isPhoneScreen(screen: Size): boolean; // shorter side <= 500 CSS px
function isTabletScreen(screen: ScreenInfo): boolean; // not a phone, coarse pointer, shorter side <= 1100
function guessDiagonal(screen: ScreenInfo): number; // 6.1 | 11 | 14 | 23
function guessScale(screen: ScreenInfo): number;

// measure.ts: a measured frame named as a standard, metric or custom size (inches)
const MEASURE_TOLERANCE = 0.375; // in, per side, inclusive
const LIP = 0.25; // in, the frame lip per side
const METRIC_FRAMES: readonly ActualSize[]; // A4, A3 (ACTUAL_SIZES records), "30x40 cm", "40x50 cm", "50x70 cm"
type Measurement =
  | { kind: "inside"; size: Size }
  | { kind: "front"; size: Size; lip?: number }
  | { kind: "outside"; size: Size; face: number; lip?: number } // face: moulding seen from the front, lip included
  | { kind: "mat"; size: Size; overlap?: number };
type Identified =
  // size: the frame (or print) size the numbers give, as measured
  | { kind: "standard"; size: Size; frame: Frame }
  | { kind: "metric"; size: Size; metric: ActualSize; close?: Frame }
  | {
      kind: "custom";
      size: Size;
      below?: Frame;
      above?: Frame;
      squareBelow?: Frame; // only for a near-square size (BL-106)
      squareAbove?: Frame;
    }
  | { kind: "mat"; size: Size; frames: readonly Frame[] };
function identifyFrame(m: Measurement): Identified | undefined;
function matchLargestPrint(print: Size): Identified; // from a frame: no more than ⅟₁₆ in bigger, ⅜ in smaller (not in index.ts)
type NoAnswer = "number" | "narrow" | "room";
function whyNoAnswer(m: Measurement): NoAnswer | undefined; // the rule identifyFrame refused on
interface FrameMeasurements {
  inside: Size; // the frame size
  front: Size; // inside less two LIPs
  outside: Size; // frameAnatomy with MOULDING
  face: number; // MOULDING + LIP, seen from the front
  mat?: { opening: Size; print: Size }; // absent with no pre-cut mat
}
function frameMeasurements(frame: Frame): FrameMeasurements;
function preCutFrames(print: Size): readonly Frame[]; // frames sold with a pre-cut mat for it

const MAT_WIDTH = 2; // in, the calculator's start
const MAT_WIDTHS = [1.5, 2, 2.5, 3] as const; // in, the presets
type MatQuestion =
  | { from: "print"; print: Size; width: number; overlap?: number }
  | { from: "frame"; frame: Size; width: number; overlap?: number };
interface MatAnswer {
  print: Size; // as given, or the largest print the mat holds
  opening: Size;
  frame: Size; // as given, or the frame size the print and mat give
  printMatch: Identified; // from a print: identifyFrame on the print as an inside size; from a frame: matchLargestPrint
  frameMatch: Identified; // identifyFrame on the frame as an inside size
  preCut: readonly Frame[]; // preCutFrames(print)
}
function matSizes(q: MatQuestion): MatAnswer | undefined;
type NoMat = NoAnswer; // "number" | "narrow" | "room"
function whyNoMat(q: MatQuestion): NoMat | undefined;
function matBorders(frame: Size, print: Size, overlap?: number): { side: number; top: number };
const DIPLOMA: { readonly print: Size; readonly frame: Frame }; // 8½ × 11 in, the catalog 11x14

type PosterGroup = "us" | "a-series";
interface Poster extends Size {
  id: string; // "24x36", "A2"
  group: PosterGroup;
  use: string; // "Movie posters"
}
const POSTERS: readonly Poster[]; // upright: 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 27x40, A3, A2, A1
const A_FRAMES: readonly ActualSize[]; // A2, A1: named on F6 only, not in METRIC_FRAMES
const POSTER_BORDER = { min: 1, max: 4 } as const; // in, ends included
interface MattedFrame {
  frame: Frame; // turned to the poster
  side: number; // in, border at the sides
  top: number; // in, border at the top and bottom
  preCut: boolean;
  print: Size; // the print the mat is cut for: the poster, or a pre-cut mat's own print; turned like frame
}
interface PosterFrames {
  bare: Identified; // identifyFrame on the poster as an inside size
  aFrame?: ActualSize; // A2 or A1, turned, when bare is custom and within ⅜ in
  matted: readonly MattedFrame[]; // smallest area first
  customFrame?: Size; // only when matted is empty: the frame for a MAT_WIDTH mat
}
function posterFrames(poster: Size): PosterFrames | undefined;

interface Art {
  width: number; // px
  height: number; // px
}
interface MockupSize extends Size {
  id: string; // "24x36", "36x24", "A2"
  mat: Size | null; // the pre-cut mat's print size, turned, a copy; null when none (A-series included)
}
interface MockupOption {
  size: MockupSize;
  opening: Size | null; // in, with or without the mat as asked; null: no room for a 2 in mat (4x6)
  cut: number | null; // 0..1; null with no opening
}
/** px, y down from the artwork's top. */
interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Placement = "sofa" | "plain"; // the barrel exports it as MockupPlacement
type View = "wall" | "close"; // the barrel exports it as MockupView
const SQUARE_TOLERANCE = 1 - Math.sqrt(20 / 24); // ≈ 0.087: square cuts less than 20x24 beyond it
const TIE = 0.01; // cuts within one percentage point are tied; the barrel exports it as MOCKUP_TIE
const EXPORT_LONG_SIDE = 2400; // px
const KEY_STEP = { arrow: 0.25, shift: 1 } as const; // in
function mockupSizes(art: Art): readonly MockupSize[] | undefined;
function mockupOpening(size: MockupSize, mat: boolean): Size | undefined; // undefined: no room for a mat
function mockupOptions(art: Art, mat: boolean): readonly MockupOption[] | undefined; // offered order
function mockupDefault(art: Art, mat: boolean): MockupOption | undefined;
function visiblePart(art: Art, opening: Size, focus?: number): PixelRect | undefined;
function focusStep(art: Art, opening: Size, step: number): number | undefined; // 0 when not cut
function hangMockup(size: Size, placement: Placement): Rect; // outside, on the 144 × 96 in wall
function mockupView(outside: Rect, view: View): Rect;
function exportSize(view: Rect): Size | undefined; // px; undefined for a side that is not a positive number

// poster-sizes.ts (P1)
interface ChartPoster extends Size {
  id: string; // "24x36", "A2", "8.5x11"
  group: PosterGroup;
  use: string; // "The standard large poster"
}
const POSTER_CHART: readonly ChartPoster[]; // upright: 8.5x11 … 36x48 (with 24x30, 30x40), then A4 … A0
const POSTER_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
function pixelSize(size: Size, dpi: number): Size | undefined; // whole px, half up
type Hung<T extends Size> = T & { rect: Rect }; // inches, x from the centre line, y above the floor
function posterScene<T extends Size>(
  posters: readonly T[],
  reference: ReferenceId,
): Hung<T>[] | undefined; // 1–3, largest first
type Compared<T extends Size> = T & { times: number; wider: number; taller: number };
function comparePosters<T extends Size>(posters: readonly T[]): Compared<T>[] | undefined; // 2–3, smallest first

// poster-board.ts (P2); inches, rectangles from the board's top-left, y down
type BoardKind = "poster" | "foam" | "tri-fold";
interface Board extends Size {
  id: string; // "22x28"; a tri-fold open, width first: "48x36"
  kind: BoardKind;
  use: string; // "The standard tri-fold for science fairs"
}
const POSTER_BOARDS: readonly Board[]; // 22x28, 14x22, 16x20, 20x30, 24x36, 30x40, 48x36, 40x28
const BOARD_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
interface Panel {
  x: number; // from the board's left edge; fold lines are panels[1].x and panels[2].x
  w: number;
  h: number;
}
function boardPanels(board: Size & { kind?: BoardKind }): Panel[]; // 3 for a tri-fold, else 1
function foldedSize(board: Board): Size | undefined; // tri-fold only
interface Sheet {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface LayoutOptions {
  sheet?: Size; // either way round
  margin?: number;
  gap?: number;
  title?: number; // 0 allowed
}
const LAYOUT_DEFAULTS: { sheet: { w: 8.5; h: 11 }; margin: 0.5; gap: 0.5; title: 4 };
function boardLayout(
  board: Size & { kind?: BoardKind },
  options?: LayoutOptions,
): { panels: { panel: Panel; sheets: Sheet[] }[]; count: number } | undefined;
function printScale(
  board: Size,
): { n: number; page: "portrait" | "landscape"; drawn: Size } | undefined; // drawn in page inches

// gallery-ideas.ts (G2)
type RoomId = "living" | "bedroom" | "tv" | "stairs";
interface RoomSize {
  id: string; // loveseat sofa large, full queen king, tv55 tv65 tv75, s12 s14 s16
  name: string;
  value: number; // inches wide (sofa, bed), inches diagonal (TV), steps (staircase)
}
interface IdeaTemplate {
  id: string; // row3 grid6 big grid9, sides above, climb4 climb5 pairs
  name: string;
  steps: readonly Stack[]; // smallest first
}
interface Room {
  id: RoomId;
  name: string;
  sizes: readonly RoomSize[];
  defaultSize: string;
  templates: readonly IdeaTemplate[];
}
const ROOMS: readonly Room[];
const FIT: { target: 2 / 3; min: 1 / 2; max: 3 / 4 };
const CEILING_CLEAR: 6;
const HEADBOARD: 48;
const TV_CENTRE: 42;
const STAIR: { rise: 7; run: 11 };
const IDEAS_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
function tvSize(diagonal: number): Size; // 16:9 screen
function nosing(x: number): number; // stair nosing line's height x in from the foot
interface Idea {
  template: string;
  name: string;
  step: number;
  frames: { id: string; rect: Rect }[];
  box: Rect;
  share: number | null; // box.w over the piece's width (the run on stairs); null beside a TV
}
type Miss = "under-half" | "over-three-quarters" | "ceiling";
interface StepMiss {
  step: number;
  reason: Miss;
  width: number;
  share: number;
  top: number | null; // null on stairs
}
interface NotOffered {
  template: string;
  name: string;
  steps: StepMiss[]; // every step, smallest first
}
interface RoomIdeas {
  piece: Rect | null; // sofa, bed (to the headboard's top) or TV; null on stairs
  stairs: { steps: number; rise: number; run: number } | null; // totals
  ideas: Idea[]; // offered, in the room's order
  notOffered: NotOffered[]; // the rest, in the room's order
}
function roomIdeas(room: string, size: string): RoomIdeas | null;

// hanging.ts (G3); exported from index.ts with Hung as HungFrame (poster-sizes already exports a Hung)
type HangSpot = { kind: "wall" } | { kind: "above"; furniture: number }; // furniture: its top, inches
interface HangQuestion {
  height: number; // the frame's outside height
  width: number | null; // outside width; only two D-rings need it
  hanger: Hanger;
  spot: HangSpot;
  ceiling: number; // inches
}
interface HungNail {
  ring: "left" | "right" | null;
  height: number; // above the floor
  across: number; // from the frame's centre, negative to the left
}
interface Hung {
  frame: Rect; // outside; x centred on 0, y = bottom above the floor
  centre: number;
  nails: HungNail[]; // [] when the hanger gives none
  noNail: NoNail | "no-width" | null;
  clear: number; // ceiling − top, at least 0
  tight: boolean; // clear < CEILING_CLEAR
}
type NoHang = "height" | "furniture" | "floor" | "ceiling";
const ABOVE_FURNITURE: { min: 8; max: 10 }; // min is ABOVE_SOFA
const CENTRE_RANGE: { min: 57; max: 60 }; // min is CENTRE_LINE
const CEILINGS: readonly [96, 108, 120]; // first is WALL_HEIGHT
const HANGING_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
function hangPlace(q: HangQuestion): Rect | undefined; // undefined only for "height" or "furniture"
function whyNoHang(q: HangQuestion): NoHang | undefined;
function hangFrame(q: HangQuestion): Hung | undefined; // undefined exactly when whyNoHang gives a reason

// photo-prints.ts (PH1); inches, photos in pixels
type PhotoGroup = "small" | "enlargement" | "square";
interface PhotoPrint extends Size {
  id: string; // "wallet", "4x6", "8.5x11"
  group: PhotoGroup;
  use: string; // "The everyday snapshot print"
  shape: string; // "2:3", "17:22", "1:1"
}
const PHOTO_PRINTS: readonly PhotoPrint[]; // upright: wallet, 3.5x5, 4x6, 5x7; 8x10 … 20x30 (with 8.5x11, 16x24); 4x4, 5x5, 8x8, 12x12
const PHOTO_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
interface Crop<T extends Size> {
  print: T; // turned to the photo, other fields kept
  cut: number; // 0..1
  kept: PixelRect;
}
function photoCrop<T extends Size>(photo: Art, print: T, focus?: number): Crop<T> | undefined;
// mockup.ts also exports cutOf(art, opening) for photo-prints.ts; index.ts does not

// art-prints.ts (PH2); inches, an artwork is two positive numbers in one unit
type ArtGroup = "2:3" | "3:4" | "4:5" | "11:14" | "5:7" | "iso" | "square" | "paper";
interface ArtPrint extends Size {
  id: string; // upright name: "8x12", "A4", "8.5x11"
  group: ArtGroup;
}
const ART_GROUPS: readonly { id: ArtGroup; label: string; use: string }[]; // "2:3" … "US paper"
const ART_PRINTS: readonly ArtPrint[]; // 32 sizes, upright, grouped by shape
const ART_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
const ART_FIT = 0.005; // cut that still counts as no crop
const ART_CLOSE = 0.03;
const ART_LONGEST = 10; // long side ÷ short side beyond which an artwork gets no answer
interface ArtFit {
  print: ArtPrint; // turned to the artwork, id kept upright
  cut: number; // 0..1
}
interface ArtFits {
  fit: ArtFit[]; // smallest first
  close: ArtFit[]; // smallest first
  closest: ArtFit[]; // only when fit and close are empty; least cut first
}
function artFits(art: Art): ArtFits | undefined;
function ratioName(art: Art): string | undefined; // "2:3", "17:22", "1:1.41"
interface ArtFrames {
  own: (Size & { id: string }) | null; // catalog id turned ("18x12"); "A4" … "A1" as named
  matted: readonly MattedFrame[]; // posterFrames(print).matted
  customFrame?: Size; // posterFrames(print).customFrame
}
function artFrames(print: ArtPrint): ArtFrames | undefined;

// pixels.ts (Q1); pixels are whole, lengths in the Unit asked for
interface DpiPreset {
  dpi: number;
  use: string; // "Photo and art prints seen up close"
  desktopOnly: boolean; // true for 96 only: the page hides its chip below 48 rem
}
const DPI_PRESETS: readonly DpiPreset[]; // 72, 96, 150, 300
const DEFAULT_DPI = 300;
const DPI_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
const PIXEL_CHART: readonly number[]; // 600 … 6000, twelve lengths
type PixelRead =
  | { px: number; grouped: boolean } // grouped: read "1,920" as 1920
  | { error: "empty" | "under1" | "notNumber" }
  | { error: "notWhole"; below: number; above: number }; // "1200.5": 1200, 1201
function printSize(pixels: Size, dpi: number, unit: Unit): Size | undefined; // unrounded
function pixelsOf(size: Size, dpi: number, unit: Unit): Size | undefined; // whole px, half up
function writeLength(n: number, unit: Unit): string; // "6.4 in", "under 0.01 in"
function writeConverted(size: Size, unit: Unit): string; // "6.67 × 4 in"
function readPixels(text: string): PixelRead;

// dpi.ts (Q2); pixels are whole, prints in inches unless a unit is given
type Verdict = "close" | "far" | "soft";
const VERDICTS: readonly { id: Verdict; min: number; word: string }[]; // 300, 150, 0
const VERDICT_CHECK: {
  date: string;
  sources: readonly { name: string; url: string; backs: readonly (300 | 150)[] }[];
};
interface CheckerSize extends Size {
  id: string;
} // upright
const DPI_SIZES: readonly CheckerSize[]; // wallet … A1, 18 sizes
interface PrintDpi<T extends Size> {
  print: T; // turned to the file, inches
  dpi: number; // unrounded, 12 significant digits
  cut: number; // photoCrop's share, 0..1
  verdict: Verdict;
}
function printDpi<T extends Size>(pixels: Size, print: T, unit?: Unit): PrintDpi<T> | undefined;
function writeDpi(dpi: number): string; // "274 DPI", rounded down
interface Largest {
  close?: PrintDpi<CheckerSize>;
  far?: PrintDpi<CheckerSize>;
  at300: Size; // whole file, uncropped, in the unit asked
  at150: Size;
}
function largestSharp(pixels: Size, unit: Unit): Largest | undefined;
function storedDpi(bytes: Uint8Array): { x: number; y: number } | undefined;
function headerCut(bytes: Uint8Array): boolean; // a JPEG or PNG header runs past these bytes

// set-dpi.ts (Q3)
const MAX_STORED_DPI = 9999;
type DpiFormat = "jpeg" | "png";
function dpiFormat(bytes: Uint8Array): DpiFormat | undefined; // by the first bytes
function setStoredDpi(bytes: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> | undefined; // the whole file, copied

// canvas.ts (C1)
type CanvasGroup = "small" | "medium" | "large" | "square" | "panoramic";
type CanvasSold = "both" | "prints"; // prints and painting, or prints only
interface CanvasSize extends Size {
  id: string;
  group: CanvasGroup;
  sold: CanvasSold;
  common: boolean;
}
const CANVAS_GROUPS: readonly { id: CanvasGroup; label: string; use: string }[];
const CANVAS_SIZES: readonly CanvasSize[]; // 26 sizes, upright
const CANVAS_CHECK: {
  date: string;
  sources: readonly { name: string; url: string; sells: "prints" | "blank" }[];
};
type FrenchSeries = "F" | "P" | "M";
interface FrenchFormat extends Size {
  id: string; // "10F"
  number: number;
  series: FrenchSeries;
}
const FRENCH_SERIES: readonly {
  id: FrenchSeries;
  label: string;
  french: string;
  use: string;
  orientation: "portrait" | "landscape";
}[];
const FRENCH_FORMATS: readonly FrenchFormat[]; // 60 formats, upright, inches
const CANVAS_DEPTHS: readonly { depth: number; wrap: number; use: string }[]; // 0.75 and 1.5
function wrapFile(front: Size, depth: number): { side: number; file: Size } | undefined;
function canvasOnWall(
  size: Size,
  reference: ReferenceId,
): { rect: Rect; clears: boolean } | undefined;
function shownCanvas(
  size: Size,
  wanted: "portrait" | "landscape",
  reference: ReferenceId,
): { orientation: "portrait" | "landscape"; tooTall: boolean; rect: Rect } | undefined;
```

`apps/web` depends on it with `workspace:*` and lists it in `transpilePackages`. There is no build step.

## Behavior

The catalog is one literal of upright entries; ids, centimetres, landscape entries, the six common sizes and every table cell are derived from it. The landscape list swaps width, height and mat of each rectangular entry and keeps catalog order, so each list keeps catalog order.

`wallScene` works in inches: above the sofa a frame's outside bottom edge sits 8 in above the back and its centre on the sofa's centre line; beside a person or a door its centre is 57 in from the floor, 10 or 14 in right of the scene's centre line. A second frame (the next size up) hangs by the same rule. The next size up is the first later entry of the frame's own list that is at least as wide and as tall, so 11x17 skips the shorter 12x16. Reference boxes enclose the silhouettes the page draws.

`CHECK` records the date and the sources of the last data check (Target, Walmart and Amazon on 2026-11-11; evidence in `openspec/changes/archive/2026-11-12-t2-frame-size-chart/verification.md`). It changes in the same commit as the data.

The wall tool (`wall.ts`) works in inches with `y` up from the bottom; pixels appear only where a photo meets the wall (the scale, `rectToPhoto`, `photoPointToWall`). A visitor's unit is converted to inches before `scaleFromMark`. `DEMO_ROOM` is a 144 × 96 in wall with all four edges known, the F1 sofa centred and the `wallScene` 16x20 above it, shifted by half the wall's width. A photo's wall starts with no known edge: a floor line gives `bottom`, a marked wall width gives `left` and `right`, and `top` stays unknown. Distances and `setDistance` take the other frames and the furniture together as obstacles; an obstacle counts on a side when it lies wholly beyond that edge and overlaps the frame on the other axis by more than an edge. `snapFrame` compares edges and centres per axis (furniture only by its centre across) and takes the nearest pair within `SNAP`; Given the wall, `snapFrame` skips any pair that would put the frame past the bounds; an exact tie goes to the first pair checked (start edge, then centre, then far edge; targets in list order). `placeBeside` tries `PLACE_GAP` right, then left, then the centre. Its side spots and its horizontal centre use the usable area, the bounds clipped by every marked edge (internal `usableArea`); the vertical centre and the final clamp use the bounds. The reference lengths are checked in `openspec/changes/archive/2026-11-15-t7-wall-engine/verification.md`.

The gallery wall (`gallery.ts`) uses the same coordinates. A template is a tree of rows and columns of catalog ids. `layoutTemplate` measures the tree (a row's width is its children's widths plus the gaps, its height the tallest child; a column swaps the axes), then places it: a row centres its children on its middle, a column centres them across. Frames come out depth first. The group is centred on the furniture with its bottom `ABOVE_SOFA` above it, else centred across the usable area with its centre at `CENTRE_LINE` above a known floor or in the bounds' middle. `nailMarks` puts one nail at the centre or two D-ring nails `inset` in from each side, `drop` below the top edge; the engine holds no default for either. `measureGroup` sorts nails highest first: the highest unlisted nail starts a row, every nail 4 in or less below it joins, and each row reads left to right. `groupDistances` and `setGroupDistance` run `frameDistances` and `setDistance` on the group's box with only the furniture as an obstacle; `centreGroup` moves the group across to the usable area's middle.

The measure engine (`measure.ts`) works in inches; the page converts centimetres first. A front opening grows by two lips, an outside shrinks by two faces and grows by two lips, and a mat opening grows by two `MAT_OVERLAP`s to the print. The frame size is made upright and matched against `CATALOG` and `METRIC_FRAMES` by the larger side difference, within `MEASURE_TOLERANCE`; each list matches at most once (pinned gaps: 1 in and over ¾ in). The metric size wins only when strictly closer and carries the US match as `close`. With no match, `below` and `above` come from the upright catalog in the same shape class (square when the sides are within the tolerance), largest area below and smallest above, an area tie to the earlier entry. A rectangle whose long side is under 1.2 × its short side (squarer than every catalog rectangle; 20x24 is 1.2) also gets `squareBelow` and `squareAbove` from the squares, by the same rule; the keys are absent otherwise. `identifyFrame` and `whyNoAnswer` share one private check, so each refusal rule lives once. `readLength` matches whole forms only: a decimal with a point or comma, a glyph after an optional whole number, or a fraction after an optional whole number and a space or hyphen. A mat print is matched against the catalog's mat pairings, US only, and lists every frame sold with it in catalog order. Every answer is turned to the measured orientation; a metric answer keeps its upright `id` and `label`. The allowances are checked in `openspec/changes/archive/2026-11-22-t4-measure-engine/verification.md`.

The mat calculator (`mat.ts`) works in inches, per side and in the input's orientation, with no upright turn. From a print the opening is the print less two overlaps and the frame is the opening plus two mat widths; from a frame the opening is the frame less two mat widths and the print is the opening plus two overlaps. The mat width is the board cut on each side; the ¼ in the lip hides is not subtracted. Both sizes are matched with `identifyFrame` on an inside size, so F4 and F5 never disagree, except the largest print from a frame, which `matchLargestPrint` matches one-sided (at most ⅟₁₆ in bigger, at most ⅜ in smaller) so no named print is too big for the frame; and `preCutFrames` is the same filter `identifyFrame`'s mat branch calls. `matSizes` and `whyNoMat` share one private check. `matBorders` is plain arithmetic: (frame − print + 2 × overlap) ÷ 2 on each axis. `matSizes` adds `DIPLOMA.frame` (turned to the print) to `preCut` for a print within the tolerance of the diploma, in catalog order; `preCutFrames`, and so F4, are unchanged. The diploma data was checked against retail listings in the archived t5-frame-mat-calculator change (`verification.md`).

The poster engine (`poster.ts`, F6) works in inches. `bare` is `identifyFrame` on the poster as an inside size, so F4 and F6 agree. When it is custom, `aFrame` is the nearest of A2 and A1 within `MEASURE_TOLERANCE`, from a list only F6 reads. `matted` walks the upright catalog: a frame is taken when it is in `mat.ts`'s pre-cut set (`preCutFrames` plus the diploma, so F5 and F6 agree) or when both `matBorders` are within `POSTER_BORDER`. A square frame is skipped for a non-square poster (sides more than ⅜ in apart) unless it is pre-cut for it. A pre-cut frame's borders are those of its mat as sold (its catalog pairing, else `DIPLOMA.print`); every other frame's come from the poster. The list is sorted by area, stably, then turned for a landscape poster with its borders swapped. `customFrame` is `matSizes` from the poster at `MAT_WIDTH`. The poster sizes, the A2 and A1 frames and the BL-17 recheck are in `openspec/changes/archive/2026-11-23-t6-poster-frame-engine/verification.md`.

The mockup engine (`mockup.ts`, F7) takes an artwork in pixels and gives lengths in inches. Art whose shorter side is at least √(20/24) ≈ 91.3% of its longer counts as square and gets `framesFor("square")`, since from there a square frame cuts less than 20x24, the squarest catalog rectangle; otherwise it gets `framesFor` of its orientation followed by the A-series `POSTERS`, turned, with no mat. The opening is the frame without a mat; with one it is the pre-cut mat less two `MAT_OVERLAP`s, else the frame less two `MAT_WIDTH`s. The cut is 1 − min(ra / ro, ro / ra) of the art and opening ratios, the share of the art outside `visiblePart`. `mockupDefault` takes the least cut, treats every cut within `TIE` of it as tied, and picks the largest frame area among them (first on an exact area tie). `visiblePart` is the largest rect of the opening's ratio inside the art, in fractional pixels; on the cut axis it sits at the clamped focus × slack, and a slack under half a pixel counts as no cut. `focusStep` is the step over the slack in inches; the page adds it to the focus and clamps the stored focus to 0..1. The cut axis is the one where the visible part is shorter than the art. `hangMockup` shifts `wallScene`'s sofa placement by half of `DEMO_ROOM`'s wall width, or centres the outside on `CENTRE_LINE`. The close-up widens the outside by a quarter of its longer side; every offered size fits the wall by either rule, so nothing is clamped. `exportSize` scales the view's longer side to `EXPORT_LONG_SIDE` and rounds.

The poster size chart (`poster-sizes.ts`, P1) works in inches. `POSTER_CHART` takes 8.5x11 to 27x40 from `findFrame`, A4 and A3 from `ACTUAL_SIZES`, A2 and A1 from `A_FRAMES`, and holds 24x30, 30x40, 36x48 and A0 (`fromMm`) itself; a missing record throws at import. Its use lines are its own (none is F6's or the catalog's). `pixelSize` rounds each side times the DPI half up at 12 significant digits, as `writeLength` does, so a binary half such as 1.13 in at 150 DPI (169.4999… in floating point) gives 170. `posterScene` hangs each poster by `wallScene`'s rule with no moulding: `x` centred on the reference's `frameX`, `y` at `SOFA.back + ABOVE_SOFA` above the sofa or centred on `CENTRE_LINE` otherwise; sorted by area, largest first. `comparePosters` sorts by area, smallest first; `times` is the area over the smallest's, to one decimal; `wider` and `taller` are unrounded differences, so the page writes them with `inEighths` or `toCm`. The sizes' sources, and the BL-17 and BL-119 rechecks, are in `openspec/changes/archive/2026-11-30-t9-poster-sizes-engine/verification.md`.

The poster board chart (`poster-board.ts`, P2) works in inches with y down from the board's top edge, the way a page draws a board (unlike `scene.ts`, whose y runs up from the floor). `POSTER_BOARDS` takes 16x20, 20x30 and 24x36 from `findFrame` and 30x40 from `POSTER_CHART`, and holds 22x28, 14x22 and the two tri-folds itself; a missing record throws at import. `kind` decides the panels, not the id: a tri-fold splits at `w/4` and `3w/4` and folds to `w/2 × h`; a flat board is one panel. `boardLayout` gives each panel an area inset by the margin on every side, its top at `title + margin` on the centre panel (`panels[floor(n/2)]`, a flat board's only panel) and at `margin` elsewhere. It counts columns and rows as `floor((room + gap) / (sheet + gap))` for the sheet portrait and landscape, rounded to 9 decimals before the floor, and keeps landscape only when it holds strictly more. The block is centred across the area and starts at its top, and the sheets are listed row by row. An option passed as `undefined` takes its default. `printScale` uses a Letter page with a ½ in margin (7.5 × 10 in printable). For each way of the page it takes `ceil` of the larger side ratio, rounded to 9 decimals, and at least 1. It keeps the smaller n, portrait on a tie. Pixel sizes come from `pixelSize`. The boards' retail sources, the tri-fold panel spread (centre panels 22½ to 24 in on 48x36, 19 to 20 in on 40x28) and the "24 x 36 tri-fold" naming (the 48x36 folded) are in `openspec/changes/archive/2026-12-02-t10-poster-board-engine/verification.md`.

The gallery wall ideas (`gallery-ideas.ts`, G2) use `scene.ts`'s coordinates: inches, `x` across with sofa, bed and TV centred at 0, `y` up from the floor. The three-seat sofa is `SOFA.width` and the queen bed `defaultLength("bed", "in")`. A template's steps are whole `Stack`s built from catalog ids. Over a piece, every step is laid out with `layoutTemplate` on that piece; `fitStep` keeps the steps from `FIT.min` to `FIT.max` of the width, both ends inclusive with `EPSILON`, whose top (read from the layout) is at most `WALL_HEIGHT − CEILING_CLEAR`. It picks the one closest to `FIT.target` of the width, the earlier (narrower) on a tie; with none left it reports every step's first reason in the order under half, over three-quarters, ceiling. Beside a TV the column whose height is closest to the TV's wins, the shorter on a tie, and each column is laid out alone and moved `GALLERY_GAP` out from the TV, centred at `TV_CENTRE`. On stairs the fit uses the run with no ceiling limit; each top-level item is laid out alone, the items are spaced `GALLERY_GAP` apart and centred on `run / 2`, and each item's box centre is moved to `nosing(x) + CENTRE_LINE`. The sizes' sources (sofas, mattresses, the 48 in headboard, TV spec sheets, IRC R311.7.5 and the 42 in TV centre) are in `openspec/changes/archive/2026-12-04-t12-gallery-ideas-engine/verification.md`.

The hanging height engine (`hanging.ts`, G3) uses `scene.ts`'s coordinates: inches, `y` up from the floor, the frame centred across on 0. On an open wall the bottom is `CENTRE_LINE − height / 2`; above furniture it is `furniture + ABOVE_SOFA`, whatever the 57 in line would give. The ceiling never moves the 57 in line. `hangPlace` writes the placement once; `whyNoHang` and `hangFrame` build on it. The nails are `nailMarks` on that frame, mapped to height above the floor and distance across, so G3's nails are G1's. For two D-rings, a width that is missing or not positive gives `"no-width"` after the drop checks and before the inset ones (`hangerProblem` compares the inset with half the width and cannot tell a missing width from a narrow one); otherwise `noNail` is `hangerProblem`'s reason. A missing drop is not a refusal: the frame keeps its place with no nails. `whyNoHang` checks in order height, furniture, floor (bottom below 0 by more than `EPSILON`), ceiling (not finite, or top above it by more than `EPSILON`). `clear` is the ceiling less the top, held at 0 or more; `tight` is `clear < CEILING_CLEAR − EPSILON`, so a top exactly 6 in below is not tight. The rules' sources (the 57 in centre and its 60 in top, the 8 to 10 in gap, the 34 in sofa back, the 8, 9 and 10 ft ceilings) are in `openspec/changes/archive/2026-12-06-t13-hanging-height-engine/verification.md`.

The photo print chart (`photo-prints.ts`, PH1) works in inches, photos in pixels. `PHOTO_PRINTS` takes 4x6, 5x7, 8x10, 8.5x11, 11x14, 12x18, 16x20, 20x30, 8x8 and 12x12 from `findFrame` and holds wallet (2.5 × 3.5), 3.5x5, 16x24, 4x4 and 5x5 itself; a missing record throws at import. Its use lines are its own (none is the catalog's, F6's or P1's). `shape` doubles both sides (every size is a whole or half inch), divides by their greatest common divisor and writes `short:long`. `photoCrop` turns the print landscape when the photo is wider than tall, else upright (a square photo keeps it upright), then gives `cutOf` and `visiblePart` from `mockup.ts` on the turned print, so F7 and PH1 share one cut rule and the kept part matches the cut to within half a pixel. Pixel sizes come from `pixelSize`. The sizes' lab sources, wallet's stated size, the canvas copy's three facts and the BL-17 and BL-119 rechecks are in `openspec/changes/archive/2026-12-14-t15-photo-print-engine/verification.md`.

The art print list (`art-prints.ts`, PH2) works in inches. `ART_PRINTS` takes its sizes from the records that already hold them (`findFrame`, `PHOTO_PRINTS` for 16x24, `POSTER_CHART` for 24x30 and 30x40, `POSTER_BOARDS` for 22x28, `ACTUAL_SIZES` and `A_FRAMES` for A4 to A1) and holds 8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 (`fromMm`) itself; a missing record throws at import. Use lines live on the group (`ART_GROUPS`), not on each size. `artFits` turns every size to the artwork (landscape when it is wider than tall), takes each cut by F7's `cutOf`, and sorts fit and close sizes by area (stable, so ties keep the list's order); the least-cut sizes are those within F7's `TIE` of the least cut, least cut first, equal cuts (within 1e-9) smallest first. `ratioName` scales sides with at most two decimals to whole numbers and reduces them; past 30 in either term, or with a third decimal, it writes the short side as 1 and the long side to two decimals. `artFrames` finds the own frame by name: the catalog entry `${w}x${h}` in the print's orientation, else A4 or A3 (`METRIC_FRAMES`) or A2 or A1 (`A_FRAMES`) by `id`, turned; `matted` and `customFrame` are `posterFrames`' unchanged (its `bare` is a measuring match within ⅜ in and is not used).

The pixels converter (`pixels.ts`, Q1) keeps exact values and rounds only when it writes. `printSize` divides each pixel side by the DPI, times `CM_PER_INCH` for cm. `pixelsOf` divides a cm size by `CM_PER_INCH`, then calls `pixelSize`, so P1, P2, PH1, PH2 and Q1 share one rounding rule; a whole pixel count comes back unchanged through either unit at any DPI checked (72, 96, 150, 300, 299.7), while a written length need not (3.33 in at 300 DPI is 999 px). `writeLength` and `writeConverted` round half up to the hundredth at 12 significant digits (so 1.905 cm writes `1.91`), drop trailing zeros and write `under 0.01` below 0.005. `readPixels` trims, takes digits grouped in threes by commas as `grouped`, and refuses anything else that is not plain digits with an optional decimal part. The preset uses' sources, and the converters checked for their default DPI, are in `openspec/changes/archive/2026-12-18-t17-pixels-inches-engine/verification.md`.

The DPI checker (`dpi.ts`, Q2) reuses PH1's crop: `printDpi` refuses pixels that are not whole and at least 1, divides a cm print by `CM_PER_INCH`, calls `photoCrop` and takes the kept width over the turned print's width, cleaned to 12 significant digits, so Q2 and PH1 cut the same share of one file. The verdict reads that number against `VERDICTS`' `min` (inclusive) and `writeDpi` floors it, so a written 299 is never `close` and a written 300 never `far`. `DPI_SIZES` takes each id from `PHOTO_PRINTS`, then `POSTER_CHART`; a missing id throws at import. `largestSharp` keeps the sizes at or above each edge and picks the largest by area, the earlier on a tie; `at300` and `at150` are `printSize`. `storedDpi` walks a JPEG's segments to SOS and a PNG's chunks, settled at the first pHYs, IDAT or IEND; it reads JFIF APP0 (unit 1 inch, 2 cm), EXIF APP1 IFD0 XResolution, YResolution and ResolutionUnit (2 inch, the default, or 3 cm) in either byte order, and pHYs (unit 1 metre); EXIF wins over JFIF; each side rounds to the nearest DPI. Every segment is read through a `DataView` bounded to it, and a read past it gives that segment no density. The walks, `jpegSegments` and `pngChunks`, are shared with `set-dpi.ts` and not exported from the package. The verdict edges' lab sources and the JFIF-or-EXIF check are in `openspec/changes/archive/2026-12-21-t18-dpi-checker-engine/verification.md`.

Changing a DPI (`set-dpi.ts`, Q3) copies the file and rewrites only its densities; nothing is decoded or compressed again. EXIF is always written, because Windows, macOS, ExifTool and Adobe's XMP Toolkit put it above a leftover XMP value; a JFIF header is changed but never added, because decoders take one to mean YCbCr and an RGB-stored JPEG would turn wrong colours. In EXIF the resolution is written in place when IFD0 holds both sides as single ratios whose values sit clear of the header, of IFD0 and of each other; otherwise a new IFD0 goes at the block's end and the header points at it, so no other offset (a maker note's, the thumbnail's) moves. A JPEG with no EXIF gets a 66-byte block after its leading APP0 segments. Its Photoshop segments are joined, since a resource may run on into the next one, and walked by signature (`8BIM`, `MeSa`, `AgHg`, `PHUT`, `DCSR`) to resource 1005. A PNG gets one pHYs right after IHDR (`round(dpi / 0.0254)` per metre) and one eXIf: the old one in its place, even after the image data, or a new one after pHYs. An eXIf that starts with a JPEG's `Exif\0\0` label keeps it. Which program reads which field, and the real files checked, are in `openspec/changes/archive/2026-12-29-t19-change-dpi-engine/verification.md`.

The canvas list (`canvas.ts`, C1) works in inches. `CANVAS_SIZES` takes its sizes from the records that already hold them (`findFrame`, `PHOTO_PRINTS` for 16x24, `ART_PRINTS` for 9x12, `POSTER_CHART` for 24x30, 30x40 and 36x48) and holds 40x60, 24x24, 30x30, 36x36, 10x20, 12x24 and 12x36 itself; a missing record throws at import, and only the width and height are taken. Use lines live on the group (`CANVAS_GROUPS`). `FRENCH_FORMATS` is built with `fromMm` from one row per number (the long side, then the short side in Figure, Landscape and Marine), all F, then P, then M. The wrap is a value on each depth, not a formula: 1 in for ¾ in, 2 in for 1½ in, the figure printers state most often at each; `wrapFile` adds it on all four sides. `canvasOnWall` is `posterScene` with one canvas; `clears` is a top edge at or below `WALL_HEIGHT`. `shownCanvas` sorts the sides, sets `tooTall` when the upright canvas does not clear, and shows it on its side then, else as wanted; the page keeps only what the visitor wanted, so the canvas stands up again where it fits. The seller evidence for each size, the French table's sources, the printers' wraps, and how the list differs from the approved C1 canvas (9x12 and 40x60 are sold for both, no size is for painting only, ¾ in takes 1 in) are in `openspec/changes/archive/2026-12-31-t20-canvas-sizes-engine/` (`verification.md`, `proposal.md`).

## Edge Cases

- `writeActual` writes centimetres always to one decimal (`21.0`), unlike `writeSize`, which drops a trailing zero; F1 and F2 keep `writeSize`.
- `scaleFromDiagonal` returns `null` for a side or diagonal that is 0, negative or not finite; `guessScale` then falls back to 96 px per inch.
- An id outside the catalog (`9x9`, `banana`): `findFrame` returns `undefined`.
- The last entry of a list (27x40, 40x27, 20x20): no next size up.
- 4x6, 8.5x11, 20x30 and 27x40 have no common mat pairing: `mat` is `null` ("No mat" on the page).
- A whole centimetre value prints without a trailing zero (`61`, not `61.0`).
- A mark of one point, a NaN coordinate, or a length that is 0, negative or not finite: `scaleFromMark` returns `null`.
- Fixed lengths in centimetres are rounded to 2 decimals (A4 29.7, card 8.56).
- A known edge closer than an in-line obstacle wins: the distance runs to the edge, and `setDistance` stops there.
- A frame past a known edge has a negative distance on that side; it has no room to move further that way.
- An obstacle that overlaps the frame is not counted on any side.
- `setDistance` with a value that is not a finite number, or on a side with no distance, returns the frame unchanged.
- `markedFurniture` returns `null` for anything but a sofa or bed, and for a mark at or below the floor.
- `placeBeside`'s centred fallback is clamped inside the bounds (a close-up photo can sit below the 57 in line). A frame wider than the marked wall stays centred on it, clamped to the bounds.
- `snapFrame` without a wall can move a frame up to 1 in past the bounds; G1, F2 and the extension all pass the wall.
- With only one side edge known, the usable area runs from it to the far bound (BL-46).
- `layoutTemplate` returns `null` for a negative or non-finite gap, an unknown id or an empty row or column. A group bigger than the wall is not shrunk or moved: its margins go negative.
- A hanger with a missing or non-finite drop or inset, a drop below 0 or not less than the frame's height, or an inset not above 0 or not below half its width gives no nail, and `measureGroup` lists the frame in `missing`.
- No items: `measureGroup` returns `null`, `groupDistances` gives all `null`, and the moves return the rects unchanged.
- `identifyFrame` returns `undefined` for a side, lip, face or overlap that is 0, negative or not finite, a face no wider than its lip, or an outside whose frame size comes out not positive.
- A near-square custom size (sides more than ⅜ in apart, long side under 1.2 × short) names the rectangles and the squares: 9 × 9.5 gets 5x7 and 11x14, plus 8x8 and 10x10. Exactly 1.2 (10 × 12) names no square.
- `readLength` gives `undefined` for empty text, a minus sign, a unit (`8 in`), a division by 0 and anything else; it reads `0` as 0, so a page can say "above 0".
- `inEighths` rounds to the nearest eighth: 8.04 reads "8", 8.07 reads "8⅛".
- `matSizes` returns `undefined` (`whyNoMat` "number") for a side, width or overlap that is 0, negative or not finite, and for a width so large a size overflows to Infinity; "narrow" for a width no wider than the overlap (it would give a frame no bigger than the print); "room" when the opening has a side of 0 or less (a 4x6 frame with a 2 in mat).
- A mat width at or below the overlap still answers, with a frame smaller than the print or a print bigger than the frame (BL-111).
- `matBorders` checks nothing: a print too big for the frame gives a negative border, a `NaN` side gives `NaN`. Pass it sizes from `matSizes` or the catalog.
- `posterFrames` returns `undefined` for a side that is 0, negative or not finite; a size so large that `matSizes` overflows gets no `customFrame`.
- A 27x40 poster has no standard frame with a mat: `matted` is empty and `customFrame` is 30½ × 43½ in.
- A typed poster near A4 (8.3 × 11.7) is listed with the 11x17 as pre-cut: A4 is within ⅜ in of that frame's 8x12 mat. A4 is not a poster preset.
- From a frame, `preCut` is often empty: the largest print rarely lands within ⅜ in of a mat pairing (11x14 with a 2 in mat gives 7½ × 10½).
- `mockupSizes`, `mockupOptions`, `mockupDefault`, `visiblePart` and `focusStep` return `undefined` for an artwork side that is 0, negative or not finite (`visiblePart` and `focusStep` also for such an opening side).
- With a mat, 4x6 stays first in `mockupOptions` with `opening: null` and `cut: null`; `mockupDefault` never picks it.
- `exportSize` returns `undefined` for a view side that is 0, negative or not finite.
- A `NaN` focus counts as 0.5; a focus outside 0..1 is held at the edge.
- `pixelSize` returns `undefined` for a side or DPI that is 0, negative or not finite; `posterScene` for none, more than three, or such a side; `comparePosters` for fewer than two, more than three, such a side, or a portrait size mixed with a landscape one (a square goes with either).
- Duplicates are not refused: the same poster twice hangs as two equal rects, and compares at 1 times.
- 8.5x11 and A4 compare at 1 times (A4 is 1.03 × the area): the page words a multiple of 1 as "almost the same area".
- 24x30, 30x40 and 36x48 are poster sizes, not catalog frames; `findFrame` does not know them (BL-119).
- `boardLayout` returns `undefined` for a board or sheet side, margin or gap that is 0, negative or not finite, and for a negative or non-finite title strip; `printScale` for such a board side. A 0 title strip is allowed.
- A sheet that fits nowhere on a panel leaves that panel's `sheets` empty (a 10 × 10 in sheet on 40x28's side panels); it is not an error.
- Ties: 14x22 and 16x20 hold one sheet either way and print at 1:3 either way, so both stay portrait.
- `foldedSize` takes a `Board`, so its `kind` is known; `boardPanels` and `boardLayout` treat a size with no `kind` as flat.
- 22x28 and 14x22 are boards only: `findFrame` and `POSTER_CHART` do not know them.
- `roomIdeas` returns `null` for an unknown room or size, including a size of another room (`living`, `queen`).
- A step at exactly half or three-quarters of the width is inside the band: the full bed's grid of nine is offered at 27 in (50%); the queen's 11x14 grid of nine (75%) is refused for the ceiling, not the band.
- No current size reaches either tie rule (narrower over a piece, shorter beside a TV); the tests use a 78 in wide sofa and a 31 in high TV.
- "Two on each side" is always offered; its share is `null`. A stair group has no ceiling check, so its `notOffered` tops are `null`.
- TV sizes are the 16:9 screen from the class diagonal; a set is 0.4 to 1.7 in bigger.
- `hangPlace` returns `undefined` for a frame height or furniture height that is 0, negative or not finite; a frame refused by the floor or the ceiling still gets its place (116 in on an open wall runs from −1 to 115 in), so the page can draw it.
- A frame's top that touches the ceiling (within `EPSILON`) is answered with `clear` 0 and `tight`; only a top above it is refused.
- One hook needs no width: with `width` `null` or 0 the frame's `w` is 0 and its nail is at `across` 0. Two D-rings with neither a drop nor a width give `"no-drop"`, the drop being checked first.
- `HANGING_CHECK` lists Purdue's 58 in museum figure: inside `CENTRE_RANGE`, not the 57 the engine hangs at.
- The 10 in top of the furniture gap is still a local `GAP_TOP` in G1 and F2 (BL-175).
- `photoCrop` returns `undefined` for a photo or print side that is 0, negative or not finite. A photo one pixel wider than tall turns the print, unlike F7's near-square rule (BL-197); the cut share is the same either way.
- Wallet, 3.5x5, 16x24, 4x4 and 5x5 are photo print sizes, not catalog frames; `findFrame` does not know them. Some stores (Walmart) print a 2 × 3 in wallet; the chart keeps 2.5 × 3.5.
- `artFits` and `ratioName` return `undefined` for a side that is 0, negative or not finite, or a long side more than `ART_LONGEST` (10) times the short side; 1 by 10 still answers, with nothing fitting or close. `artFrames` returns `undefined` for a size that is not positive.
- A sizes rounded to the millimetre cut up to 0.34% of each other (A5 of an A4 file 0.33%), inside `ART_FIT`; the next shapes apart (5:7 against ISO) cut 1.0%.
- 8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 are art print sizes, not catalog frames: `artFrames` gives them no own frame. 24x30 and 30x40 get no own frame either, though retailers sell both (BL-119); their `customFrame` is 27.5 × 33.5 and 33.5 × 43.5.
- A frame's `own.id` turns with the print (`18x12`) while `print.id` stays upright (`12x18`); a page names the print by its upright id.
- `printSize` returns `undefined` for a pixel side that is not a whole number of at least 1 or a DPI that is not positive and finite. `pixelsOf` returns `undefined` where `pixelSize` does, and for a side that rounds to 0 px (0.001 in at 300 DPI), so a swap never meets a silent refusal.
- `readPixels` refuses `0.4` as `under1`, not `notWhole`, so a page never offers "Use 0 or 1"; a count above `Number.MAX_SAFE_INTEGER` is `notNumber`. A comma is a thousands separator here and a decimal point in `readLength`.
- 96 DPI is a preset on wide screens only (`desktopOnly`); the chart prints at 72, 150 and 300.
- `printDpi` and `largestSharp` return `undefined` for a pixel side that is not a whole number of at least 1; `printDpi` also for a print side that is not positive and finite. A file too small for any listed size up close gets no `close` entry (800 × 600 px is 228 DPI on a wallet print), and one too small for 150 DPI no `far` entry.
- `headerCut` is `false` for a header read to its image data, end marker or whole pHYs, for a malformed one, for any other format and for empty bytes; a pHYs chunk cut in its data is `true`.
- `storedDpi` returns `undefined`, never throws, for a format other than JPEG or PNG, empty bytes, a header cut short before the density ends, or a density that has no unit, is zero or has a zero denominator. In a JPEG, such a density counts as none, so the other one answers (JFIF unit 0 with EXIF 72 per inch gives 72). The stored DPI does not change the print; the page says so beside it.
- `setStoredDpi` takes a whole DPI from 1 to 9999 (`MAX_STORED_DPI`) and returns `undefined`, never throws, for any other DPI, another format, a JPEG that ends or breaks before its image data, a PNG that does not start with IHDR or ends before a whole IEND, or EXIF with no room in its 65,533-byte segment for a new IFD0. Whether a file can be changed does not depend on the DPI.
- EXIF whose IFD0 counts more entries than the block holds also gives `undefined`: Chromium and Pillow still read an orientation from the entries that fit and macOS does not, so a new or repaired block would turn the picture in one of them. Other unreadable EXIF (no byte order mark, IFD0 outside the block) stays in a JPEG behind the new block and is replaced in a PNG.
- `wrapFile`, `canvasOnWall` and `shownCanvas` return `undefined` for a side that is 0, negative or not finite; `wrapFile` also for a depth other than 0.75 and 1.5. No size is refused a print file: none is sold for painting only.
- Above the sofa ten canvases are too tall upright: 40x60 and the French 80, 100 and 120 in all three series. A top edge at exactly 96 in clears (54 in tall above the sofa).
- `shownCanvas` covers the listed sizes: a canvas too tall both ways (a 60 × 60) comes back on its side with `tooTall`, still over the ceiling. Ask `canvasOnWall` before offering a typed size.
- 40x60, 24x24, 30x30, 36x36, 10x20, 12x24 and 12x36 are canvas sizes only; `findFrame` does not know them.
- 16x24 is the only size sold as a print only: one US seller was found stocking it blank, and the rule needs two.

## Requirements

### Requirement: The catalog lists the US ready-made frame sizes

The engine SHALL hold one catalog of frame sizes in inches, each stored upright (width not larger than height) with an id of the form `<width>x<height>`. Rectangular sizes come first, then square sizes, each group ordered by width and then height. The catalog SHALL mark the six most common sizes and the sizes to label first in a comparison drawing.

#### Scenario: The rectangular sizes

- **WHEN** the rectangular sizes are listed
- **THEN** they are 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x16, 12x18, 16x20, 18x24, 20x24, 20x30, 24x36, 27x40, in that order

#### Scenario: The square sizes

- **WHEN** the square sizes are listed
- **THEN** they are 8x8, 10x10, 12x12, 16x16, 20x20, in that order

#### Scenario: The six most common sizes

- **WHEN** the most common sizes are listed
- **THEN** they are 4x6, 5x7, 8x10, 11x14, 16x20, 24x36

#### Scenario: Every entry is well formed

- **WHEN** the catalog is checked
- **THEN** ids are unique, every id equals its width and height joined by a letter x, no width is larger than its height, and every entry has a non-empty common-use text

### Requirement: A size can be listed and found in any orientation

The engine SHALL list sizes for an orientation: portrait gives the rectangular sizes as stored, landscape gives the same sizes with width and height swapped and the id swapped to match, square gives the square sizes. It SHALL find a size from an oriented id and report its orientation, and SHALL report an unknown id as not found.

#### Scenario: Landscape turns the size

- **WHEN** the landscape list is read
- **THEN** its third entry has the id 10x8, a width of 10 and a height of 8

#### Scenario: An oriented id is looked up

- **WHEN** the ids 10x8, 8x10 and 12x12 are looked up
- **THEN** they are found as landscape, portrait and square

#### Scenario: An unknown id

- **WHEN** the id 9x9 or the text "banana" is looked up
- **THEN** nothing is found

### Requirement: The next size up follows the list

For a size in an orientation, the engine SHALL give the next size up as the first later entry in that orientation's list that is at least as wide and at least as tall, and none when there is no such entry.

#### Scenario: A size in the middle of the list

- **WHEN** the next size up from 16x20 is asked for
- **THEN** it is 18x24

#### Scenario: A later size that is not larger

- **WHEN** the next size up from 11x17 is asked for
- **THEN** it is 12x18, not the shorter 12x16 that follows it in the list

#### Scenario: Every next size up holds the size

- **WHEN** the next size up is asked for every size in every orientation
- **THEN** it is never narrower or shorter than the size asked about

#### Scenario: The largest size

- **WHEN** the next size up from 27x40, or from 20x20, is asked for
- **THEN** there is none

### Requirement: Inches convert to centimetres at one decimal

The engine SHALL convert inches to centimetres at 2.54 cm per inch, rounded to one decimal, and SHALL write a whole number without a trailing zero.

#### Scenario: Common sizes in centimetres

- **WHEN** 8, 10, 8.5, 24 and 36 inches are converted
- **THEN** the results are 20.3, 25.4, 21.6, 61 and 91.4

### Requirement: A size is written in one of three fixed forms

The engine SHALL write a size, width first, in exactly these forms: the search form with a letter x for headings and sentences, the inch form and the centimetre form with a multiplication sign and spaces for tables and drawings.

#### Scenario: The three forms of one size

- **WHEN** the size 8 by 10 inches is written in each form
- **THEN** the results are `8x10`, `8 × 10 in` and `20.3 × 25.4 cm`

#### Scenario: A turned size

- **WHEN** the landscape size 10x8 is written in the inch form
- **THEN** the result is `10 × 8 in`

### Requirement: A frame size names the image usually framed in it with a mat

For each catalog size the engine SHALL give either the image size of the pre-cut mat most often sold for that frame, or none when no mat pairing is common for that size. A mat image SHALL be smaller than its frame in both dimensions and SHALL turn with the frame.

#### Scenario: Frames with a common mat

- **WHEN** the mat image is asked for 5x7, 8x10, 11x14, 11x17, 12x16, 12x18, 16x20, 18x24, 20x24 and 24x36
- **THEN** it is 4x6, 5x7, 8x10, 8x12, 8.5x11, 11x17, 11x14, 16x20, 16x20 and 20x30

#### Scenario: Square frames with a common mat

- **WHEN** the mat image is asked for 8x8, 10x10, 12x12, 16x16 and 20x20
- **THEN** it is 4x4, 8x8, 8x8, 12x12 and 16x16

#### Scenario: Frames usually sold without a mat

- **WHEN** the mat image is asked for 4x6, 8.5x11, 20x30 and 27x40
- **THEN** there is none

#### Scenario: A turned frame

- **WHEN** the mat image is asked for the landscape size 14x11
- **THEN** it is 10 wide and 8 high

### Requirement: Frame anatomy is computed from the frame and the image

The engine SHALL compute a frame's outside size as its size plus the moulding width on every side (1 inch unless given), and a mat's opening as the image size less the overlap on every side (¼ inch unless given).

#### Scenario: An 8x10 photo with a mat in an 11x14 frame

- **WHEN** the anatomy is computed for an 11x14 frame holding an 8x10 image
- **THEN** the outside size is 13 by 16 inches and the mat opening is 7.5 by 9.5 inches

### Requirement: The wall scene places a frame at true scale beside a reference

The engine SHALL describe a wall scene in inches for a frame, an optional second frame and one reference: a sofa 84 wide with its back 34 high, a person 69 tall, or a door 80 high and 30 wide, on a wall 96 high. Above the sofa a frame SHALL hang centred on it with its outside bottom edge 8 inches above the back. Beside a person or a door a frame SHALL hang with its centre 57 inches above the floor. The second frame SHALL hang by the same rule, centred on the first.

#### Scenario: A 16x20 frame above the sofa

- **WHEN** the scene is built for a 16x20 frame and the sofa
- **THEN** the frame's outside bottom edge is 42 inches above the floor, its outside top edge 64 inches, and its centre line is the sofa's centre line

#### Scenario: A 16x20 frame beside a person

- **WHEN** the scene is built for a 16x20 frame and the person
- **THEN** the frame's outside edges are 46 and 68 inches above the floor

#### Scenario: Every size fits the scene

- **WHEN** the scene is built for every catalog size in every orientation, with its next size up as the second frame, beside each reference
- **THEN** both frames stay between the floor and the top of the wall, and beside a person or a door neither frame overlaps the reference

### Requirement: The reference is described in the visitor's unit

The engine SHALL give one sentence per reference that names each measure it uses, in inches or in whole centimetres computed from the same constants.

#### Scenario: The sofa sentence

- **WHEN** the sofa's sentence is asked for in inches and in centimetres
- **THEN** it is "Hung 8 in above a sofa 84 in wide" and "Hung 20 cm above a sofa 213 cm wide"

#### Scenario: The person and door sentences in centimetres

- **WHEN** the person's and the door's sentences are asked for in centimetres
- **THEN** they are "Centred 145 cm from the floor, next to a person 175 cm tall" and "Centred 145 cm from the floor, next to a door 203 cm tall"

### Requirement: The catalog says when and against what it was checked

The engine SHALL expose the date the size data was last checked and the sources it was checked against, so a page can show both.

#### Scenario: The check record

- **WHEN** the check record is read
- **THEN** it holds a calendar date that is not in the future and at least one named source with a URL

### Requirement: The wall tool offers seven known things to set the scale

The engine SHALL offer seven things a visitor can mark on a wall photo to set its scale, in this order, each naming the edge to mark: the wall's width from corner to corner, a door's height from the floor to its top edge, a sofa's width along the top of its back, a bed's width along the top of its mattress, the long edge of a Letter sheet, the long edge of an A4 sheet and the long edge of a credit card.

#### Scenario: The list of known things

- **WHEN** the list of known things is read
- **THEN** it holds the wall, a door, a sofa, a bed, a Letter sheet, an A4 sheet and a credit card, in that order, and each names the edge the visitor marks

#### Scenario: The sofa and the bed are marked along their top

- **WHEN** the edges of the sofa and the bed are read
- **THEN** the sofa's edge runs along the top of its back and the bed's along the top of its mattress

#### Scenario: Standard objects have fixed lengths

- **WHEN** the lengths of the Letter sheet, the A4 sheet and the credit card are read
- **THEN** they are 11 inches, 297 mm and 85.6 mm, and none of them can be changed by the visitor

### Requirement: A known thing's default length follows the visitor's unit

The engine SHALL give the door, the sofa and the bed a default length that the visitor can change, chosen for the visitor's unit: a US default in inches and a European default in centimetres. The wall SHALL have no default length.

#### Scenario: Defaults in inches

- **WHEN** the default lengths are asked for in inches
- **THEN** the door is 80 in, the sofa 84 in, the bed 60 in, and the wall has none

#### Scenario: Defaults in centimetres

- **WHEN** the default lengths are asked for in centimetres
- **THEN** the door is 200 cm, the sofa 213 cm, the bed 160 cm, and the wall has none

### Requirement: Two marked points and a real length give the photo's scale

The engine SHALL compute a photo's scale in pixels per inch as the straight-line distance in pixels between two marked points divided by the real length between them. It SHALL give no scale when the two points are the same point or the length is not a positive finite number.

#### Scenario: A door marked on a photo

- **WHEN** a door is marked from pixel (600, 100) to pixel (600, 500) with its height of 80 inches
- **THEN** the scale is 5 pixels per inch

#### Scenario: A slanted mark

- **WHEN** a known thing is marked from pixel (0, 0) to pixel (300, 400) with a length of 100 inches
- **THEN** the scale is 5 pixels per inch

#### Scenario: A mark that gives no scale

- **WHEN** both marked points are the same pixel, or the length is 0, negative or not a number
- **THEN** no scale is given

### Requirement: A photo's size and a frame's place convert between inches and pixels

The engine SHALL give a photo's width and height in inches from its size in pixels and its scale. It SHALL map a rectangle given in inches, measured from the photo's bottom-left corner, to pixels measured from the photo's top-left corner.

#### Scenario: The photo's size in inches

- **WHEN** a photo 1200 by 900 pixels has a scale of 5 pixels per inch
- **THEN** it shows a wall area 240 inches wide and 180 inches high

#### Scenario: A frame's place in pixels

- **WHEN** a frame whose outside is 18 by 22 inches sits with its left edge 20 inches and its bottom edge 50 inches from the bottom-left corner of that photo
- **THEN** in pixels its left edge is at 100, its top edge at 540, and it is 90 wide and 110 high

### Requirement: The demo room needs no marking

The engine SHALL describe a demo room in inches, so a visitor without a photo starts at a known scale: a wall 144 wide and 96 high, the F1 sofa (84 wide, its back 34 high) centred on it, and a 16x20 frame hung above the sofa by the F1 rule.

#### Scenario: The demo room opens with a 16x20 above the sofa

- **WHEN** the demo room is read
- **THEN** the sofa spans 30 to 114 inches from the wall's left edge, and the frame's outside is 18 by 22 inches with its left edge at 63, its bottom edge at 42 and its top edge at 64 inches

### Requirement: A frame's distances run to the nearest thing in line with it

The engine SHALL give a frame's four distances, left, right, above and below. Each runs to the nearest frame or piece of furniture that lies wholly on that side and is in line with the frame, meaning their spans on the other axis share more than an edge. When nothing on that side is in line with the frame, the distance runs to the wall's edge on that side if that edge is known, and otherwise that side has no distance. All four edges of the demo room are known.

#### Scenario: A photo with no edge marked

- **GIVEN** a photo 1200 by 900 pixels at 5 pixels per inch with no floor line and no wall width marked, frame A with its outside 18 by 22 inches at (100, 40), and frame B the same size at (130, 40)
- **WHEN** A's distances are read
- **THEN** A's right distance is 12 inches to frame B, and A has no left, above or below distance

#### Scenario: Two frames side by side

- **GIVEN** a wall 144 by 96 inches, frame A with its outside 18 by 22 inches and its bottom-left corner at (40, 42), and frame B the same size at (60, 42)
- **WHEN** their distances are read
- **THEN** A's right distance and B's left distance are 2 inches, A's left distance is 40 and B's right distance is 66

#### Scenario: A frame that is not in line

- **GIVEN** the same wall and frame A, and frame B the same size with its bottom-left corner at (60, 70)
- **WHEN** A's distances are read
- **THEN** A's right distance runs to the wall's edge and is 86 inches

#### Scenario: The frame in the demo room

- **WHEN** the distances of the demo room's frame are read
- **THEN** below it is 8 inches to the sofa's back, above it 32 inches, and left and right 63 inches each

### Requirement: Setting a distance moves only that frame

The engine SHALL set one of a frame's distances by moving only that frame along that axis. A negative value SHALL count as zero. The frame SHALL stop at the wall's edge (the photo's border where that edge is unknown) or at the first frame or furniture in line with it on the side it moves toward. A side with no distance SHALL leave the frame in place.

#### Scenario: A gap on a photo with no edge marked

- **GIVEN** the photo with no edge marked: frame A 18 by 22 inches at (100, 40), frame B the same size at (130, 40)
- **WHEN** A's right distance (12 inches) is set to 200
- **THEN** A's left edge stops at the photo's left border, 0, and B does not move

#### Scenario: A side with no distance

- **GIVEN** the photo with no edge marked and frame A at (100, 40)
- **WHEN** A's distance above is set to 5 inches
- **THEN** A stays at (100, 40)

#### Scenario: A gap is widened

- **GIVEN** the side-by-side wall: 144 by 96 inches, frame A 18 by 22 at (40, 42), frame B the same size at (60, 42)
- **WHEN** A's right distance (2 inches) is set to 3
- **THEN** A's left edge moves from 40 to 39 inches and B does not move

#### Scenario: A distance that would push the frame off the wall

- **GIVEN** the side-by-side wall
- **WHEN** A's right distance is set to 100 inches
- **THEN** A's left edge stops at the wall's left edge, 0

#### Scenario: A distance that would push the frame through another

- **GIVEN** the side-by-side wall
- **WHEN** A's left distance is set to 50 inches
- **THEN** A stops against B: its left edge is at 42 and its right distance is 0, and B does not move

#### Scenario: A negative distance

- **GIVEN** the side-by-side wall
- **WHEN** A's left distance is set to -5
- **THEN** A's left edge is at the wall's left edge, 0

#### Scenario: The demo frame is raised above the sofa

- **WHEN** the demo room frame's distance below is set to 10 inches
- **THEN** its bottom edge moves from 42 to 44 inches

### Requirement: A photo's known edges come from what the visitor marks

The engine SHALL take a photo's wall edges from the visitor's marks, converting each marked point from photo pixels (measured from the top-left corner) to wall inches (measured from the bottom-left corner). A floor line SHALL give the bottom edge. When the wall is the known thing, the two ends of its mark SHALL give the left and right edges. The top edge of a photo's wall SHALL stay unknown.

#### Scenario: The floor line

- **GIVEN** a photo 1200 by 900 pixels at 5 pixels per inch and frame A with its outside 18 by 22 inches at (100, 40)
- **WHEN** the floor line is marked at pixel row 850
- **THEN** the bottom edge is at 10 inches, and A's distance below is 30 inches to the floor

#### Scenario: The wall's width gives its side edges

- **GIVEN** a photo 1200 by 900 pixels and frame A with its outside 18 by 22 inches at (100, 40)
- **WHEN** the wall is marked from pixel (100, 400) to pixel (1100, 400) with its width of 200 inches
- **THEN** the scale is 5 pixels per inch, the left edge is at 20 inches and the right edge at 220 inches, and A's left distance is 80 inches and its right distance 102 inches

### Requirement: A marked sofa or bed becomes furniture on the photo

The engine SHALL turn a sofa or a bed marked as the known thing into a piece of furniture on the photo: as wide as the mark, and reaching from the floor line, or from the photo's bottom edge when no floor line is marked, up to the height of the mark's middle.

#### Scenario: A frame above a marked sofa

- **GIVEN** a photo 1200 by 900 pixels with no floor line
- **WHEN** the sofa is marked from pixel (300, 600) to pixel (720, 600) with its width of 84 inches, and frame A with its outside 18 by 22 inches sits at (80, 68)
- **THEN** the scale is 5 pixels per inch, the sofa spans 60 to 144 inches with its top at 60 inches, and A's distance below is 8 inches to the sofa

### Requirement: A dragged frame snaps to the edges and centres around it

The engine SHALL snap a frame being moved: on each axis, when one of its edges or its centre lies within 1 inch of an edge or the centre of another frame, or of a piece of furniture's centre on the horizontal axis, the frame SHALL move so the two line up. The nearest pair SHALL win on each axis. The engine SHALL return every line the moved frame lines up on after the snap, so the page can draw them, and SHALL leave the frame where it is on an axis with nothing within 1 inch.

#### Scenario: A frame snaps beside another

- **GIVEN** a wall 144 by 96 inches and frame A with its outside 18 by 22 inches at (40, 42)
- **WHEN** frame B, the same size, is moved to (58.6, 42.6)
- **THEN** B snaps to (58, 42), with a vertical line at 58 inches and horizontal lines at 42, 53 and 64 inches, every line where B lines up with A

#### Scenario: A frame snaps to the sofa's centre

- **GIVEN** the demo room
- **WHEN** its frame is moved to a left edge of 63.7 inches, its bottom edge unchanged
- **THEN** its left edge snaps to 63, so its centre lines up with the sofa's centre at 72 inches

#### Scenario: Nothing within an inch

- **GIVEN** the wall with frame A at (40, 42)
- **WHEN** frame B is moved to (80, 70)
- **THEN** B stays at (80, 70) and no line is returned

### Requirement: A new frame is placed beside the selected one

The engine SHALL place a new frame 3 inches to the right of the selected frame with their centres level. When it would leave the wall's bounds, cross a wall edge the visitor marked, or overlap another frame or furniture there, it SHALL go 3 inches to the left instead. When neither side fits, or no frame is selected, it SHALL be centred between the marked side edges, else across the bounds, with its centre 57 inches above the floor, or in the middle of the bounds when the floor is unknown.

#### Scenario: A frame added beside the demo frame

- **GIVEN** the demo room with its 16x20 selected
- **WHEN** an 11x14 frame, its outside 13 by 16 inches, is added
- **THEN** it sits with its left edge at 84 inches and its bottom edge at 45 inches

#### Scenario: No room on the right

- **GIVEN** a wall 144 by 96 inches and the selected frame, outside 18 by 22 inches, at (120, 42)
- **WHEN** a frame of the same size is added
- **THEN** it sits with its left edge at 99 inches and its bottom edge at 42 inches

#### Scenario: A marked wall edge on the right

- **GIVEN** a photo 200 by 100 inches with the wall's right edge marked at 130 inches and no other edge, and the selected frame, outside 18 by 22 inches, at (105, 42)
- **WHEN** a frame of the same size is added
- **THEN** it sits with its left edge at 84 inches and its bottom edge at 42 inches, because on the right it would cross the marked edge

#### Scenario: Centred between the marked side edges

- **GIVEN** a photo 200 by 100 inches with the wall's edges marked at 20 and 130 inches, no floor, and no frame selected
- **WHEN** a frame with its outside 18 by 22 inches is added
- **THEN** it sits with its left edge at 66 inches and its bottom edge at 39 inches

### Requirement: A snap never takes a frame past the wall's bounds

When the engine is given the wall a frame is dragged on, it SHALL NOT make a snap that would put any part of the frame outside the wall's bounds. On that axis the nearest pair that keeps the frame inside SHALL win, and with none the frame SHALL stay where it was moved.

#### Scenario: A snap that would leave the wall

- **GIVEN** a wall 144 by 96 inches and frame A with its outside 18 by 22 inches at (117.4, 42)
- **WHEN** frame B, the same size, is moved to (125.5, 10) on that wall
- **THEN** B stays at (125.5, 10) and no line is returned, because lining up with A would put B's right edge at 144.4 inches

### Requirement: An exact snap tie goes to the first pair

When two pairs on one axis are exactly as close, the engine SHALL prefer the dragged frame's left or bottom edge over its centre, and its centre over its right or top edge. For the same edge of the dragged frame, the target listed first SHALL win.

#### Scenario: A tie between two frames

- **GIVEN** a wall 144 by 96 inches, frame A with its outside 18 by 22 inches at (40, 42) and frame C the same size at (77, 42)
- **WHEN** frame B, the same size, is moved to (58.5, 70), its left edge half an inch from A's right edge and its right edge half an inch from C's left edge
- **THEN** B snaps to (58, 70), with one vertical line at 58 inches and no horizontal line

### Requirement: The gallery wall planner offers five templates

The engine SHALL offer five gallery wall templates, each a name and catalog frame sizes arranged in nested rows and columns. A laid-out template SHALL list its frames in the order its rows and columns name them: a row from left to right, a column from top to bottom.

#### Scenario: The five templates

- **WHEN** the templates are listed
- **THEN** they are, in this order:
  - "Row of three": three 11x14 in a row
  - "Grid of four": two rows of two 11x14
  - "Grid of nine": three rows of three 8x10
  - "One big, two on each side": two 8x10 stacked, an 18x24, two 8x10 stacked
  - "Two rows": 11x14, 16x20 and 11x14 over three landscape 8x10

#### Scenario: Every template frame is in the catalog

- **WHEN** every template's frames are looked up
- **THEN** each one is a catalog size in the orientation the template names

### Requirement: A template is laid out with one gap between neighbours

The engine SHALL lay out a template with one gap, 3 inches unless the visitor sets another, between neighbours. A row SHALL run left to right with centres level. A column SHALL run top to bottom with centres aligned. Each frame SHALL take its outside size, the catalog size plus 1 inch on each side. A negative or non-numeric gap, an unknown size or an empty row or column SHALL give no layout.

#### Scenario: The row of three above the demo sofa

- **GIVEN** the demo room
- **WHEN** "Row of three" is laid out above the sofa with the 3 inch gap
- **THEN** the frames, each 13 by 16 inches, sit at (49.5, 42), (65.5, 42) and (81.5, 42)

#### Scenario: A narrower gap

- **GIVEN** the demo room
- **WHEN** "Row of three" is laid out above the sofa with a 2 inch gap
- **THEN** the frames sit at (50.5, 42), (65.5, 42) and (80.5, 42)

#### Scenario: A big frame centred between two stacks

- **GIVEN** the demo room
- **WHEN** "One big, two on each side" is laid out above the sofa with the 3 inch gap
- **THEN** the group is 46 by 27 inches with its left edge at 49 inches
- **AND** the left stack's frames sit at (49, 57) and (49, 42), the 18x24 at (62, 42.5), and the right stack's at (85, 57) and (85, 42)

#### Scenario: A layout that cannot be made

- **WHEN** a template is laid out with a gap of -1 inch, or a gap that is not a number, or with a size outside the catalog, or with an empty row
- **THEN** no layout is returned

### Requirement: A gallery group hangs above furniture or on the centre line

The engine SHALL place a laid-out group above a piece of furniture when one is given: centred on it, with the group's bottom edge 8 inches above its top. With no furniture, the group SHALL be centred between the wall's known side edges, else across the bounds, with its centre 57 inches above a known floor, or in the middle of the bounds when the floor is unknown.

#### Scenario: Centred on the 57 inch line

- **GIVEN** a wall 144 by 96 inches with its floor known and no furniture
- **WHEN** "Grid of nine" is laid out with the 3 inch gap
- **THEN** the group is 36 by 42 inches, from 54 to 90 inches across and 36 to 78 inches up
- **AND** its first frame sits at (54, 66) and its last at (80, 36)

#### Scenario: A photo with no floor

- **GIVEN** a photo 120 by 80 inches with no edge marked
- **WHEN** "Grid of four" is laid out with the 3 inch gap
- **THEN** the frames sit at (45.5, 41.5), (61.5, 41.5), (45.5, 22.5) and (61.5, 22.5)

### Requirement: Nail marks come from the frame's hanger

The engine SHALL give a frame's nail marks on the wall from its hanger. One hanger, a wire or a sawtooth, SHALL give one nail at the frame's centre, its drop below the top edge. Two D-rings SHALL give two nails, the left ring's its inset in from the left side and the right ring's its inset in from the right side, both their drop below the top edge. The engine SHALL hold no default drop or inset.

#### Scenario: One nail

- **GIVEN** a frame with its outside 13 by 16 inches at (49.5, 42)
- **WHEN** it hangs on one hanger with a 2 inch drop
- **THEN** its nail is at (56, 56)

#### Scenario: Two D-rings

- **GIVEN** a frame with its outside 20 by 26 inches at (62, 42.5)
- **WHEN** it hangs on two D-rings with a 3 inch drop and a 4 inch inset
- **THEN** its left ring's nail is at (66, 65.5) and its right ring's at (78, 65.5)

### Requirement: A frame with no nail says why

When a frame gets no nail, the engine SHALL give the reason:

- "no drop": the drop is missing or not a number;
- "drop out of range": the drop is negative or not less than the frame's height;
- "no inset": the D-rings' inset is missing or not a number;
- "inset out of range": the inset is not more than 0 or not less than half the frame's width.

A measured group SHALL list every frame that gets no nail, with its reason.

#### Scenario: A hanger that gives no nail

- **GIVEN** a frame with its outside 20 by 26 inches
- **WHEN** its drop is missing, or it is -1 or 26 inches, or its D-rings' inset is missing, or it is 0 or 10 inches
- **THEN** no nail is returned, and the reason is "no drop", "drop out of range", "no inset" or "inset out of range" in that order

#### Scenario: A frame with no nail

- **GIVEN** "One big, two on each side" laid out above the demo sofa, frame 2 with a 13 inch drop and every other frame with a 2 inch drop, all on one hanger
- **WHEN** the group is measured
- **THEN** it has four nails, for frames 1, 3, 4 and 5
- **AND** frame 2 is listed with "drop out of range", because it is 12 inches tall on the wall

### Requirement: A gallery group is measured for hanging

The engine SHALL measure a group of frames for hanging, each frame on its own hanger:

- the group's width and height;
- its top edge's height above the floor, when the floor is known;
- its top edge's gap to the ceiling, when the wall's top edge is known;
- its gap to each known side edge of the wall, negative when it runs past.

#### Scenario: The row of three in the demo room

- **GIVEN** "Row of three" laid out above the demo sofa, each frame on one hanger with a 2 inch drop
- **WHEN** the group is measured
- **THEN** it is 45 by 16 inches, its top edge 58 inches above the floor and 38 inches below the ceiling, 49.5 inches from the wall's left edge and 49.5 inches from its right edge
- **AND** its nails, for frames 1, 2 and 3, are 6.5, 22.5 and 38.5 inches right of the group's left edge, each 2 inches down from its top edge and 56 inches above the floor

#### Scenario: A group on a photo with no edge marked

- **GIVEN** "Grid of four" laid out on a photo 120 by 80 inches with no edge marked, each frame on one hanger with a 2 inch drop
- **WHEN** the group is measured
- **THEN** it is 29 by 35 inches, with no height above the floor, no gap to the ceiling and no gap to a side edge
- **AND** its nails, in order, are 6.5 and 22.5 inches across at 2 inches down, then 6.5 and 22.5 inches across at 21 inches down, with no height above the floor

### Requirement: Each nail names its frame and is measured from the group's corner

In a measured group, each nail SHALL name its frame (its place in the list) and, for D-rings, its ring. It SHALL be measured across from the group's left edge, down from its top edge, and up from a known floor.

#### Scenario: One frame on its own D-rings

- **GIVEN** "One big, two on each side" laid out above the demo sofa, frame 3 on two D-rings with a 3 inch drop and a 4 inch inset, every other frame on one hanger with a 2 inch drop
- **WHEN** the group is measured
- **THEN** its first row is frame 1 at 5 inches across, frame 3's left ring at 17, frame 3's right ring at 29, then frame 4 at 41; frame 3's rings are 3.5 inches down and 65.5 inches above the floor
- **AND** its second row is frames 2 and 5

### Requirement: Nails are listed in rows

The engine SHALL list a group's nails in rows. The highest nail not yet listed SHALL start a row, and every nail 4 inches or less below it SHALL join that row. A row SHALL read left to right, and the next row SHALL start below it.

#### Scenario: Nails a little lower join the row

- **GIVEN** "One big, two on each side" laid out above the demo sofa, each frame on one hanger with a 2 inch drop
- **WHEN** the group is measured
- **THEN** it is 46 by 27 inches, its top edge 69 inches above the floor and 27 inches below the ceiling, 49 inches from each side edge
- **AND** its first row of nails is frame 1 at 5 inches across, 2 down, 67 above the floor; frame 3 at 23 across, 2.5 down, 66.5 above the floor; frame 4 at 41 across, 2 down, 67 above the floor
- **AND** its second row is frame 2 at 5 across, 17 down, 52 above the floor, then frame 5 at 41 across, 17 down, 52 above the floor

### Requirement: A whole group moves as one

The engine SHALL give a group of frames the four distances a single frame has, measured from the group's outside edges to the furniture and the wall's known edges, with the group's own frames left out. Setting one of them SHALL move every frame in the group by the same amount, with the same stops as a single frame.

#### Scenario: The group's distances

- **GIVEN** "One big, two on each side" laid out above the demo sofa
- **WHEN** the group's distances are read
- **THEN** it is 49 inches from the wall's left edge, 49 from its right edge, 27 from the ceiling and 8 above the sofa

#### Scenario: Hanging the group higher above the sofa

- **GIVEN** "One big, two on each side" laid out above the demo sofa
- **WHEN** the group's distance above the sofa is set to 10 inches
- **THEN** every frame moves up 2 inches: (49, 59), (49, 44), (62, 44.5), (85, 59) and (85, 44)

### Requirement: A group is centred on the wall

Centring a group on the wall SHALL move every frame across by the same amount, so the group is centred between the wall's known side edges, else across the bounds. Its height SHALL NOT change.

#### Scenario: Centring a group that runs past the edge

- **GIVEN** "One big, two on each side" in the demo room, moved so its left edge is at 101 inches and its right edge 3 inches past the wall's
- **WHEN** the group is centred on the wall
- **THEN** its left edge is at 49 inches and every frame keeps its height

### Requirement: The actual size viewer has seven sizes

The engine SHALL list the sizes the actual size viewer offers, in this order, each upright: 4x6, 5x7, 8x10, 11x14 and 16x20 from the catalog, then A4 (210 × 297 mm) and A3 (297 × 420 mm) from their millimetre sizes.

#### Scenario: The list

- **WHEN** the actual-size list is read
- **THEN** it holds 4x6, 5x7, 8x10, 11x14, 16x20, A4 and A3 in that order, and the five inch sizes are the catalog's

#### Scenario: The A-series sizes in both units

- **WHEN** A4 and A3 are written
- **THEN** A4 is 21.0 × 29.7 cm and 8.3 × 11.7 in, and A3 is 29.7 × 42.0 cm and 11.7 × 16.5 in

### Requirement: The things that check a scale have both edges

The engine SHALL hold one record of the credit card (85.6 × 53.98 mm), the Letter sheet (8.5 × 11 in) and the A4 sheet (210 × 297 mm), each with its short and long edge, and the wall tool's fixed lengths for those three SHALL be their long edges from this record.

#### Scenario: The card's edges

- **WHEN** the credit card's edges are read
- **THEN** the short edge is 53.98 mm and the long edge is 85.6 mm

#### Scenario: The wall tool still marks long edges

- **WHEN** the wall tool's lengths for the Letter sheet, the A4 sheet and the credit card are read
- **THEN** they are 11 inches, 297 mm and 85.6 mm, the long edges of the record

### Requirement: A screen's diagonal gives its scale

The engine SHALL compute a screen's scale in CSS pixels per inch as the straight-line length of its CSS width and height divided by its diagonal in inches, and SHALL give no scale when the diagonal or either side is not a positive finite number.

#### Scenario: A 6.1 in phone

- **WHEN** a screen of 393 × 852 CSS px has a 6.1 in diagonal
- **THEN** its scale is about 153.8 px per inch

#### Scenario: No diagonal

- **WHEN** the diagonal is 0, negative or not a number
- **THEN** there is no scale

### Requirement: A screen's scale has a first guess

Before any check, the engine SHALL guess a diagonal from the screen's CSS size and pointer: 6.1 in when the shorter side is at most 500 px; 11 in when the pointer is coarse and the shorter side is at most 1,100 px; 14 in when the straight-line length is under 2,200 px; otherwise 23 in. The guess SHALL be that diagonal's scale. The engine SHALL export the 11 in rule as `isTabletScreen`, true exactly for a screen that is not a phone, has a coarse pointer and a shorter side of at most 1,100 px, and the guess SHALL use it.

#### Scenario: A phone

- **WHEN** the screen is 393 × 852 CSS px with a coarse pointer
- **THEN** the guessed diagonal is 6.1 in and the scale about 153.8 px per inch

#### Scenario: A 13 in laptop

- **WHEN** the screen is 1,470 × 956 CSS px with a fine pointer
- **THEN** the guessed diagonal is 14 in and the scale about 125.2 px per inch

#### Scenario: A monitor

- **WHEN** the screen is 1,920 × 1,080 CSS px with a fine pointer
- **THEN** the guessed diagonal is 23 in and the scale about 95.8 px per inch

#### Scenario: A tablet

- **WHEN** the screen is 820 × 1,180 CSS px with a coarse pointer
- **THEN** `isTabletScreen` is true, the guessed diagonal is 11 in and the scale about 130.6 px per inch; with a fine pointer, or at 393 × 852, `isTabletScreen` is false

### Requirement: A measured frame size is matched to a standard size

The engine SHALL match a frame size in inches to the catalog size whose width and height are each within ⅜ inch of it, in the orientation measured. It SHALL give the frame size itself with the match, and SHALL say the size is custom, with no match, when no catalog size is that close.

#### Scenario: An 8x10 measured inside

- **WHEN** a frame measured inside at the back is 8 by 10 inches, or 8⅛ by 10⅛ inches
- **THEN** it is the standard 8x10

#### Scenario: The edge of the tolerance

- **WHEN** a frame measured inside is 8⅜ by 10 inches, and another 8.4 by 10 inches
- **THEN** the first is the standard 8x10 and the second is a custom size

#### Scenario: A landscape frame

- **WHEN** a frame measured inside is 10 by 8 inches
- **THEN** it is the landscape 10x8

#### Scenario: A square frame measured slightly off

- **WHEN** a frame measured inside is 10.1 by 9.9 inches
- **THEN** it is the square 10x10

#### Scenario: A custom size

- **WHEN** a frame measured inside is 9 by 12 inches
- **THEN** it matches no standard size, and the frame size given is 9 by 12 inches

#### Scenario: A measurement matches at most one catalog size

- **WHEN** every pair of catalog sizes is compared, upright
- **THEN** each pair differs by at least 1 inch in width or height, so no measurement is within ⅜ inch of two catalog sizes

### Requirement: A metric frame size is named when it is closer than the US size

The engine SHALL also match a frame size against five metric frame sizes, A4 (21 × 29.7 cm), A3 (29.7 × 42 cm), 30 × 40 cm, 40 × 50 cm and 50 × 70 cm, within ⅜ inch on each side and in the measured orientation. It SHALL name the metric size only when its larger side difference is smaller than the US match's, and SHALL then name that US match as close too.

#### Scenario: An A4 frame

- **WHEN** a frame measured inside is 21 by 29.7 cm
- **THEN** it is the metric A4, and no US size is close

#### Scenario: A 30 × 40 cm frame

- **WHEN** a frame measured inside is 30 by 40 cm
- **THEN** it is the metric 30 × 40 cm, and the US 12x16 is named as close too

#### Scenario: A 12x16 frame

- **WHEN** a frame measured inside is 12 by 16 inches
- **THEN** it is the standard 12x16, and no metric size is named

#### Scenario: A landscape A4

- **WHEN** a frame measured inside is 29.7 by 21 cm
- **THEN** it is the metric A4, 29.7 cm wide and 21 cm high

#### Scenario: A measurement matches at most one metric size

- **WHEN** every pair of the five metric sizes is compared, upright
- **THEN** each pair differs by more than ¾ inch in width or height

### Requirement: A custom size names the nearest standard sizes below and above

For a frame size that matches no standard or metric size, the engine SHALL name the catalog size of largest area that is no bigger on either side, and the catalog size of smallest area that is at least as big on both sides, in the measured orientation. A square size, its sides within ⅜ inch, SHALL be compared only with square catalog sizes, and any other only with rectangular ones. A size whose long side is under 1.2 times its short side, but that is not square, SHALL also name the nearest square sizes below and above in the same way. Any of these may be absent.

#### Scenario: A 9 × 12 frame

- **WHEN** a frame measured inside is 9 by 12 inches
- **THEN** the size below is the 8.5x11 and the size above is the 11x14

#### Scenario: A landscape custom frame

- **WHEN** a frame measured inside is 12 by 9 inches
- **THEN** the size below is the landscape 11x8.5 and the size above is the landscape 14x11

#### Scenario: A square custom frame

- **WHEN** a frame measured inside is 13 by 13 inches
- **THEN** the size below is the 12x12 and the size above is the 16x16

#### Scenario: Larger than every size

- **WHEN** a frame measured inside is 30 by 44 inches
- **THEN** the size below is the 27x40 and there is no size above

#### Scenario: Smaller than every size

- **WHEN** a frame measured inside is 3 by 5 inches
- **THEN** there is no size below and the size above is the 4x6

#### Scenario: A near-square custom frame

- **WHEN** a frame measured inside is 9 by 9½ inches
- **THEN** the size below is the 5x7 and the size above is the 11x14, and the square below is the 8x8 and the square above is the 10x10

#### Scenario: A landscape near-square custom frame

- **WHEN** a frame measured inside is 9½ by 9 inches
- **THEN** the size below is the landscape 7x5 and the size above is the landscape 14x11, and the squares are the 8x8 and the 10x10

#### Scenario: Exactly 1.2 times as long

- **WHEN** a frame measured inside is 10 by 12 inches
- **THEN** the size below is the 8.5x11 and the size above is the 11x14, and no square size is named

### Requirement: A front opening gives the frame size

The engine SHALL take the window seen from the front of a frame with no mat as the frame size less the frame's lip on every side, ¼ inch unless given, and SHALL match the frame size that gives.

#### Scenario: The front opening of an 8x10

- **WHEN** a frame's front opening is 7½ by 9½ inches
- **THEN** its frame size is 8 by 10 inches, the standard 8x10

### Requirement: An outside measurement and the moulding width give the frame size

The engine SHALL take a frame's outside size, edge to edge, and the width of its moulding seen from the front, and SHALL give the frame size as the outside less two moulding widths plus two lips, ¼ inch each unless given. It SHALL match the frame size that gives.

#### Scenario: An 11x14 measured outside

- **WHEN** a frame is 13 by 16 inches outside and its moulding is 1¼ inches wide from the front
- **THEN** its frame size is 11 by 14 inches, the standard 11x14

#### Scenario: An 8x10 measured outside

- **WHEN** a frame is 10 by 12 inches outside and its moulding is 1¼ inches wide from the front
- **THEN** its frame size is 8 by 10 inches, the standard 8x10

### Requirement: A mat opening names the print and the frames sold with that mat

The engine SHALL take a mat's opening as the print size less the mat's overlap on every side, ¼ inch unless given, and SHALL give that print size. It SHALL list, in catalog order and in the measured orientation, every catalog frame whose common pre-cut mat holds a print within ⅜ inch of it, or none.

#### Scenario: An 8x10 print in a mat

- **WHEN** a mat's opening is 7½ by 9½ inches
- **THEN** the print is 8 by 10 inches and the frame is the 11x14

#### Scenario: A print sold in two frame sizes

- **WHEN** a mat's opening is 15½ by 19½ inches
- **THEN** the print is 16 by 20 inches and the frames are the 18x24 and the 20x24

#### Scenario: A landscape mat

- **WHEN** a mat's opening is 9½ by 7½ inches
- **THEN** the print is 10 by 8 inches and the frame is the landscape 14x11

#### Scenario: A print no pre-cut mat is sold for

- **WHEN** a mat's opening is 11½ by 15½ inches
- **THEN** the print is 12 by 16 inches and no frame is listed

#### Scenario: A mat print matches at most one pairing

- **WHEN** every pair of print sizes the catalog's mats hold is compared, upright
- **THEN** each pair differs by at least 1 inch in width or height

### Requirement: A measurement that gives no size gets no answer

The engine SHALL give no answer when a side, a moulding width, a lip or an overlap is not a positive finite number, when an outside measurement's moulding width is no wider than its lip, or when the frame size an outside measurement gives is not positive.

#### Scenario: A side that is not a positive number

- **WHEN** a side measured inside is 0, negative or not a number
- **THEN** there is no answer

#### Scenario: A lip, overlap or moulding width of 0

- **WHEN** a front opening is given with a lip of 0, an outside with a lip or moulding width of 0, or a mat opening with an overlap of 0
- **THEN** there is no answer

#### Scenario: Mouldings wider than the frame

- **WHEN** a frame is 4 by 6 inches outside and its moulding is 3 inches wide from the front
- **THEN** there is no answer

#### Scenario: A moulding no wider than its lip

- **WHEN** a frame is 13 by 16 inches outside and its moulding is ¼ inch or 0.1 inch wide from the front, with the ¼ inch lip
- **THEN** there is no answer

### Requirement: An inch length is written to the nearest eighth

The engine SHALL write a length in inches rounded to the nearest eighth, as a whole number followed by a fraction glyph (⅛, ¼, ⅜, ½, ⅝, ¾, ⅞), the glyph alone under one inch, and a whole number with no glyph when the eighths are 0. A size SHALL be written as its two lengths joined by " × " with " in" after them; its centimetre form stays the one-decimal form. The engine SHALL also give the same rounding as a whole number and a count of eighths from 0 to 7, the one its written form uses, so a field that holds the parts and the written length never round apart.

#### Scenario: Lengths in eighths

- **WHEN** 7.5, 0.25, 8.125, 1.25, 10 and 8.04 inches are written
- **THEN** they read "7½", "¼", "8⅛", "1¼", "10" and "8"

#### Scenario: A size in eighths

- **WHEN** the size 7.5 by 9.5 inches is written in eighths
- **THEN** it reads "7½ × 9½ in", and its centimetre form reads "19.1 × 24.1 cm"

#### Scenario: A length as whole inches and eighths

- **WHEN** 16.378, 8.9375, 0.0625 and 10 inches are split into whole inches and eighths
- **THEN** they give 16 and 3, 9 and 0, 0 and 1, and 10 and 0, and each is written as "16⅜", "9", "⅛" and "10"

### Requirement: A typed length is read with fractions

The engine SHALL read a typed length as a whole number, a decimal with a point or a comma, a fraction, a whole number and a fraction separated by a space or a hyphen, or a whole number followed by a fraction glyph. Text that is empty, holds anything else, starts with a minus sign or divides by 0 SHALL give no number.

#### Scenario: Forms of eight and an eighth

- **WHEN** "8 1/8", "8-1/8", "8⅛", "8.125" and " 8.125 " are read
- **THEN** each gives 8.125

#### Scenario: Other forms

- **WHEN** "8,5", "½", "3/4" and "12" are read
- **THEN** they give 8.5, 0.5, 0.75 and 12

#### Scenario: Text that is not a length

- **WHEN** "", "abc", "8 1/0", "-2" and "8 in" are read
- **THEN** each gives no number

### Requirement: A standard frame's measurements are listed

For a catalog frame the engine SHALL give its inside (the frame size), its front opening (the inside less two lips), its outside with the example moulding, the example moulding's width seen from the front (the moulding plus the lip), and, when a pre-cut mat is sold for it, the mat's opening and the print it holds.

#### Scenario: The 8x10

- **WHEN** the measurements of the 8x10 are listed
- **THEN** the inside is 8 × 10 in, the front opening 7½ × 9½ in, the outside 10 × 12 in with a moulding 1¼ in wide from the front, and the mat opening 4½ × 6½ in for a 5x7 print

#### Scenario: A frame with no pre-cut mat

- **WHEN** the measurements of the 4x6 are listed
- **THEN** the inside is 4 × 6 in, the front opening 3½ × 5½ in, the outside 6 × 8 in, and there is no mat

### Requirement: A measurement with no answer says why

For a measurement that gets no answer the engine SHALL say which rule refused it: a number that is not a positive finite number, a moulding no wider than its lip, or mouldings that leave no room for a picture. A measurement that gets an answer SHALL have no reason.

#### Scenario: Mouldings that leave no room

- **WHEN** a frame is 10 by 12 inches outside with a moulding 6 inches wide
- **THEN** the reason is that the mouldings leave no room

#### Scenario: A moulding no wider than the lip

- **WHEN** a frame is 13 by 16 inches outside with a moulding ¼ inch wide and the ¼ inch lip
- **THEN** the reason is that the moulding is no wider than the lip

#### Scenario: A side of 0

- **WHEN** a side measured inside is 0
- **THEN** the reason is a number that is not positive

#### Scenario: A measurement with an answer

- **WHEN** a frame measured inside is 8 by 10 inches
- **THEN** there is no reason

### Requirement: A print and a mat width give the mat opening and the frame size

Given a print size and a mat width in inches, the engine SHALL give the mat opening as the print less the mat's overlap on every side, ¼ inch unless given, and the frame size as that opening plus the mat width on every side. The mat width is the board cut on each side, from the mat's outer edge to its opening. Both sizes SHALL keep the print's orientation.

#### Scenario: An 8x10 print with a 2 inch mat

- **WHEN** an 8 by 10 inch print gets a mat 2 inches wide
- **THEN** the mat opening is 7½ by 9½ inches and the frame size is 11½ by 13½ inches

#### Scenario: A landscape print with a 2 inch mat

- **WHEN** a 10 by 8 inch print gets a mat 2 inches wide
- **THEN** the mat opening is 9½ by 7½ inches and the frame size is 13½ by 11½ inches

#### Scenario: A different overlap

- **WHEN** an 8 by 10 inch print gets a mat 2 inches wide that overlaps it by ⅛ inch on each side
- **THEN** the mat opening is 7¾ by 9¾ inches and the frame size is 11¾ by 13¾ inches

### Requirement: The frame size from a print is matched to a standard size

The engine SHALL match the frame size a print and a mat width give exactly as it matches a frame measured inside: a standard or metric size within ⅜ inch, else a custom size with the nearest standard sizes below and above. It SHALL also match the print itself the same way, so the page can name it.

#### Scenario: The print is named

- **WHEN** an 8 by 10 inch print gets a mat 2 inches wide
- **THEN** the print is the standard 8x10

#### Scenario: A frame size that is standard

- **WHEN** a 5 by 7 inch print gets a mat 1¾ inches wide
- **THEN** the frame size is 8 by 10 inches, the standard 8x10

#### Scenario: An 11x14 print with a 2 inch mat

- **WHEN** an 11 by 14 inch print gets a mat 2 inches wide
- **THEN** the frame size is 14½ by 17½ inches, a custom size with the 12x16 below and the 16x20 above

#### Scenario: An 8x10 print with a 2 inch mat is near-square

- **WHEN** an 8 by 10 inch print gets a mat 2 inches wide
- **THEN** the frame size 11½ by 13½ inches is a custom size with the 8.5x11 below and the 12x16 above, and the squares 10x10 below and 16x16 above

#### Scenario: A landscape frame size

- **WHEN** a 10 by 8 inch print gets a mat 2 inches wide
- **THEN** the frame size is a custom size with the landscape 11x8.5 below and the landscape 16x12 above

#### Scenario: A frame size that is metric

- **WHEN** an 8 by 12 inch print gets a mat 2 inches wide
- **THEN** the frame size is 11½ by 15½ inches, the metric 30 × 40 cm, and no US size is close

### Requirement: A print names the frames sold with a pre-cut mat for it

For a print size the engine SHALL list, in catalog order and in the print's orientation, every catalog frame whose common pre-cut mat holds a print within ⅜ inch of it, or none. This SHALL be the same list a measured mat opening gives for the print it points to.

#### Scenario: An 8x10 print

- **WHEN** the frames sold with a pre-cut mat are asked for an 8 by 10 inch print
- **THEN** the frame is the 11x14

#### Scenario: An 11x14 print

- **WHEN** the frames sold with a pre-cut mat are asked for an 11 by 14 inch print
- **THEN** the frame is the 16x20

#### Scenario: A 16x20 print

- **WHEN** the frames sold with a pre-cut mat are asked for a 16 by 20 inch print
- **THEN** the frames are the 18x24 and the 20x24

#### Scenario: A landscape print's pre-cut frame

- **WHEN** the frames sold with a pre-cut mat are asked for a 10 by 8 inch print
- **THEN** the frame is the landscape 14x11

#### Scenario: A 12x16 print with no pre-cut mat

- **WHEN** the frames sold with a pre-cut mat are asked for a 12 by 16 inch print
- **THEN** no frame is listed

### Requirement: A frame and a mat width give the mat opening and the largest print

Given a frame size and a mat width in inches, the engine SHALL give the mat opening as the frame less the mat width on every side, and the largest print the mat holds as that opening plus the mat's overlap on every side, ¼ inch unless given. Both sizes SHALL keep the frame's orientation.

#### Scenario: An 11x14 frame with a 2 inch mat

- **WHEN** an 11 by 14 inch frame gets a mat 2 inches wide
- **THEN** the mat opening is 7 by 10 inches and the largest print is 7½ by 10½ inches

#### Scenario: A landscape frame with a 2 inch mat

- **WHEN** a 14 by 11 inch frame gets a mat 2 inches wide
- **THEN** the mat opening is 10 by 7 inches and the largest print is 10½ by 7½ inches

### Requirement: The largest print for a frame is matched to a standard size

The engine SHALL match the largest print a frame and a mat width give to a standard or metric size that is at most ⅟₁₆ inch bigger and at most ⅜ inch smaller on each side, else a custom size with the nearest standard sizes below and above. A size more than ⅟₁₆ inch bigger than the largest print SHALL never be its match.

#### Scenario: A print that is standard

- **WHEN** an 8 by 10 inch frame gets a mat 1¾ inches wide
- **THEN** the largest print is 5 by 7 inches, the standard 5x7

#### Scenario: A print between two sizes

- **WHEN** an 11 by 14 inch frame gets a mat 2 inches wide
- **THEN** the largest print, 7½ by 10½ inches, is a custom size with the 5x7 below and the 8.5x11 above

#### Scenario: A landscape print between two sizes

- **WHEN** a 14 by 11 inch frame gets a mat 2 inches wide
- **THEN** the largest print is a custom size with the landscape 7x5 below and the landscape 11x8.5 above

#### Scenario: A standard print a little bigger than the largest print

- **WHEN** an 8 by 10 inch frame gets a mat 1⅞ inches wide
- **THEN** the largest print, 4¾ by 6¾ inches, is a custom size with the 4x6 below and the 5x7 above

#### Scenario: A standard print bigger than a metric frame allows

- **WHEN** a 10 by 15 cm frame gets a mat 0.7 cm wide
- **THEN** the largest print, about 9.9 by 14.9 cm, is a custom size and not the 4x6

### Requirement: A frame given in reverse is matched to a standard size

From a frame, the engine SHALL also match the frame size exactly as it matches a frame measured inside, so the page can name the pre-cut mat that frame is sold with. From a print, the frame match SHALL be the frame size's match.

#### Scenario: A frame sold with a pre-cut mat

- **WHEN** an 11 by 14 inch frame gets a mat 2 inches wide
- **THEN** the frame is the standard 11x14, whose pre-cut mat holds an 8x10 print

#### Scenario: A frame usually sold without a mat

- **WHEN** an 8.5 by 11 inch frame gets a mat 1½ inches wide
- **THEN** the frame is the standard 8.5x11, which has no pre-cut mat

#### Scenario: A custom frame

- **WHEN** a 9 by 12 inch frame gets a mat 2 inches wide
- **THEN** the frame is a custom size

### Requirement: A frame and a print give the mat border on each side

Given a frame size and a print size in inches, the engine SHALL give the mat border at the sides as (frame width − print width + 2 × overlap) ÷ 2 and at the top and bottom as (frame height − print height + 2 × overlap) ÷ 2, with the overlap ¼ inch unless given. A border of 0 or less SHALL be given as computed: the print's opening does not fit that frame.

#### Scenario: An 8x10 print in an 11x14 frame

- **WHEN** the borders are asked for an 8 by 10 inch print in an 11 by 14 inch frame
- **THEN** they are 1¾ inches at the sides and 2¼ inches at the top and bottom

#### Scenario: An 8x10 print in a 16x16 frame

- **WHEN** the borders are asked for an 8 by 10 inch print in a 16 by 16 inch frame
- **THEN** they are 4¼ inches at the sides and 3¼ inches at the top and bottom

#### Scenario: A 5x7 print in an 11x14 frame

- **WHEN** the borders are asked for a 5 by 7 inch print in an 11 by 14 inch frame
- **THEN** they are 3¼ inches at the sides and 3¾ inches at the top and bottom

#### Scenario: A landscape print in a landscape frame

- **WHEN** the borders are asked for a 10 by 8 inch print in a 14 by 11 inch frame
- **THEN** they are 2¼ inches at the sides and 1¾ inches at the top and bottom

#### Scenario: A print too big for the frame

- **WHEN** the borders are asked for an 8 by 10 inch print in a 5 by 7 inch frame
- **THEN** they are −1¼ inches at the sides and at the top and bottom

### Requirement: The calculator offers four mat widths and starts at 2 inches

The engine SHALL give the mat widths the calculator offers as presets, 1½, 2, 2½ and 3 inches, and the width it starts with, 2 inches.

#### Scenario: The presets and the default

- **WHEN** the calculator's mat widths are asked for
- **THEN** the presets are 1½, 2, 2½ and 3 inches and the default is 2 inches

### Requirement: A mat question that gives no size says why

The engine SHALL give no answer, and SHALL say which rule refused it, when a print or frame side, a mat width or an overlap is not a positive finite number, when the mat width is no wider than the overlap, or when the mat or the overlap leaves no opening. A question that gets an answer SHALL have no reason.

#### Scenario: A number that is not positive

- **WHEN** a print side, a frame side, a mat width or an overlap is 0, negative or not a number
- **THEN** there is no answer, and the reason is a number that is not positive

#### Scenario: A mat as wide as the frame

- **WHEN** a 4 by 6 inch frame gets a mat 2 inches wide, or 3 inches wide
- **THEN** there is no answer, and the reason is that the mat leaves no room

#### Scenario: An overlap as wide as the print

- **WHEN** a ½ by 6 inch print gets a mat 2 inches wide with the ¼ inch overlap
- **THEN** there is no answer, and the reason is that the mat leaves no room

#### Scenario: A mat no wider than its overlap

- **WHEN** an 8 by 10 inch print gets a mat 0.1 inch or ¼ inch wide, or an 11 by 14 inch frame gets a mat 0.2 inch wide, each with the ¼ inch overlap
- **THEN** there is no answer, and the reason is that the mat is too narrow

#### Scenario: A mat just wider than its overlap

- **WHEN** an 8 by 10 inch print gets a mat ⅜ inch wide with the ¼ inch overlap
- **THEN** there is no reason, and the frame is 8¼ by 10¼ inches

#### Scenario: A question with an answer

- **WHEN** an 8 by 10 inch print gets a mat 2 inches wide
- **THEN** there is no reason

### Requirement: The engine names the frame sold for a diploma

The engine SHALL give the usual US diploma size, 8½ by 11 inches, and the frame sold for it with a mat cut for that size, 11 by 14 inches, as checked against retail listings. A mat question whose print is the diploma size SHALL list that frame among the frames sold with a pre-cut mat for it, in catalog order; the pre-cut lookup that F4 uses SHALL NOT change.

#### Scenario: The diploma and its frame

- **WHEN** the diploma size and its frame are asked for
- **THEN** the diploma is 8½ by 11 inches and the frame is 11 by 14 inches, a catalog frame

#### Scenario: The border a diploma frame gives

- **WHEN** the mat borders are asked for the diploma in its frame
- **THEN** they are 1½ inches at the sides and 1¾ inches at the top and bottom, and the mat opening is 8 by 10½ inches

#### Scenario: A diploma-size print in the mat calculator

- **WHEN** an 8½ by 11 inch print gets a mat 1½ inches wide, or 2 inches wide
- **THEN** the frames sold with a pre-cut mat for it are the 11x14 and the 12x16, in that order; with 1½ inches the frame is 11 by 13½ inches, a custom size

#### Scenario: A diploma-size print that gets the diploma frame

- **WHEN** an 8½ by 11 inch print gets a mat 1⅝ inches wide
- **THEN** the frame is 11¼ by 13¾ inches, matched to the standard 11x14, and the frames sold with a pre-cut mat for it are the 11x14 and the 12x16

#### Scenario: F4's mat answer is unchanged

- **WHEN** F4 is given an 8 by 10½ inch mat opening
- **THEN** the frames sold with that mat are the 12x16 only, as before

### Requirement: The poster frame picker offers ten poster sizes

The engine SHALL list the poster sizes the poster frame picker offers, in this order, each upright and with a short use: the US sizes 11x17, 12x18, 16x20, 18x24, 20x30, 24x36 and 27x40, then A3 (297 × 420 mm), A2 (420 × 594 mm) and A1 (594 × 841 mm) from their millimetre sizes. Every US poster size SHALL be a catalog frame size.

#### Scenario: The poster list

- **WHEN** the poster sizes are read
- **THEN** they are 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 27x40, A3, A2 and A1 in that order, each with a use

#### Scenario: The poster use lines

- **WHEN** the poster sizes' uses are read
- **THEN** they are, in order: "Small posters and flyers", "Posters and photo enlargements", "Art prints and small posters", "Medium posters and art prints", "Large photo prints and posters", "Large posters", "Movie posters", "Small metric posters", "Medium metric posters" and "Large metric posters"

#### Scenario: The US poster sizes are catalog sizes

- **WHEN** each US poster size is looked up in the frame catalog
- **THEN** it is found, at the same width and height

#### Scenario: The A-series posters from their millimetre sizes

- **WHEN** A3, A2 and A1 are written in centimetres as the actual size viewer writes them
- **THEN** they are 29.7 × 42.0 cm, 42.0 × 59.4 cm and 59.4 × 84.1 cm, from 297 × 420 mm, 420 × 594 mm and 594 × 841 mm

### Requirement: A poster without a mat takes a frame of its own size

For a poster size in inches the engine SHALL give the frame it takes without a mat as the poster's own size, matched exactly as a frame measured inside: a standard or metric size within ⅜ inch, else a custom size with the nearest standard sizes below and above, in the poster's orientation.

#### Scenario: A 24x36 poster without a mat

- **WHEN** the frame without a mat is asked for a 24 by 36 inch poster
- **THEN** it is the standard 24x36 frame

#### Scenario: An A3 poster without a mat

- **WHEN** the frame without a mat is asked for an A3 poster
- **THEN** it is the metric A3 frame

#### Scenario: An A2 poster without a mat

- **WHEN** the frame without a mat is asked for an A2 poster
- **THEN** it is a custom size with the 16x20 below and the 18x24 above

#### Scenario: A landscape poster without a mat

- **WHEN** the frame without a mat is asked for a 17 by 11 inch poster
- **THEN** it is the standard landscape 17x11 frame

#### Scenario: A typed poster size between standard sizes

- **WHEN** the frame without a mat is asked for a 13 by 19 inch poster
- **THEN** it is a custom size with the 12x18 below and the 16x20 above

### Requirement: A poster near A2 or A1 is named that A-series frame

When a poster's own size matches no standard or metric frame and is within ⅜ inch of A2 (420 × 594 mm) or A1 (594 × 841 mm) on each side, the engine SHALL also name that A-series frame, in the poster's orientation, beside the custom answer. This SHALL NOT change what a measured frame or a mat question matches.

#### Scenario: An A2 poster names the A2 frame

- **WHEN** the frame without a mat is asked for an A2 poster
- **THEN** the A2 frame is named, and the answer stays custom with the 16x20 below and the 18x24 above

#### Scenario: An A1 poster names the A1 frame

- **WHEN** the frame without a mat is asked for an A1 poster
- **THEN** the A1 frame is named, and the answer stays custom with the 20x30 below and the 24x36 above

#### Scenario: A typed poster size near A2

- **WHEN** the frame without a mat is asked for a 16.4 by 23.3 inch poster
- **THEN** the A2 frame is named

#### Scenario: A standard or metric poster names no A-series frame

- **WHEN** the frame without a mat is asked for a 24 by 36 inch poster or an A3 poster
- **THEN** no A2 or A1 frame is named

#### Scenario: Measuring near A2 is unchanged

- **WHEN** an inside measurement of 16½ by 23⅜ inches is matched
- **THEN** it is a custom size, as before

### Requirement: A poster with a mat names the standard frames that hold it

For a poster size the engine SHALL list, smallest area first (catalog order on a tie) and in the poster's orientation, every catalog frame sold with a pre-cut mat for it, the diploma pairing included, and every catalog frame whose mat border is within the border range on every side. A square frame not sold pre-cut for it SHALL be considered only for a square poster (sides within ⅜ inch). Each frame SHALL come with its two borders and whether its mat is sold pre-cut.

#### Scenario: An 11x17 poster with a mat

- **WHEN** the frames with a mat are asked for an 11 by 17 inch poster
- **THEN** they are the 12x18 with a pre-cut mat and borders of ¾ and ¾ inch, the 16x20 with 2¾ and 1¾ inches, and the 18x24 with 3¾ and 3¾ inches

#### Scenario: A 16x20 poster with a mat

- **WHEN** the frames with a mat are asked for a 16 by 20 inch poster
- **THEN** they are the 18x24 with a pre-cut mat and borders of 1¼ and 2¼ inches, and the 20x24 with a pre-cut mat and borders of 2¼ and 2¼ inches

#### Scenario: An 18x24 poster with a mat

- **WHEN** the frames with a mat are asked for an 18 by 24 inch poster
- **THEN** the only frame is the 20x30, not pre-cut, with borders of 1¼ and 3¼ inches

#### Scenario: A 24x36 poster with a mat

- **WHEN** the frames with a mat are asked for a 24 by 36 inch poster
- **THEN** the only frame is the 27x40, not pre-cut, with borders of 1¾ and 2¼ inches

#### Scenario: A 27x40 poster with a mat

- **WHEN** the frames with a mat are asked for a 27 by 40 inch poster
- **THEN** no frame is listed

#### Scenario: An A2 poster with a mat

- **WHEN** the frames with a mat are asked for an A2 poster
- **THEN** the only frame is the 20x30, with borders that write as 2 and 3½ inches to the nearest eighth

#### Scenario: A landscape poster with a mat

- **WHEN** the frames with a mat are asked for a 17 by 11 inch poster
- **THEN** they are the landscape 18x12, 20x16 and 24x18, with the borders of the upright case turned

#### Scenario: A non-square poster leaves out square frames

- **WHEN** the frames with a mat are asked for a 13 by 14 inch poster
- **THEN** the only frame is the 16x20, with borders of 1¾ and 3¼ inches, and the 16x16 is not listed

#### Scenario: A square poster with a mat

- **WHEN** the frames with a mat are asked for a 12 by 12 inch poster
- **THEN** the only frame is the 16x16, with a pre-cut mat and borders of 2¼ and 2¼ inches

#### Scenario: Poster frames smallest first

- **WHEN** the frames with a mat are asked for a 10 by 10 inch poster
- **THEN** they are the 12x12 (1¼ and 1¼ inches), the 12x16 (1¼ and 3¼ inches) and the 16x16 (3¼ and 3¼ inches), in that order

#### Scenario: A near-square poster keeps its pre-cut square frames

- **WHEN** the frames with a mat are asked for a 7.7 by 8.3 inch poster
- **THEN** they are the 10x10 and the 12x12, both sold with a pre-cut mat, then the 11x14

#### Scenario: A diploma-size poster

- **WHEN** the frames with a mat are asked for an 8½ by 11 inch poster
- **THEN** the 11x14 and the 12x16 are both marked as sold with a pre-cut mat, as the frame and mat calculator names them

### Requirement: A pre-cut frame's borders are those of the mat as sold

For a frame sold with a pre-cut mat for a poster, the engine SHALL give the borders of that mat as sold: the frame with the print the mat is cut for (its catalog pairing, or the diploma for the diploma frame), not the poster's own size, which may differ by up to ⅜ inch.

#### Scenario: A poster a little larger than its pre-cut mat

- **WHEN** the frames with a mat are asked for an 11.3 by 17.3 inch poster
- **THEN** the 12x18 is listed as pre-cut with borders of ¾ and ¾ inch, the borders of its 11x17 mat

### Requirement: A poster with no standard frame for a mat gets the frame for a 2 inch mat

When no catalog frame holds a poster with a mat, the engine SHALL give the frame size a 2 inch mat needs, as the frame and mat calculator gives it from the print: the poster less the overlap on every side, plus 2 inches on every side, in the poster's orientation. A poster that has a standard frame with a mat SHALL get no such size.

#### Scenario: A 27x40 poster's custom frame

- **WHEN** the frames with a mat are asked for a 27 by 40 inch poster
- **THEN** the frame for a 2 inch mat is 30½ by 43½ inches

#### Scenario: A landscape 40x27 poster's custom frame

- **WHEN** the frames with a mat are asked for a 40 by 27 inch poster
- **THEN** the frame for a 2 inch mat is 43½ by 30½ inches

#### Scenario: A poster with a standard frame gets no custom frame

- **WHEN** the frames with a mat are asked for a 24 by 36 inch poster
- **THEN** no custom frame size is given

### Requirement: A mat border on a poster frame is 1 to 4 inches

The engine SHALL give the border range the poster frame picker accepts for a frame that is not sold with a pre-cut mat: at least 1 inch and at most 4 inches on every side, ends included. A frame sold with a pre-cut mat for the poster SHALL be listed whatever its borders.

#### Scenario: The poster border range

- **WHEN** the border range is read
- **THEN** it is 1 inch to 4 inches

#### Scenario: A poster border just outside the range

- **WHEN** the frames with a mat are asked for a 12 by 18 inch poster
- **THEN** the 20x24, with borders of 4¼ and 3¼ inches, is not listed, and the 16x20 and 18x24 are

#### Scenario: A pre-cut poster frame with a narrow border

- **WHEN** the frames with a mat are asked for an 11 by 17 inch poster
- **THEN** the 12x18 is listed, with borders of ¾ inch, because its mat is sold pre-cut

### Requirement: A poster size that is not a positive number gets no answer

The engine SHALL give no frame, with or without a mat, for a poster size whose width or height is zero, negative or not a finite number.

#### Scenario: A poster with a zero width

- **WHEN** the frames are asked for a 0 by 17 inch poster
- **THEN** there is no answer

#### Scenario: A poster height that is not a number

- **WHEN** the frames are asked for a poster whose height is not a number
- **THEN** there is no answer

### Requirement: A mockup offers the catalog sizes and three A-series sizes in the artwork's orientation

For an artwork given in pixels the engine SHALL list the sizes a mockup offers: the catalog frame sizes and A3, A2 and A1 from the poster sizes, turned to the artwork's orientation, catalog sizes first in catalog order. An artwork whose shorter side is at least √(20/24), about 91.3%, of its longer side SHALL count as square and get the square catalog sizes only: from that shape on a square frame cuts less than 20x24, the squarest catalog rectangle.

#### Scenario: A portrait artwork

- **WHEN** the sizes are listed for a 2000 by 3000 pixel artwork
- **THEN** they are 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x16, 12x18, 16x20, 18x24, 20x24, 20x30, 24x36, 27x40, A3, A2 and A1, in that order, all portrait

#### Scenario: A landscape artwork

- **WHEN** the sizes are listed for a 3000 by 2000 pixel artwork
- **THEN** they are the same seventeen sizes turned, starting 6x4, 7x5, 10x8, and ending with A1 at 33.1 by 23.4 inches

#### Scenario: A square artwork

- **WHEN** the sizes are listed for a 2000 by 2000 pixel artwork
- **THEN** they are 8x8, 10x10, 12x12, 16x16 and 20x20

#### Scenario: A nearly square artwork counts as square

- **WHEN** the sizes are listed for a 1000 by 1050 pixel artwork
- **THEN** they are the five square sizes, because 1000 is within 5% of 1050

#### Scenario: An artwork 6% off square counts as square

- **WHEN** the sizes are listed for a 1800 by 1910 pixel artwork
- **THEN** they are the five square sizes, so it opens on 20x20, which cuts 5.8%, not on 20x24, which cuts 11.6%

#### Scenario: An artwork 9% off square stays a rectangle

- **WHEN** the sizes are listed for a 1000 by 1100 pixel artwork
- **THEN** they are the portrait sizes, so it opens on 20x24, which cuts 8.3%; a square frame would cut 9.1%

### Requirement: Each mockup size says how much of the artwork it cuts

The artwork SHALL fill the opening edge to edge without stretching, so an opening of another shape cuts part of it. For each offered size the engine SHALL give the share of the artwork that is cut, from 0 to 1, as 1 minus the smaller of the two width-to-height ratios divided by the larger, for the opening without a mat and for the opening with a mat.

#### Scenario: A 2:3 artwork without a mat

- **WHEN** the cut is asked for a 2000 by 3000 pixel artwork without a mat
- **THEN** 4x6, 12x18, 20x30 and 24x36 cut nothing, 27x40 cuts 1.2%, 11x17 2.9%, A3 and A2 5.7%, A1 5.6%, 16x20 16.7% and 20x24 20%, each to one decimal

#### Scenario: A 3:4 artwork with a mat

- **WHEN** the cut is asked for a 3000 by 4000 pixel artwork with a mat
- **THEN** 12x16 cuts 1.6%, 16x20 3.6% and 18x24 5.6%, each to one decimal

### Requirement: A mockup opens on the size that cuts least

For an artwork and a mat choice the engine SHALL name the size the mockup opens on: the offered size that cuts least. Sizes whose cut is within 1 percentage point of the least SHALL count as tied, and the tied size with the largest area SHALL win.

#### Scenario: A 2:3 artwork opens on 24x36

- **WHEN** the opening size is asked for a 2000 by 3000 pixel artwork without a mat
- **THEN** it is 24x36, the largest of 4x6, 12x18, 20x30 and 24x36, which cut nothing; 27x40 at 1.2% is not tied

#### Scenario: A 3:4 artwork opens on 18x24

- **WHEN** the opening size is asked for a 3000 by 4000 pixel artwork without a mat
- **THEN** it is 18x24

#### Scenario: An A-series artwork opens on A1

- **WHEN** the opening size is asked for a 2480 by 3508 pixel artwork without a mat
- **THEN** it is A1, the largest of A3, A2 and A1, which all cut less than 1%

#### Scenario: A 2:3 artwork with a mat opens on 24x36

- **WHEN** the opening size is asked for a 2000 by 3000 pixel artwork with a mat
- **THEN** it is 24x36, which cuts 0.8%, larger than A1 at 0.1%, both within 1 point of the least

#### Scenario: A 3:4 artwork with a mat opens on 12x16

- **WHEN** the opening size is asked for a 3000 by 4000 pixel artwork with a mat
- **THEN** it is 12x16, which cuts 1.6%; 16x20 at 3.6% is not tied

#### Scenario: A square artwork opens on 20x20

- **WHEN** the opening size is asked for a 2000 by 2000 pixel artwork without a mat
- **THEN** it is 20x20

### Requirement: The opening a mockup artwork fills is the frame or its mat opening

Without a mat the opening SHALL be the frame size. With a mat, a frame sold with a pre-cut mat SHALL use that mat: the opening is the mat's print size less the ¼ inch overlap on each side. A frame with no pre-cut mat SHALL get a 2 inch mat on every side. A size with no room for a 2 inch mat SHALL stay in the sizes offered with a mat, with no opening and no cut, and a mockup SHALL never open on it.

#### Scenario: A pre-cut 16x20

- **WHEN** the opening is asked for a 16x20 frame with a mat
- **THEN** it is 10½ by 13½ inches, from the 11x14 pre-cut mat

#### Scenario: A 20x30 with no pre-cut mat

- **WHEN** the opening is asked for a 20x30 frame with a mat
- **THEN** it is 16 by 26 inches

#### Scenario: An A2 with a mat

- **WHEN** the opening is asked for an A2 frame with a mat
- **THEN** it is 4 inches less than 420 by 594 mm on each axis, 12.5 by 19.4 inches to one decimal

#### Scenario: A 4x6 with a mat has no opening

- **WHEN** the sizes are listed for a 2000 by 3000 pixel artwork with a mat
- **THEN** 4x6 is listed first with no opening and no cut, and the other sixteen each have an opening and a cut

#### Scenario: Without a mat the opening is the frame

- **WHEN** the opening is asked for a 24x36 frame without a mat
- **THEN** it is 24 by 36 inches

### Requirement: The visible part of a mockup artwork is centred and follows a focus point

For an artwork and an opening the engine SHALL give the part of the artwork that shows, in pixels, with the opening's shape and as large as the artwork allows. It SHALL be centred by default. A focus point from 0 to 1 SHALL slide it along the side that is cut, 0 at the left or top edge and 1 at the right or bottom edge, and the part SHALL never leave the artwork.

#### Scenario: A 2:3 artwork in a 16x20, centred

- **WHEN** the visible part is asked for a 2000 by 3000 pixel artwork in a 16 by 20 inch opening
- **THEN** it is 2000 by 2500 pixels with its top edge at 250

#### Scenario: The focus point moves it

- **WHEN** the same part is asked with the focus at 0, and then at 1
- **THEN** its top edge is at 0, and then at 500

#### Scenario: A 3:4 artwork in a 16x20

- **WHEN** the visible part is asked for a 3000 by 4000 pixel artwork in a 16 by 20 inch opening
- **THEN** it is 3000 by 3750 pixels with its top edge at 125

#### Scenario: A focus point outside 0 to 1 is held at the edge

- **WHEN** the visible part of the 2000 by 3000 pixel artwork in a 16 by 20 inch opening is asked with the focus at 1.5
- **THEN** its top edge is at 500, as at 1

#### Scenario: An artwork of the opening's shape is not cut

- **WHEN** the visible part is asked for a 2000 by 3000 pixel artwork in a 24 by 36 inch opening
- **THEN** it is the whole artwork, 2000 by 3000 pixels from 0, 0, whatever the focus

### Requirement: A mockup frame hangs at true scale on the sample wall

The engine SHALL place a mockup frame, with its moulding, on the sample wall 144 inches wide and 96 high, centred across it, by one of two rules: above the sofa, its outside bottom edge 8 inches over the 34 inch sofa back, as on the frame size chart; or on a plain wall, its centre 57 inches above the floor.

#### Scenario: A 24x36 above the sofa

- **WHEN** a 24x36 frame is placed above the sofa
- **THEN** its outside is 26 by 38 inches, its left edge at 59, its bottom edge at 42 and its top edge at 80 inches

#### Scenario: A 24x36 on a plain wall

- **WHEN** a 24x36 frame is placed on the plain wall
- **THEN** its outside bottom edge is at 38 and its top edge at 76 inches, its left edge at 59

#### Scenario: The largest frame fits the wall

- **WHEN** a 27x40 frame, portrait and then landscape, is placed by either rule
- **THEN** its outside lies inside the 144 by 96 inch wall

### Requirement: A mockup has a whole-wall view and a close-up

The engine SHALL give two views of the wall in inches: the whole wall, and a close-up of the frame whose outside is widened on every side by a quarter of the outside's longer side. The close-up SHALL lie inside the wall for every offered size, either rule and either orientation.

#### Scenario: The whole wall

- **WHEN** the whole-wall view is asked
- **THEN** it is 144 by 96 inches from the wall's bottom left corner

#### Scenario: A 24x36 close-up above the sofa

- **WHEN** the close-up is asked for a 24x36 frame above the sofa
- **THEN** it is 45 by 57 inches, its left edge at 49.5 and its bottom edge at 32.5 inches

### Requirement: A saved mockup is 2400 pixels on its longer side

The engine SHALL give the pixel size of a saved mockup from its view: the view's longer side becomes 2400 pixels and the other side is scaled to match, rounded to a whole pixel. A view whose width or height is not a positive finite number SHALL get no size.

#### Scenario: The whole wall saved

- **WHEN** the pixel size is asked for the whole-wall view
- **THEN** it is 2400 by 1600 pixels

#### Scenario: A 24x36 close-up saved

- **WHEN** the pixel size is asked for the 45 by 57 inch close-up
- **THEN** it is 1895 by 2400 pixels

#### Scenario: A view that is not a positive size

- **WHEN** the pixel size is asked for a view whose width is 0, or whose height is negative, NaN or Infinity
- **THEN** there is no answer

### Requirement: A key press moves a mockup artwork by a fixed step

The engine SHALL hold two key steps, ¼ inch for an arrow key and 1 inch with Shift. For an artwork, an opening and a step in inches it SHALL give the change in focus point that moves the artwork by that step along the cut side: the step divided by how far the artwork, scaled to fill the opening, reaches past the opening on that side. An artwork that is not cut SHALL get no change.

#### Scenario: Arrow and Shift + arrow on a 2:3 artwork in a 16x20

- **WHEN** the focus change is asked for a 2000 by 3000 pixel artwork in a 16 by 20 inch opening, for ¼ inch and then for 1 inch
- **THEN** it is 0.0625 and then 0.25, because the filled artwork is 16 by 24 inches and reaches 4 inches past the opening

#### Scenario: An artwork that is not cut does not move

- **WHEN** the focus change is asked for a 2000 by 3000 pixel artwork in a 24 by 36 inch opening
- **THEN** it is 0

### Requirement: An artwork size that is not a positive number gets no mockup answer

An artwork whose width or height in pixels is not a positive finite number SHALL get no sizes, no opening size, no visible part and no focus change.

#### Scenario: A zero width

- **WHEN** the sizes are asked for a 0 by 3000 pixel artwork
- **THEN** there is no answer

#### Scenario: A negative side, NaN and Infinity

- **WHEN** the sizes are asked for a -2000 by 3000, a 2000 by NaN and a 2000 by Infinity pixel artwork
- **THEN** there is no answer for any of them

### Requirement: The poster size chart lists US and A-series poster sizes

The engine SHALL list the poster size chart's sizes, upright, each with a short use: eleven US sizes from 8.5x11 to 36x48, then A4 to A0 from their millimetre sizes (ISO 216). A size the engine already holds elsewhere SHALL have the same width and height here, and the poster frame picker's sizes and the frame catalog SHALL NOT change.

#### Scenario: The chart's poster list

- **WHEN** the chart's poster sizes are read
- **THEN** they are 8.5x11, 11x17, 12x18, 16x20, 18x24, 20x30, 24x30, 24x36, 27x40, 30x40, 36x48, A4, A3, A2, A1 and A0 in that order, the first eleven in the US group and the last five in the A-series group, each with a use

#### Scenario: The chart's use lines

- **WHEN** the chart's poster sizes' uses are read
- **THEN** they are, in order: "Flyers and letter-size prints", "Event posters and tabloid prints", "Small wall posters", "Art and photo posters", "Medium wall posters", "Large photo posters", "Large art posters", "The standard large poster", "Movie theater posters", "Extra-large wall posters", "Trade show and research posters", "Flyers and small metric prints", "Metric event posters", "Medium metric wall posters", "Large metric wall posters" and "Metric research and display posters"

#### Scenario: The chart's use lines are its own

- **WHEN** the chart's use lines are compared with the poster frame picker's and the frame catalog's use lines
- **THEN** no line appears in both lists

#### Scenario: Shared sizes have one value

- **WHEN** 8.5x11, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36 and 27x40 are looked up in the frame catalog, A4 and A3 in the actual size viewer's sizes, and A2 and A1 in the poster frame picker's A-series frames
- **THEN** each is found at the same width and height as in the chart's list

#### Scenario: The A-series sizes from their millimetre sizes

- **WHEN** A4, A3, A2, A1 and A0 are written in the centimetre form, and in inches as the actual size viewer writes them
- **THEN** they are 21 × 29.7 cm, 29.7 × 42 cm, 42 × 59.4 cm, 59.4 × 84.1 cm and 84.1 × 118.9 cm, and 8.3 × 11.7 in, 11.7 × 16.5 in, 16.5 × 23.4 in, 23.4 × 33.1 in and 33.1 × 46.8 in

#### Scenario: The sizes past the catalog

- **WHEN** 24x30, 30x40 and 36x48 are written in the inch and centimetre forms
- **THEN** the results are `24 × 30 in` and `61 × 76.2 cm`, `30 × 40 in` and `76.2 × 101.6 cm`, `36 × 48 in` and `91.4 × 121.9 cm`, and none of the three is a catalog frame size

#### Scenario: The other lists do not change

- **WHEN** the poster frame picker's sizes and the frame catalog are read after the chart's list is added
- **THEN** the picker still offers its ten sizes and the catalog its nineteen sizes, each with the same id, width and height in the same order

### Requirement: A size at a print resolution gives its pixel size

The engine SHALL give the pixel width and height of a size in inches at a resolution in dots per inch, each the length times the resolution rounded to the nearest whole pixel, half up.

#### Scenario: US poster sizes at 300 DPI

- **WHEN** 11x17, 18x24, 24x30, 24x36, 30x40 and 36x48 are given at 300 DPI
- **THEN** their pixel sizes are 3300 × 5100, 5400 × 7200, 7200 × 9000, 7200 × 10800, 9000 × 12000 and 10800 × 14400

#### Scenario: A-series sizes at 300 DPI

- **WHEN** A4, A3, A2, A1 and A0 are given at 300 DPI
- **THEN** their pixel sizes are 2480 × 3508, 3508 × 4961, 4961 × 7016, 7016 × 9933 and 9933 × 14043

#### Scenario: A lower resolution

- **WHEN** 24x36 and A1 are given at 150 DPI
- **THEN** their pixel sizes are 3600 × 5400 and 3508 × 4967

#### Scenario: A turned size in pixels

- **WHEN** the landscape size 36x24 is given at 300 DPI
- **THEN** its pixel size is 10800 × 7200

#### Scenario: A binary half rounds up

- **WHEN** 1.13 × 1.13 in is given at 150 DPI, where each side is exactly 169.5 px
- **THEN** its pixel size is 170 × 170

### Requirement: The poster size chart says when and against what it was checked

The engine SHALL expose the date the chart's poster sizes were last checked and the sources they were checked against, so a page can show both.

#### Scenario: The chart's check record

- **WHEN** the chart's check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named sources with a URL, one of them for the A-series sizes

### Requirement: One to three posters hang together on the wall scene

The engine SHALL describe, in inches, one to three posters hung unframed at true scale beside one wall scene reference, each by the wall scene's rule (above the sofa, bottom edge 8 inches above its back; beside a person or a door, centre 57 inches above the floor), all centred on the wall scene frame's vertical line, largest area first. The existing wall scene SHALL NOT change.

#### Scenario: 18x24 and 24x36 above the sofa

- **WHEN** the scene is built for 18x24 and 24x36 above the sofa
- **THEN** 24x36 comes first, both bottom edges are 42 inches above the floor, the top edges are 78 and 66 inches, and both are centred on the sofa's centre line

#### Scenario: 18x24 and 24x36 beside a person

- **WHEN** the scene is built for 18x24 and 24x36 beside the person
- **THEN** 24x36 spans 39 to 75 inches above the floor and 18x24 spans 45 to 69 inches, both centred 10 inches right of the scene's centre line

#### Scenario: Three posters beside the door

- **WHEN** the scene is built for 11x17, 18x24 and 24x36 beside the door
- **THEN** it holds three posters, 24x36, 18x24 and 11x17 in that order, each centred 57 inches above the floor

#### Scenario: Every chart size fits the wall

- **WHEN** the scene is built for every chart size in either orientation, alone and with each other chart size in the same orientation, beside each reference
- **THEN** every poster stays between the floor and the top of the 96 inch wall, and beside a person or a door no poster overlaps the reference

#### Scenario: The wall scene for one frame is unchanged

- **WHEN** the wall scene is built for a 16x20 frame and the sofa after this change
- **THEN** the frame's outside bottom edge is still 42 inches above the floor and its outside top edge 64 inches

### Requirement: Compared posters say how much bigger each one is

The engine SHALL compare two or three poster sizes that all face the same way (none landscape, or none portrait; a square size goes with either): smallest area first, each with its area as a multiple of the smallest one's, rounded to one decimal, and its width and height minus the smallest one's, in inches (negative when it is narrower or shorter).

#### Scenario: 18x24 and 24x36

- **WHEN** 24x36 and 18x24 are compared
- **THEN** 18x24 comes first at 1 times, and 24x36 is 2 times the area, 6 inches wider and 12 inches taller

#### Scenario: Three posters compared

- **WHEN** 11x17, 18x24 and 24x36 are compared
- **THEN** they come in that order at 1, 2.3 and 4.6 times the area

#### Scenario: A US size and an A-series size

- **WHEN** 18x24 and A2 are compared
- **THEN** A2 comes first, and 18x24 is 1.1 times its area, about 1.5 inches wider and 0.6 inches taller

#### Scenario: A wider size that is shorter

- **WHEN** 8.5x11 and A4 are compared
- **THEN** 8.5x11 comes first, and A4 is 1 times its area, narrower by about 0.2 inches and taller by about 0.7 inches

### Requirement: A size or resolution that is not a positive number gets no pixel or comparison answer

The engine SHALL give no pixel size for a size or a resolution that is not a positive number, SHALL give no wall scene for none or more than three posters or for a poster size that is not positive, and SHALL give no comparison for fewer than two or more than three sizes, for a size that is not positive, or for a portrait size with a landscape one.

#### Scenario: No pixel size

- **WHEN** a pixel size is asked for 0 by 36 inches at 300 DPI, for 24x36 at 0 DPI, or for 24x36 at a `NaN` resolution
- **THEN** there is no answer

#### Scenario: No scene

- **WHEN** the scene is built for no posters, for four posters, or for a poster with a negative width
- **THEN** there is no scene

#### Scenario: No comparison

- **WHEN** one size, four sizes, 24x36 and a size with a `NaN` height, or 18x24 and 24x18 are compared
- **THEN** there is no comparison

### Requirement: The poster board chart lists poster, foam and tri-fold boards

The engine SHALL list the poster board chart's boards, each with a kind and a short use: poster board 22x28 and 14x22, foam board 16x20, 20x30, 24x36 and 30x40, tri-fold board 48x36 and 40x28, in that order. A flat board SHALL be stored upright; a tri-fold SHALL be stored open and named width first, its width the open width. A size the engine already holds elsewhere SHALL have the same width and height here, and the frame catalog and the poster size chart SHALL NOT change.

#### Scenario: The chart's board list

- **WHEN** the chart's boards are read
- **THEN** they are 22x28 and 14x22 of kind poster board, 16x20, 20x30, 24x36 and 30x40 of kind foam board, and 48x36 and 40x28 of kind tri-fold board, in that order, each with a use

#### Scenario: The board chart's use lines

- **WHEN** the chart's boards' uses are read
- **THEN** they are, in order: "The standard poster board for school and event posters", "Half-size poster board for signs and small charts", "Small foam board for signs and photo mounts", "Foam board for signs and mounted prints", "Foam board for mounted posters", "Large foam board for signs and displays", "The standard tri-fold for science fairs" and "Smaller tri-fold for classroom projects"

#### Scenario: Flat boards upright, tri-folds open

- **WHEN** the boards are written in the inch and centimetre forms
- **THEN** 22x28 is `22 × 28 in` and `55.9 × 71.1 cm`, 14x22 is `14 × 22 in` and `35.6 × 55.9 cm`, 16x20 is `16 × 20 in` and `40.6 × 50.8 cm`, 20x30 is `20 × 30 in` and `50.8 × 76.2 cm`, 24x36 is `24 × 36 in` and `61 × 91.4 cm`, 30x40 is `30 × 40 in` and `76.2 × 101.6 cm`, 48x36 is `48 × 36 in` and `121.9 × 91.4 cm`, and 40x28 is `40 × 28 in` and `101.6 × 71.1 cm`

#### Scenario: Boards held in other lists have one value

- **WHEN** 16x20, 20x30 and 24x36 are looked up in the frame catalog and 30x40 in the poster size chart
- **THEN** each is found at the same width and height as in the board list

#### Scenario: The frame catalog and the poster chart do not change

- **WHEN** the frame catalog and the poster size chart are read after the board list is added
- **THEN** the catalog still holds its nineteen sizes and the chart its sixteen, each with the same id, width and height in the same order, and neither holds 22x28 or 14x22

### Requirement: A tri-fold board has three panels and folds to half its width

The engine SHALL give a tri-fold board's three panel widths, left to right, as a quarter, a half and a quarter of its open width, each the board's full height, and its folded size as half its open width by its height. A flat board SHALL have one panel, the whole board, and no folded size.

#### Scenario: The standard tri-fold

- **WHEN** the 48x36 tri-fold's panels and folded size are read
- **THEN** its panels are 12, 24 and 12 in wide and 36 in tall, its fold lines are 12 and 36 in from its left edge, and it folds to 24 × 36 in

#### Scenario: The smaller tri-fold

- **WHEN** the 40x28 tri-fold's panels and folded size are read
- **THEN** its panels are 10, 20 and 10 in wide and 28 in tall, its fold lines are 10 and 30 in from its left edge, and it folds to 20 × 28 in

#### Scenario: A flat board

- **WHEN** the 22x28 poster board's panels and folded size are read
- **THEN** it has one panel, 22 × 28 in, no fold lines and no folded size

### Requirement: A board's layout grid places sheets on each panel

The engine SHALL lay sheets out panel by panel, in inches from the board's top-left corner, with a margin from every edge and fold, a gap between sheets, and a title strip atop the centre panel. Each panel SHALL hold as many sheets as fit, all portrait or all landscape, whichever holds more (portrait on a tie), centred across the panel from the top of its area. Defaults: Letter sheets, ½ in margin and gap, 4 in title strip.

#### Scenario: Letter sheets on the standard tri-fold

- **WHEN** the 48x36 tri-fold is laid out with the defaults
- **THEN** its panels hold 3, 6 and 3 sheets, 12 in all: the side panels one portrait column of three, the centre panel two landscape columns of three

#### Scenario: Sheet positions on the standard tri-fold

- **WHEN** the 48x36 tri-fold's left and centre panels are laid out with the defaults
- **THEN** the left panel's sheets are 8.5 × 11 in at x 1.75 in and y 0.5, 12 and 23.5 in, and the centre panel's first row is 11 × 8.5 in at x 12.75 and 24.25 in and y 4.5 in, its rows at y 4.5, 13.5 and 22.5 in

#### Scenario: Letter sheets on the smaller tri-fold

- **WHEN** the 40x28 tri-fold is laid out with the defaults
- **THEN** its panels hold 2, 4 and 2 sheets, 8 in all, every one portrait

#### Scenario: Letter sheets on the flat boards

- **WHEN** 22x28, 14x22, 16x20, 20x30, 24x36 and 30x40 are laid out with the defaults
- **THEN** they hold 4, 1, 1, 4, 6 and 9 sheets, every one portrait except 24x36's, which are landscape in two columns of three

#### Scenario: No title strip

- **WHEN** the 22x28 poster board is laid out with no title strip
- **THEN** it holds 4 portrait sheets in two columns and two rows, the first at x 2.25 in and y 0.5 in

#### Scenario: A sheet that fits nowhere

- **WHEN** a 10x10 in sheet is laid out on the 40x28 tri-fold with the default margin
- **THEN** each side panel holds no sheet and the board does not fail

### Requirement: A board's layout prints on one Letter page at a whole-number scale

The engine SHALL give the scale a board's layout prints at on one Letter page with a ½ in page margin: the smallest whole number n such that the board, drawn at 1:n, fits the page's printable area in portrait or in landscape (portrait when both give the same n), with the page's orientation and the drawn size in inches.

#### Scenario: The standard tri-fold on one page

- **WHEN** the 48x36 tri-fold's print scale is read
- **THEN** it is 1:5 on a landscape page, drawn 9.6 × 7.2 in

#### Scenario: The other boards on one page

- **WHEN** the print scales of 40x28, 30x40, 24x36, 22x28, 20x30, 16x20 and 14x22 are read
- **THEN** they are 1:4 landscape, 1:4 portrait, 1:4 portrait, then 1:3 portrait for the last four

### Requirement: The poster board chart says when and against what it was checked

The engine SHALL expose the date the chart's boards were last checked and the sources they were checked against, so a page can show both.

#### Scenario: The board chart's check record

- **WHEN** the chart's check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named US retail sources with a URL

### Requirement: A board or sheet that is not a positive size gets no layout or print answer

The engine SHALL give no layout for a board, a sheet, a margin or a gap whose length is 0, negative or not a finite number, or for a negative title strip, and no print scale for such a board. A title strip of 0 SHALL be allowed.

#### Scenario: A sheet with no width

- **WHEN** the 22x28 poster board is laid out with a sheet 0 by 11 in
- **THEN** there is no layout

#### Scenario: A negative margin or title strip

- **WHEN** the 22x28 poster board is laid out with a margin of -1 in, or with a title strip of -4 in
- **THEN** there is no layout

#### Scenario: A board that is not a number

- **WHEN** a board whose height is `NaN` is laid out or given a print scale
- **THEN** there is no layout and no print scale

### Requirement: Gallery wall ideas offer four rooms, each with three sizes

The engine SHALL offer gallery wall ideas for four rooms, in this order: the living room (a sofa's width), the bedroom (a bed's width), the TV wall (a TV's diagonal) and the staircase (a flight's steps), each with three named sizes and a default. The three-seat sofa SHALL be the wall scene's sofa and the queen bed the wall tool's bed default. Each room and size SHALL have a short id that a page address can carry.

#### Scenario: The rooms and their sizes

- **WHEN** the ideas' rooms are read
- **THEN** they are the living room with "Loveseat" (60 in), "Three-seat sofa" (84 in) and "Large sofa" (96 in); the bedroom with "Full bed" (54 in), "Queen bed" (60 in) and "King bed" (76 in), each the mattress's width; the TV wall with "55 in TV", "65 in TV" and "75 in TV" (diagonals); and the staircase with "12 steps", "14 steps" and "16 steps"; in that order, with the 84 in sofa, the 60 in bed, the 65 in TV and 14 steps as the defaults

#### Scenario: The rooms' and sizes' ids

- **WHEN** the rooms' and sizes' ids are read
- **THEN** the rooms are `living`, `bedroom`, `tv` and `stairs`, and their sizes are `loveseat`, `sofa` and `large`; `full`, `queen` and `king`; `tv55`, `tv65` and `tv75`; and `s12`, `s14` and `s16`

#### Scenario: Sizes held elsewhere have one value

- **WHEN** the three-seat sofa and the queen bed are compared with the wall scene's sofa and the wall tool's bed default
- **THEN** the sofa is the scene sofa's 84 in width and the bed the bed default's 60 in

### Requirement: A TV's width and height come from its diagonal

The engine SHALL give a TV's screen width and height from its diagonal at a 16:9 ratio: the width is the diagonal × 16 / √337 and the height the diagonal × 9 / √337.

#### Scenario: The three TVs

- **WHEN** the 55, 65 and 75 in TVs' sizes are read
- **THEN** they are 47.94 × 26.96 in, 56.65 × 31.87 in and 65.37 × 36.77 in, each to 0.01 in

### Requirement: Each room's piece sits at a fixed place on the wall

The engine SHALL place each room's piece on a wall 96 in high, heights above the floor. A sofa (top: its back, 34 in), a bed (top: its headboard, 48 in) and a TV (centre: 42 in) SHALL be centred across at 0. A staircase SHALL be measured across from its foot, with steps 7 in high and 11 in deep, a run of steps × 11 in, and a nosing line rising from 7 in at the foot by 7 in per 11 in across.

#### Scenario: The default pieces

- **WHEN** the default living room, bedroom and TV wall are read
- **THEN** the sofa spans −42 to 42 in across and 0 to 34 in up, the bed spans −30 to 30 in across and 0 to 48 in up, and the 65 in TV spans −28.33 to 28.33 in across and 26.07 to 57.93 in up, each to 0.01 in

#### Scenario: The 14-step flight's nosing line

- **WHEN** the 14-step staircase is read
- **THEN** its run is 154 in and its nosing line is 7 in high at the foot, 56 in high 77 in across, and 105 in high at 154 in across

### Requirement: Each room offers its idea templates in size steps

The engine SHALL hold each idea template as one shape in size steps from the smallest, every frame a frame-catalog size, laid out with the 3 in gap, and each with a short id that a page address can carry. The living room and the bedroom SHALL offer "Row of three", "Grid of six", "One big, two on each side" and "Grid of nine"; the TV wall "Two on each side" and "Row of three above"; the staircase "Climbing row of four", "Climbing row of five" and "Climbing pairs"; in that order.

#### Scenario: The templates' ids

- **WHEN** the templates' ids are read
- **THEN** they are `row3` (Row of three), `grid6` (Grid of six), `big` (One big, two on each side), `grid9` (Grid of nine), `sides` (Two on each side), `above` (Row of three above), `climb4` (Climbing row of four), `climb5` (Climbing row of five) and `pairs` (Climbing pairs)

#### Scenario: The steps' frames

- **WHEN** each template's steps are read
- **THEN** the row of three (three side by side), the row of three above, the climbing row of four, the climbing row of five and the climbing pairs (four columns of two) are 5x7, 8x10, 11x14, 16x20 and 18x24; the grid of six (two rows of three) and a TV side column (two stacked) are 5x7, 8x10, 11x14 and 16x20; the grid of nine (three rows of three) is 5x7, 8x10 and 11x14; and one big, two on each side (a column of two on each side) is 12x16 with 5x7, 18x24 with 8x10 and 24x36 with 11x14

#### Scenario: The steps' outside sizes

- **WHEN** each template's steps are measured with the 3 in gap and each frame at its outside size
- **THEN** the row of three is 27 × 9, 36 × 12, 45 × 16, 60 × 22 and 66 × 26 in; the grid of six 27 × 21, 36 × 27, 45 × 35 and 60 × 47 in; one big, two on each side 34 × 21, 46 × 27 and 58 × 38 in; the grid of nine 27 × 33, 36 × 42 and 45 × 54 in; a TV side column 7 × 21, 10 × 27, 13 × 35 and 18 × 47 in; the climbing row of four 37, 49, 61, 81 and 89 in wide; the climbing row of five 47, 62, 77, 102 and 112 in wide; and the climbing pairs 37 × 21, 49 × 27, 61 × 35, 81 × 47 and 89 × 55 in

#### Scenario: Every frame is a catalog size

- **WHEN** every step of every template is read
- **THEN** each frame in it is found in the frame catalog, and the gallery planner's five templates are unchanged

### Requirement: A template fits over a sofa, a bed or a TV at two-thirds of its width

Over a sofa, a bed or (the row above) a TV, the engine SHALL centre a template on the piece, 8 in above its top, at the step closest to two-thirds of the piece's width among steps from half to three-quarters of that width whose top stays at least 6 in below the 96 in ceiling; the narrower wins a tie. A template with no such step SHALL NOT be offered. Each idea SHALL carry its width as a share of the piece's.

#### Scenario: The default living room

- **WHEN** the ideas for the 84 in sofa are read
- **THEN** the row of three is 16x20 (60 × 22 in, 71% of the sofa), from −30 to 30 in across and 42 to 64 in up; the grid of six is 16x20 (60 × 47 in), its top 89 in from the floor; one big, two on each side is 24x36 with 11x14 (58 × 38 in); and the grid of nine is not offered

#### Scenario: The same width under a lower or higher limit

- **WHEN** the ideas for the 60 in loveseat and the 60 in queen bed are read
- **THEN** both offer the row of three in 8x10 (36 in, 60%) and the grid of six in 8x10, but only the loveseat offers the grid of nine, in 8x10 (36 × 42 in, its top at 84 in); over the bed its top would be at 98 in, and its 5x7 step is under half the bed's width

#### Scenario: The band is checked before the nearest step

- **WHEN** one big, two on each side is fitted over the 60 in loveseat, where the 34 and 46 in steps are each 6 in from 40 in and the 46 in step is past three-quarters (45 in)
- **THEN** it is the 34 in step, 12x16 with 5x7

#### Scenario: A king bed

- **WHEN** the ideas for the 76 in king bed are read
- **THEN** the row of three is 11x14 (45 in, 59%), one big, two on each side is 18x24 with 8x10 (46 × 27 in), and the grid of six and the grid of nine are not offered

#### Scenario: A row of three above a TV

- **WHEN** the row of three above the 65 in and the 55 in TVs is read
- **THEN** above the 65 in TV it is 8x10 (36 × 12 in), its bottom edge at 65.93 in, and above the 55 in TV it is 5x7 (27 × 9 in, 56% of the TV's width)

### Requirement: A template that does not fit says why, step by step

For each template a room does not offer, the engine SHALL give every step's reason, checked in this order: under half the width, over three-quarters of the width, or, where the ceiling limit applies, its top past 6 in below the ceiling. Each reason SHALL carry the step's width, its share of the width and its top. The not-offered templates SHALL keep the room's order.

#### Scenario: The grid of nine over the 84 in sofa

- **WHEN** the reasons for the grid of nine over the 84 in sofa are read
- **THEN** 5x7 (27 in, 32%) and 8x10 (36 in, 43%) are under half, and 11x14 (45 in, 54%) has its top at 96 in, past the 90 in limit

#### Scenario: The grid of nine over the 96 in sofa

- **WHEN** the reasons for the grid of nine over the 96 in sofa are read
- **THEN** every step is under half, the widest, 11x14, at 45 in and 47%

#### Scenario: The grid of nine over the queen bed

- **WHEN** the reasons for the grid of nine over the 60 in queen bed are read
- **THEN** 5x7 (27 in, 45%) is under half, 8x10 (36 in) has its top at 98 in and 11x14 (45 in, 75%) at 110 in

#### Scenario: The grid of nine over the king bed

- **WHEN** the reasons for the grid of nine over the 76 in king bed are read
- **THEN** 5x7 (27 in, 36%) and 8x10 (36 in, 47%) are under half, and 11x14 (45 in) has its top at 110 in

#### Scenario: The grid of six over the king bed

- **WHEN** the reasons for the grid of six over the 76 in king bed are read
- **THEN** 5x7 and 8x10 are under half, 11x14 (45 in) has its top at 91 in, 1 in past the limit, and 16x20 (60 in, 79%) is over three-quarters

### Requirement: Frames stand on both sides of a TV, matched to its height

For "Two on each side", the engine SHALL stand a column of two frames on each side of the TV, 3 in from it, each column centred on the TV's centre height. It SHALL use the step whose column height is closest to the TV's height; on a tie the shorter step wins. The idea's share SHALL be absent.

#### Scenario: The 65 in TV

- **WHEN** "Two on each side" is read for the 65 in TV
- **THEN** each column is two 11x14 frames, 13 × 35 in, the left column's right edge at −31.33 in and the right column's left edge at 31.33 in, both centred 42 in from the floor, and the group is 88.65 in wide, to 0.01 in

#### Scenario: The 55 in TV

- **WHEN** "Two on each side" is read for the 55 in TV
- **THEN** each column is two 8x10 frames, 27 in tall against the TV's 26.96 in

### Requirement: A group climbs a staircase with its slope

On a staircase, the engine SHALL lay a template out as a row of items, each a frame or a column, with the 3 in gap across. Each item's centre SHALL be 57 in straight above the nosing line at that centre, and the group SHALL be centred on the flight's run. The step SHALL be chosen by the fit rule with the flight's run as the width and with no ceiling limit.

#### Scenario: The default staircase

- **WHEN** the ideas for 14 steps are read
- **THEN** the climbing row of five is 16x20 (102 in wide, 66% of the 154 in run), its left edge 26 in across; its middle frame's centre is 77 in across and 113 in from the lower floor, 57 in above the nosing line; each next frame's centre is 21 in further across and 13.36 in higher, to 0.01 in; the climbing row of four is 18x24 (89 in) and the climbing pairs are 18x24 (89 × 55 in)

#### Scenario: A shorter flight

- **WHEN** the climbing row of five is read for 12 steps
- **THEN** it is 11x14, 77 in wide, 58% of the 132 in run

### Requirement: The rooms' sizes say when and against what they were checked

The engine SHALL hold the date the rooms' sizes were checked and the sources they were checked against: at least two named retail sources with addresses, and the building code for the stair step.

#### Scenario: The ideas' check record

- **WHEN** the ideas' check record is read
- **THEN** its date is not in the future and it names at least two retail sources and the building code, each with an address

### Requirement: An unknown room or size gives no ideas

The engine SHALL give no ideas for a room or a size it does not hold.

#### Scenario: An unknown size

- **WHEN** ideas are asked for `living` with a size `sofa70`, or for a room `kitchen`
- **THEN** there is no answer

### Requirement: A frame on an open wall hangs with its centre 57 inches from the floor

The engine SHALL place one frame on an open wall from its outside height: its centre 57 inches above the floor, its bottom and top edges half its height below and above that, and the frame centred across on 0. The engine SHALL hold the gallery centre line's range as 57 to 60 inches, its bottom the 57 inches it hangs at.

#### Scenario: A 22 inch frame on an open wall

- **WHEN** a frame 22 inches tall hangs on an open wall
- **THEN** its bottom is 46 in, its centre 57 in and its top 68 in above the floor

#### Scenario: The centre line's range

- **WHEN** the centre line's range is read
- **THEN** it is 57 to 60 inches, its 57 the wall scene's centre line

### Requirement: A frame above furniture hangs 8 inches above its top

The engine SHALL place one frame above a piece of furniture with its bottom edge 8 inches above the furniture's top, whatever height the 57 inch line would give. The engine SHALL hold the usual gap above furniture as 8 to 10 inches, its bottom the 8 inches it hangs at.

#### Scenario: Over the sofa

- **WHEN** a frame 22 inches tall hangs above furniture 34 inches high, the wall scene's sofa back
- **THEN** its bottom is 42 in, its centre 53 in and its top 64 in above the floor

#### Scenario: Over a headboard

- **WHEN** a frame 22 inches tall hangs above furniture 48 inches high, the ideas' headboard
- **THEN** its bottom is 56 in, its centre 67 in and its top 78 in above the floor

#### Scenario: The gap above furniture

- **WHEN** the gap above furniture is read
- **THEN** it is 8 to 10 inches, its 8 the wall scene's gap above the sofa

### Requirement: A hung frame's nails are given as heights above the floor

The engine SHALL give a hung frame's nails from its hanger, as the frame's nail marks rule places them: one hook or wire gives one nail at the frame's centre, its drop below the top edge; two D-rings give two nails at that height, each its inset in from a side. Each nail SHALL be given as its height above the floor and its distance across from the frame's centre.

#### Scenario: One hook

- **WHEN** a frame 22 inches tall on one hook with a 2 inch drop hangs on an open wall, or above furniture 34 inches high
- **THEN** its one nail is 66 in above the floor on the open wall, and 62 in above it over the furniture, at the frame's centre

#### Scenario: Two D-rings on an open wall

- **WHEN** a frame 20 by 26 inches on two D-rings with a 3 inch drop and a 4 inch inset hangs on an open wall
- **THEN** its frame runs from 44 to 70 in above the floor, and its two nails are 67 in above the floor, 6 in left and 6 in right of its centre, 12 in apart

### Requirement: A hung frame with no nail keeps its place and says why

When a frame's hanger gives no nail, the engine SHALL still give the frame's bottom, centre and top, with no nails and the reason the frame nail rule gives. Two D-rings with no frame width, or a width that is not a positive number, SHALL give the reason "no width", after their drop is checked and before their inset is.

#### Scenario: No drop yet

- **WHEN** a frame 22 inches tall on one hook with no drop hangs on an open wall
- **THEN** its bottom is 46 in and its top 68 in, it has no nail, and the reason is "no drop"

#### Scenario: Hangers that give no nail

- **WHEN** a frame 22 inches tall hangs on one hook with a 22 inch drop, or a frame 20 by 26 inches on two D-rings with a 3 inch drop has no width, or a 4 inch inset and a width of 0, or a 10 inch inset and a width of 20 inches, or two D-rings with neither a drop nor a width
- **THEN** each has no nail, and the reasons are "drop out of range", "no width", "no width", "inset out of range" and "no drop" in that order

### Requirement: A hung frame is checked against the ceiling

The engine SHALL offer three ceiling heights, 8, 9 and 10 feet (96, 108 and 120 inches), 8 feet by default, the wall scene's wall height. A hung frame's answer SHALL give the room between its top and the ceiling, and SHALL flag it as tight when that room is less than 6 inches, the ideas' ceiling margin. The 57 inch line SHALL not change with the ceiling.

#### Scenario: Close to an 8 foot ceiling

- **WHEN** a frame 26 by 38 inches hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** its top is 94 in, 2 in below the ceiling, and it is tight

#### Scenario: The same frame under a 9 foot ceiling

- **WHEN** a frame 26 by 38 inches hangs above furniture 48 inches high under a 9 foot ceiling
- **THEN** its top is 94 in, 14 in below the ceiling, and it is not tight

#### Scenario: Exactly 6 inches below the ceiling

- **WHEN** a frame 34 inches tall hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** its top is 90 in, 6 in below the ceiling, and it is not tight

#### Scenario: The ceilings

- **WHEN** the ceiling heights are read
- **THEN** they are 96, 108 and 120 in, and the default is 96 in, the wall scene's wall height

### Requirement: A hanging question with no answer says why

The engine SHALL give no answer, and say which rule refused it, checked in this order: "height", the frame's height is not a positive number; "furniture", the furniture's height is not a positive number; "floor", the frame's bottom would be below the floor; "ceiling", the ceiling is not a number or the frame's top would be above it. A question that gets an answer SHALL have no reason. A missing drop or inset is not one of these: it gives an answer with no nail.

#### Scenario: Bad heights

- **WHEN** a frame is 0 inches tall, or a frame 22 inches tall hangs above furniture 0 inches high, or a frame 22 inches tall hangs under a ceiling that is not a number
- **THEN** there is no answer, and the reasons are "height", "furniture" and "ceiling" in that order

#### Scenario: Below the floor

- **WHEN** a frame 116 inches tall hangs on an open wall under a 10 foot ceiling
- **THEN** there is no answer and the reason is "floor", because its bottom would be 1 in below the floor

#### Scenario: Above the ceiling

- **WHEN** a frame 42 inches tall hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** there is no answer and the reason is "ceiling", because its top would be 98 in

#### Scenario: A hanging question with an answer

- **WHEN** a frame 22 inches tall hangs on an open wall under an 8 foot ceiling
- **THEN** there is no reason

### Requirement: A frame refused by the floor or the ceiling keeps its place

When a frame gets no answer because of the floor or the ceiling, the engine SHALL still give where the frame would hang, its bottom and top, so the page can draw it and say by how much it misses. A frame refused for its height or the furniture's height SHALL have no place.

#### Scenario: Where a refused frame would hang

- **WHEN** a frame 116 inches tall hangs on an open wall under a 10 foot ceiling, or a frame 42 inches tall hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** the first would run from 1 in below the floor to 115 in, and the second from 56 to 98 in

#### Scenario: No place without a height

- **WHEN** a frame is 0 inches tall, or a frame 22 inches tall hangs above furniture 0 inches high
- **THEN** there is no place

### Requirement: The hanging rules say when and against what they were checked

The engine SHALL hold the date the hanging rules were checked and the sources they were checked against: at least two named sources, each with an address.

#### Scenario: The hanging check record

- **WHEN** the hanging check record is read
- **THEN** its date is not in the future, and it names at least two sources, each with an address

### Requirement: The photo print chart lists standard photo print sizes from wallet to 20x30

The engine SHALL list the photo print chart's sizes, upright, each with a short use, in three groups: small prints, enlargements and square prints. A size the frame catalog holds SHALL have the catalog's width and height, and the frame catalog, the poster frame picker's sizes and the poster size chart SHALL NOT change.

#### Scenario: The chart's photo print list

- **WHEN** the chart's photo print sizes are read
- **THEN** they are wallet, 3.5x5, 4x6 and 5x7 in the small group, then 8x10, 8.5x11, 11x14, 12x18, 16x20, 16x24 and 20x30 in the enlargement group, then 4x4, 5x5, 8x8 and 12x12 in the square group, in that order, each with a use

#### Scenario: The photo chart's use lines

- **WHEN** the chart's photo print sizes' uses are read
- **THEN** they are, in order: "Wallets, school photos and keepsakes", "Small album prints and photo cards", "The everyday snapshot print", "Cards, invitations and small frames", "Classic portraits and school photos", "Letter-size prints from a home printer", "Portraits for a wall", "Enlargements of camera photos", "Family portraits and wall prints", "Large prints of camera photos", "Statement prints for a large wall", "Small square prints of square photos", "Square prints for albums and gifts", "Square prints for frames and photo books" and "Large square wall prints"

#### Scenario: The photo chart's use lines are its own

- **WHEN** the chart's use lines are compared with the frame catalog's, the poster frame picker's and the poster size chart's use lines
- **THEN** none of the chart's lines appears in any of those lists

#### Scenario: Photo sizes the catalog holds have one value

- **WHEN** 4x6, 5x7, 8x10, 8.5x11, 11x14, 12x18, 16x20, 20x30, 8x8 and 12x12 are looked up in the frame catalog
- **THEN** each is found at the same width and height as in the chart's list

#### Scenario: The sizes the catalog does not hold

- **WHEN** wallet, 3.5x5, 16x24, 4x4 and 5x5 are written in the inch and centimetre forms
- **THEN** the results are `2.5 × 3.5 in` and `6.4 × 8.9 cm`, `3.5 × 5 in` and `8.9 × 12.7 cm`, `16 × 24 in` and `40.6 × 61 cm`, `4 × 4 in` and `10.2 × 10.2 cm`, `5 × 5 in` and `12.7 × 12.7 cm`, and none of the five is a catalog frame size

#### Scenario: The other lists do not change with the photo list

- **WHEN** the frame catalog, the poster frame picker's sizes and the poster size chart are read after the photo print list is added
- **THEN** they still hold nineteen, ten and sixteen sizes, each with the same id, width and height in the same order

### Requirement: Each photo print size names its shape

The engine SHALL give each of the chart's photo print sizes its width-to-height ratio in the lowest whole numbers, the short side first.

#### Scenario: The chart's shapes

- **WHEN** the shapes of the chart's sizes are read in the chart's order
- **THEN** they are 5:7, 7:10, 2:3, 5:7, 4:5, 17:22, 11:14, 2:3, 4:5, 2:3, 2:3, 1:1, 1:1, 1:1 and 1:1

### Requirement: The photo print chart says when and against what it was checked

The engine SHALL expose the date the chart's photo print sizes were last checked and the photo labs they were checked against, so a page can show both.

#### Scenario: The photo chart's check record

- **WHEN** the chart's check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named photo labs with a URL

### Requirement: A photo print size says how much of a photo it cuts

For a photo in pixels and a print size, the engine SHALL turn the print to the photo, landscape when the photo is wider than it is tall and upright otherwise, and give the turned print and the share of the photo it cuts, from 0 to 1, by the rule a mockup size uses for an artwork: 1 minus the smaller of the two width-to-height ratios divided by the larger.

#### Scenario: A phone photo, landscape

- **WHEN** the cut is asked for a 4032 by 3024 pixel photo
- **THEN** each print is turned to landscape (4x6 to 6 by 4 inches), and 4x6, 12x18, 16x24 and 20x30 cut 11.1%, wallet and 5x7 4.8%, 3.5x5 6.7%, 8x10 and 16x20 6.25%, 8.5x11 2.9%, 11x14 4.5%, and every square size 25%, each to one decimal where it is not exact

#### Scenario: A camera photo

- **WHEN** the cut is asked for a 6000 by 4000 pixel photo
- **THEN** 4x6, 12x18, 16x24 and 20x30 cut nothing, 3.5x5 cuts 4.8%, 5x7 6.7%, 8x10 16.7% and every square size 33.3%, each to one decimal

#### Scenario: A phone photo, portrait

- **WHEN** the cut is asked for a 3024 by 4032 pixel photo at 4x6
- **THEN** the print stays upright at 4 by 6 inches and cuts 11.1%

#### Scenario: A wide photo and a square photo

- **WHEN** the cut is asked at 4x6 for a 1920 by 1080 pixel photo, and then for a 3024 by 3024 pixel photo
- **THEN** the wide photo's print is 6 by 4 inches and cuts 15.6%, and the square photo's print stays upright at 4 by 6 inches and cuts 33.3%

### Requirement: The part of a photo a print keeps is centred and follows a focus point

For a photo and a print size, the engine SHALL give the part of the photo the turned print keeps, in pixels, by the rule for a mockup artwork's visible part: the print's shape, as large as the photo allows, centred by default, and slid along the cut side by a focus point from 0 to 1 that is held between 0 and 1.

#### Scenario: A phone photo at 4x6, centred

- **WHEN** the kept part is asked for a 4032 by 3024 pixel photo at 4x6
- **THEN** it is 4032 by 2688 pixels with its top edge at 168

#### Scenario: The focus point moves a photo's kept part

- **WHEN** the same part is asked with the focus at 0, and then at 1
- **THEN** its top edge is at 0, and then at 336

#### Scenario: A portrait photo and a square photo at 4x6

- **WHEN** the kept part at 4x6 is asked for a 3024 by 4032 pixel photo, and then for a 3024 by 3024 pixel photo
- **THEN** it is 2688 by 4032 pixels with its left edge at 168, and then 2016 by 3024 pixels with its left edge at 504

#### Scenario: A photo with the print's shape

- **WHEN** the kept part is asked for a 6000 by 4000 pixel photo at 4x6
- **THEN** it is the whole photo, 6000 by 4000 pixels from its top left corner

### Requirement: A photo or print that is not a positive size gets no crop answer

The engine SHALL give no cut and no kept part for a photo or a print size whose width or height is not a positive number.

#### Scenario: No crop answer

- **WHEN** a crop is asked for a 0 by 3024 pixel photo at 4x6, for a 4032 pixel wide photo with a `NaN` height at 4x6, or for a 4032 by 3024 pixel photo at a print with a negative width
- **THEN** there is no answer

### Requirement: The art print list groups standard art print sizes by shape

The engine SHALL list the art print sizes, upright, in eight groups by shape, each group with a label and a short use. A size another list already holds SHALL have that list's width and height, and the frame catalog, the photo print chart, the poster size chart and the poster boards SHALL NOT change.

#### Scenario: The art print list

- **WHEN** the art print sizes are read
- **THEN** they are, in order: 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36 in the 2:3 group; 6x8, 9x12, 12x16, 18x24 and 30x40 in the 3:4 group; 4x5, 8x10, 16x20 and 24x30 in the 4:5 group; 11x14 and 22x28 in the 11:14 group; 5x7, 10x14 and 20x28 in the 5:7 group; A5, A4, A3, A2 and A1 in the ISO A group; 8x8, 10x10, 12x12, 16x16 and 20x20 in the square group; 8.5x11 and 11x17 in the US paper group

#### Scenario: The art print groups

- **WHEN** the art print groups are read
- **THEN** they are, in order, labelled "2:3", "3:4", "4:5", "11:14", "5:7", "ISO A", "Square" and "US paper", with the uses "Camera photos and most printable art", "Phone photos and digital paintings", "Portraits and the classic 8x10", "Mid-size portrait and art prints", "Cards and small art prints", "Metric paper sizes, A5 to A1", "Square art and square photos" and "Letter and tabloid from a home or office printer"

#### Scenario: The art print uses are their own

- **WHEN** the art print group uses are compared with the frame catalog's, the photo print chart's, the poster frame picker's, the poster size chart's and the poster boards' use lines
- **THEN** none of the group uses appears in any of those lists

#### Scenario: Art print sizes held elsewhere have one value

- **WHEN** 4x6, 12x18, 20x30, 24x36, 12x16, 18x24, 8x10, 16x20, 11x14, 5x7, the five square sizes, 8.5x11 and 11x17 are looked up in the frame catalog, 16x24 in the photo print chart, 24x30 and 30x40 in the poster size chart, 22x28 in the poster boards, and A4, A3, A2 and A1 among the A-series sizes the engine holds
- **THEN** each is found at the same width and height as in the art print list

#### Scenario: The art print sizes no other list holds

- **WHEN** 8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 are written in the inch and centimetre forms
- **THEN** the results are `8 × 12 in` and `20.3 × 30.5 cm`, `6 × 8 in` and `15.2 × 20.3 cm`, `9 × 12 in` and `22.9 × 30.5 cm`, `4 × 5 in` and `10.2 × 12.7 cm`, `10 × 14 in` and `25.4 × 35.6 cm`, `20 × 28 in` and `50.8 × 71.1 cm`, and A5 is 148 by 210 millimetres, written `14.8 × 21 cm`; none of the seven is a frame catalog size

#### Scenario: The other lists do not change with the art print list

- **WHEN** the frame catalog, the photo print chart, the poster frame picker's sizes, the poster size chart and the poster boards are read after the art print list is added
- **THEN** they still hold nineteen, fifteen, ten, sixteen and eight sizes, each with the same id, width and height in the same order

### Requirement: The art print list says when and against what it was checked

The engine SHALL expose the date the art print sizes were last checked and the art print sellers they were checked against, so a page can show both.

#### Scenario: The art print check record

- **WHEN** the art print check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named art print sellers with a URL

### Requirement: An artwork gets the art print sizes that fit it without cropping

For an artwork given as a width and a height in any one unit, the engine SHALL turn every art print size to it, landscape when the artwork is wider than it is tall and upright otherwise, give each turned size's cut by the rule a mockup size uses, and name the sizes that cut at most 0.5% as fitting without cropping, smallest first, ties in the list's order.

#### Scenario: A 2:3 artwork

- **WHEN** the fitting sizes are asked for a 2000 by 3000 artwork
- **THEN** they are 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36, upright, each cutting nothing

#### Scenario: A landscape 3:2 artwork

- **WHEN** the fitting sizes are asked for a 6000 by 4000 artwork
- **THEN** they are the 2:3 sizes turned to landscape: 6 by 4, 12 by 8, 18 by 12, 24 by 16, 30 by 20 and 36 by 24 inches

#### Scenario: A 3:4, a 4:5 and a square artwork

- **WHEN** the fitting sizes are asked for a 3000 by 4000, a 2400 by 3000 and a 3000 by 3000 artwork
- **THEN** they are 6x8, 9x12, 12x16, 18x24 and 30x40 for the first; 4x5, 8x10, 16x20 and 24x30 for the second; and 8x8, 10x10, 12x12, 16x16 and 20x20 for the square one

#### Scenario: An A4 file fits every A size

- **WHEN** the fitting sizes are asked for a 2480 by 3508 artwork
- **THEN** they are A5, A4, A3, A2 and A1, and A5 cuts 0.3%, to one decimal

#### Scenario: The edge of fitting

- **WHEN** the fitting sizes are asked for a 1000 by 1494 artwork, and then for a 1000 by 1490 artwork
- **THEN** 4x6 cuts 0.4% of the first and fits it, and cuts 0.7% of the second and does not fit it, each to one decimal

### Requirement: An artwork gets the art print sizes that come close

For an artwork, the engine SHALL name the turned art print sizes that cut more than 0.5% and at most 3% as close, each with its cut, smallest first, ties in the list's order.

#### Scenario: Close sizes for common shapes

- **WHEN** the close sizes are asked for a 2000 by 3000, a 2400 by 3000, a 3000 by 4000 and a 2480 by 3508 artwork
- **THEN** 11x17 is close to the first, cutting 2.9%; 11x14 and 22x28 to the second, cutting 1.8%; 8.5x11 to the third, cutting 2.9%; 5x7, 10x14 and 20x28 to the fourth, cutting 1.0%; each to one decimal

#### Scenario: Past close

- **WHEN** the close sizes are asked for a 2400 by 3000 artwork
- **THEN** 8.5x11, which cuts 3.4% of it, is not among them

#### Scenario: Close sizes from several shapes, smallest first

- **WHEN** the close sizes are asked for a 2550 by 3300 artwork
- **THEN** they are 6x8, 9x12, 11x14, 12x16, 18x24, 22x28 and 30x40, in that order, 11x14 and 22x28 cutting 1.7% and the others 2.9%, each to one decimal

#### Scenario: A 1000 by 1490 artwork

- **WHEN** the close sizes are asked for a 1000 by 1490 artwork
- **THEN** 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36 are close, each cutting 0.7% to one decimal

### Requirement: An artwork that nothing fits gets the sizes that cut least

When no turned art print size fits an artwork or comes close, the engine SHALL name the sizes whose cut is within one percentage point of the least cut, each with its cut, least cut first, ties smallest first; when a size fits or comes close, it SHALL name none.

#### Scenario: A 16:9 artwork

- **WHEN** the sizes that cut least are asked for a 1080 by 1920 artwork
- **THEN** no size fits or comes close, and 11x17 is named, cutting 13.1% to one decimal

#### Scenario: A 1:2 artwork

- **WHEN** the sizes that cut least are asked for a 1000 by 2000 artwork
- **THEN** 11x17 is named, cutting 22.7% to one decimal

#### Scenario: Least-cut sizes, least cut first

- **WHEN** the sizes that cut least are asked for a 1000 by 5000 artwork
- **THEN** they are 11x17, cutting 69.1%, then 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36, each cutting 70.0%, to one decimal

#### Scenario: An artwork with a fit

- **WHEN** the sizes that cut least are asked for a 2000 by 3000 artwork
- **THEN** none is named

### Requirement: An artwork's ratio has a name

For an artwork, the engine SHALL name its width-to-height ratio, width first, in the lowest whole numbers when both sides have at most two decimals (scaled to whole numbers) and neither reduced term is more than 30, and otherwise as the short side 1 and the long side to two decimals with a trailing zero dropped.

#### Scenario: Whole-number ratios

- **WHEN** the ratio is named for 2000 by 3000, 6000 by 4000, 1920 by 1080, 3024 by 4032, 2550 by 3300, 3000 by 3000, 8.5 by 11 and 4.5 by 6
- **THEN** the names are `2:3`, `3:2`, `16:9`, `3:4`, `17:22`, `1:1`, `17:22` and `3:4`

#### Scenario: Ratios written with decimals

- **WHEN** the ratio is named for 2480 by 3508, 3508 by 2480, 1000 by 1494, 1000 by 1403 and 8.267 by 11.693
- **THEN** the names are `1:1.41`, `1.41:1`, `1:1.49`, `1:1.4` and `1:1.41`

### Requirement: An art print size names the frames that match it

For an art print size in either orientation, the engine SHALL name the ready-made frame of exactly its size, turned like it, or none, and the standard frames that hold it with a mat and, when there are none, the frame a 2 inch mat needs, as the poster frame picker gives them for that size. A ready-made frame is a frame catalog size, the A4 or A3 frame, or the A2 or A1 frame.

#### Scenario: A size with no ready-made frame of its own

- **WHEN** the frames are asked for 8x12
- **THEN** it has no frame of its own size, and the frames with a mat are 11x14 with 1¾ in borders at the sides and 1¼ in at the top and bottom, 11x17 sold with a pre-cut mat for it, 12x16 with 2¼ in on every side, and 12x18 with 2¼ in at the sides and 3¼ in at the top and bottom

#### Scenario: A size with its own frame

- **WHEN** the frames are asked for 12x18, and for 12x18 turned to 18 by 12 inches
- **THEN** its own frame is 12x18 and the frames with a mat are 16x20 and 18x24; turned, its own frame is 18x12

#### Scenario: A-series sizes

- **WHEN** the frames are asked for A4, A2 and A5
- **THEN** A4's own frame is the A4 frame, A2's is the A2 frame, and A5 has none, with 8x10, 8.5x11 and 11x14 as its frames with a mat

#### Scenario: Large sizes with no standard frame

- **WHEN** the frames are asked for 24x30 and 30x40
- **THEN** neither has a frame of its own size or a standard frame with a mat, and the frames a 2 inch mat needs are 27.5 by 33.5 inches and 33.5 by 43.5 inches

#### Scenario: The frames with a mat follow the poster frame picker

- **WHEN** the frames with a mat are asked for every art print size, upright and turned
- **THEN** each list holds the same frames, borders and pre-cut marks, in the same order, as the poster frame picker gives for that size

### Requirement: An artwork that is not a usable size gets no art print answer

The engine SHALL give no fitting, close or least-cut sizes and no ratio name for an artwork whose width or height is not a positive finite number, or whose long side is more than 10 times its short side, and no frames for a size that is not positive.

#### Scenario: Not a positive size

- **WHEN** fitting sizes and a ratio name are asked for a 0 by 3000 artwork, a 2000 by NaN artwork, a −2 by 3 artwork and a 2 by Infinity artwork
- **THEN** none of them gets an answer

#### Scenario: Too long and thin

- **WHEN** fitting sizes are asked for a 1 by 11 artwork, and then for a 1 by 10 artwork
- **THEN** the first gets no answer, and the second gets an answer in which no size fits or comes close

### Requirement: A pixel size at a print resolution gives its print size in inches or centimetres

For a pixel width and height and a resolution in dots per inch, the engine SHALL give the print size in inches, each side the pixels divided by the resolution, unrounded, and the same size in centimetres when asked, each inch side times 2.54.

#### Scenario: A wide banner at the three presets

- **WHEN** 1800 by 600 pixels is converted at 300, 150 and 72 DPI
- **THEN** the print sizes are 6 by 2 inches, 12 by 4 inches, and 25 by 8.333… inches

#### Scenario: A camera photo at 300 DPI

- **WHEN** 6000 by 4000 pixels is converted at 300 DPI
- **THEN** the print size is 20 by 13.333… inches, and in centimetres 50.8 by 33.866… cm

#### Scenario: An A4 file at 300 DPI

- **WHEN** 2480 by 3508 pixels is converted at 300 DPI
- **THEN** the print size is 8.266… by 11.693… inches, which writes as `8.27 × 11.69 in` and `21 × 29.7 cm`, the A4 sheet

#### Scenario: A typed resolution

- **WHEN** 1800 by 600 pixels is converted at 96 DPI
- **THEN** the print size is 18.75 by 6.25 inches

### Requirement: A converted length is written to the hundredth

The engine SHALL write a converted length rounded to the nearest hundredth, half up, with trailing zeros dropped, followed by its unit; a pair of lengths SHALL be written width first as `W × H` with the unit once. A length under half a hundredth SHALL be written as `under 0.01`, followed by its unit.

#### Scenario: One written length

- **WHEN** 1920 pixels is converted at 300 DPI and written as one length in inches, and in centimetres
- **THEN** it reads `6.4 in` and `16.26 cm`

#### Scenario: Written lengths in inches

- **WHEN** 1000 by 1000 pixels, 1800 by 600 pixels and 1950 by 1200 pixels are converted at 300 DPI and written in inches
- **THEN** they read `3.33 × 3.33 in`, `6 × 2 in` and `6.5 × 4 in`

#### Scenario: Written lengths in centimetres

- **WHEN** 1000 by 1000 pixels and 1800 by 600 pixels are converted at 300 DPI and written in centimetres
- **THEN** they read `8.47 × 8.47 cm` and `15.24 × 5.08 cm`

#### Scenario: A length under a hundredth

- **WHEN** 1 by 1 pixel is converted at 300 DPI and written
- **THEN** it reads `under 0.01 × under 0.01 in` in inches and `0.01 × 0.01 cm` in centimetres, and the single length 0.004 in reads `under 0.01 in`

#### Scenario: A half hundredth rounds up

- **WHEN** 54 pixels is converted at 72 DPI and written as one length in centimetres
- **THEN** it reads `1.91 cm`, since the exact length is 1.905 cm

### Requirement: A size typed in centimetres converts to pixels through inches

For a size given in centimetres and a resolution, the engine SHALL divide each side by 2.54 and give the pixel size by the rule a size in inches uses at a print resolution, so a size in either unit gets the same pixels.

#### Scenario: A4 typed in centimetres

- **WHEN** 21 by 29.7 cm is converted to pixels at 300 DPI
- **THEN** the pixel size is 2480 × 3508, the same as A4 in inches

#### Scenario: 4x6 in both units

- **WHEN** 4 by 6 inches and 10.16 by 15.24 cm are converted to pixels at 300 DPI
- **THEN** both give 1200 × 1800

### Requirement: A pixel size converts to inches and back unchanged

The engine SHALL give back the same whole pixels when a pixel size's exact print size is converted to pixels again at the same resolution, in inches or in centimetres. The written length is for reading only: converting it back MAY give other pixels.

#### Scenario: The round trip at the presets and a typed resolution

- **WHEN** every whole pixel count from 1 to 20000 is converted to inches and to centimetres at 72, 96, 150, 300 and 299.7 DPI, and each exact result is converted back to pixels at the same resolution
- **THEN** every result is the pixel count it started from

#### Scenario: The written length does not round-trip

- **WHEN** 1000 pixels at 300 DPI is written as 3.33 inches and 3.33 inches is converted to pixels at 300 DPI
- **THEN** the result is 999 pixels, while the exact length gives back 1000

### Requirement: The converter offers DPI presets with a use each and 300 DPI as the default

The engine SHALL list the DPI presets 72, 96, 150 and 300, in that order, each with a short use, SHALL mark 96 DPI as a preset for wide screens only, and SHALL name 300 DPI as the default.

#### Scenario: The DPI presets

- **WHEN** the DPI presets are read
- **THEN** they are 72, 96, 150 and 300 DPI with the uses "The old screen default, still in many web images", "The CSS pixel and the Windows screen default", "Large prints seen from a few feet away" and "Photo and art prints seen up close", only 96 is marked for wide screens only, and the default is 300

#### Scenario: The preset uses are their own

- **WHEN** the preset uses are compared with the frame catalog's, the photo print chart's, the art print groups', the poster frame picker's, the poster size chart's and the poster boards' use lines
- **THEN** none of the preset uses appears in any of those lists

### Requirement: The converter's chart lists its pixel lengths

The engine SHALL list the pixel lengths of the converter's chart, 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000 and 6000, in that order, so a page can print each at the DPI presets.

#### Scenario: The chart's pixel lengths

- **WHEN** the chart's pixel lengths are read
- **THEN** they are 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000 and 6000, in that order

#### Scenario: A chart row at the presets

- **WHEN** 1920 pixels is converted at 72, 150 and 300 DPI and written in inches
- **THEN** it reads `26.67 in`, `12.8 in` and `6.4 in`

### Requirement: The DPI presets say when and against what they were checked

The engine SHALL expose the date the DPI preset uses were last checked and the sources they were checked against, so a page can show both.

#### Scenario: The DPI check record

- **WHEN** the DPI check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named sources with a URL

### Requirement: Pixels that are not whole or a resolution that is not positive get no print size

The engine SHALL give no print size for a pixel side that is not a whole number of at least 1 or for a resolution that is not a positive finite number, and SHALL give no pixel size for a centimetre size or a resolution that is not a positive finite number, or for a size with a side under half a pixel.

#### Scenario: No print size for bad pixels

- **WHEN** a print size is asked at 300 DPI for 1200.5 by 800 pixels, 0 by 800, −10 by 800, `NaN` by 800 or 1800 by `Infinity`
- **THEN** there is no answer

#### Scenario: No print size for a bad resolution

- **WHEN** a print size is asked for 1800 by 600 pixels at 0, −72, `NaN` or `Infinity` DPI
- **THEN** there is no answer

#### Scenario: No pixel size for a bad centimetre size

- **WHEN** a pixel size is asked at 300 DPI for 0 by 29.7 cm, −21 by 29.7 cm or 21 by `NaN` cm, or for 21 by 29.7 cm at 0 DPI
- **THEN** there is no answer

#### Scenario: No pixel size for a side under half a pixel

- **WHEN** a pixel size is asked at 300 DPI for 0.001 by 5 inches or 0.001 by 12.7 cm
- **THEN** there is no answer, since 0.001 in is 0.3 px

### Requirement: A typed pixel count is read as whole pixels

The engine SHALL read a typed pixel count, spaces around it ignored, as a whole number of at least 1. Digits grouped in threes by commas (`1,920`) SHALL be read without the commas and marked as read that way. An empty text, a value under 1, a value with a fraction and anything else, a value too large to count exactly included, SHALL each get its own refusal; the fraction refusal SHALL name the whole numbers below and above it.

#### Scenario: Plain and grouped pixel counts

- **WHEN** `1920`, `1920`, `1,920` and `10,000` are read
- **THEN** they give 1920, 1920, 1920 and 10000 pixels, and only `1,920` and `10,000` are marked as read without commas

#### Scenario: A pixel count with a fraction

- **WHEN** `1200.5` is read
- **THEN** it is refused as not whole, naming 1200 below and 1201 above

#### Scenario: Empty, under one and not a number

- **WHEN** an empty text, `0`, `0.4`, `abc`, `1,92`, `-10` and `1e3` are read
- **THEN** the empty text is refused as empty, `0` and `0.4` as under one pixel, and `abc`, `1,92`, `-10` and `1e3` as not a number

#### Scenario: A pixel count too large to count

- **WHEN** a count above 9,007,199,254,740,991 is read, such as 400 nines
- **THEN** it is refused as not a number

### Requirement: A file's pixel size at a print size gives its DPI

For a file's pixel width and height and a print size, the engine SHALL give the DPI the file prints at: the print turned to the file (landscape for a wider file, else upright), the file cropped to fill it by the photo print chart's crop rule, and the kept part's pixels divided by the turned print's inches, unrounded. It SHALL also give the share of the file the print cuts, the same share the photo print chart gives.

#### Scenario: A phone photo at three print sizes

- **WHEN** a 4032 by 3024 pixel file is checked at 8x10, 16x20 and 4x6
- **THEN** the print turns to 10 by 8, 20 by 16 and 6 by 4 inches; the DPIs are 378, 189 and 672; and 8x10 cuts 6.25% of the file

#### Scenario: The same photo held upright

- **WHEN** a 3024 by 4032 pixel file is checked at 8x10
- **THEN** the print stays 8 by 10 inches and the DPI is 378, the same as the wide file

#### Scenario: A square file and a square print

- **WHEN** a 3000 by 3000 pixel file is checked at 8x10, and a 4032 by 3024 pixel file at 8x8
- **THEN** the DPIs are 300 and 378

#### Scenario: The cut matches the photo print chart

- **WHEN** a 4032 by 3024 pixel file is checked at every size of the photo print chart
- **THEN** each cut share equals the share the photo print chart gives for that file and size

### Requirement: A DPI is written as a whole number rounded down

The engine SHALL write a DPI as a whole number rounded down, followed by ` DPI`, so a written DPI never claims more than the file has. A DPI within binary rounding error of a whole number SHALL count as that whole number.

#### Scenario: A fraction is dropped, not rounded up

- **WHEN** a 4032 by 3024 pixel file is checked at 11x14
- **THEN** the DPI is 274.909… and it writes `274 DPI`

#### Scenario: An exact DPI stays exact

- **WHEN** a 1500 by 2100 pixel file is checked at 5x7, and a 2400 by 3000 pixel file at 8x10
- **THEN** both write `300 DPI`

### Requirement: Every DPI gets one of three verdicts with a word each

The engine SHALL give every DPI one of three verdicts, in this order: `close` for 300 DPI and up, word "Sharp up close"; `far` for 150 DPI up to under 300, word "Sharp from a few feet away"; `soft` for under 150, word "May look soft". The verdict SHALL read the same DPI the written number is taken from, with binary rounding error removed and before rounding down, so a written DPI and its verdict never disagree.

#### Scenario: Verdicts for one phone photo

- **WHEN** a 4032 by 3024 pixel file is checked at 8x10, 11x14, 16x20 and 24x36
- **THEN** the verdicts are `close` (378 DPI), `far` (274 DPI), `far` (189 DPI) and `soft` (112 DPI)

#### Scenario: The edges

- **WHEN** a DPI of exactly 300, 299.9, exactly 150 and 149.9 is judged
- **THEN** the verdicts are `close`, `far`, `far` and `soft`, and 299.9 writes `299 DPI`

#### Scenario: The words

- **WHEN** the verdicts are listed
- **THEN** they are `close` "Sharp up close", `far` "Sharp from a few feet away" and `soft` "May look soft", in that order; the `close` word and the converter's 300 DPI use line both contain "up close", and the `far` word and its 150 DPI use line both contain "a few feet away"

### Requirement: The DPI checker lists its print sizes

The engine SHALL hold the DPI checker's print sizes in order, each upright with an id, taken from the size records that already hold it (the frame catalog, the photo print chart, the A-series sizes), never retyped: wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 8x8, 12x12, A4, A3, A2, A1.

#### Scenario: The list in order

- **WHEN** the DPI checker's sizes are listed
- **THEN** their ids are wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 8x8, 12x12, A4, A3, A2 and A1, in that order

#### Scenario: Sizes match their records

- **WHEN** the checker's wallet, 8x10 and A4 are compared with the photo print chart's wallet, the frame catalog's 8x10 and the A-series A4
- **THEN** they are 2.5 by 3.5 inches, 8 by 10 inches and 210 by 297 mm in inches, the same numbers as those records

### Requirement: A file gets the largest listed size that stays sharp

For a file's pixel size, the engine SHALL give, for the verdicts `close` and `far`, the largest checker size (by area, the earlier size on a tie) whose DPI has that verdict or a better one, or none when no size reaches it. It SHALL also give the file's whole size at 300 and at 150 DPI, uncropped, in inches or cm.

#### Scenario: A phone photo

- **WHEN** a 4032 by 3024 pixel file is checked against the list
- **THEN** the largest size that stays `close` is A4 (344 DPI), the largest that stays `far` or better is 18x24 (168 DPI), and the whole file is 13.44 by 10.08 inches at 300 DPI and 26.88 by 20.16 inches at 150 DPI

#### Scenario: A small web image

- **WHEN** an 800 by 600 pixel file is checked against the list
- **THEN** no size stays `close` (the wallet print is 228 DPI), and the whole file is 2.67 by 2 inches at 300 DPI

### Requirement: A typed print size gets the same DPI as a listed one

For a print width and height typed in inches or centimetres, the engine SHALL give the same DPI, cut share and verdict it gives a listed size of those inches, turning the print to the file the same way; a size in centimetres SHALL be divided by 2.54 first.

#### Scenario: A 10x11 print

- **WHEN** a 4032 by 3024 pixel file is checked at a typed 10 by 11 inches, at 11 by 10 inches, and at 25.4 by 27.94 cm
- **THEN** each gives 302 DPI, verdict `close`

#### Scenario: A typed size that is on the list

- **WHEN** a 4032 by 3024 pixel file is checked at a typed 8 by 10 inches
- **THEN** the DPI, cut share and verdict equal those of the listed 8x10

### Requirement: A JPEG or PNG file's stored DPI is read from its header

From a file's first bytes, the engine SHALL read the DPI the file stores, width and height each to the nearest whole DPI: in a JPEG, the EXIF X and Y resolution with their unit, else the JFIF density with its unit; in a PNG, the pHYs chunk in pixels per metre. A density in centimetres or metres SHALL be converted to inches.

#### Scenario: JPEG headers

- **WHEN** a JPEG holds JFIF density 72 by 72 per inch; JFIF 118 by 118 per centimetre; EXIF 300/1 by 300/1 per inch; and both JFIF 72 per inch and EXIF 300 per inch
- **THEN** the stored DPIs are 72 by 72, 300 by 300, 300 by 300, and 300 by 300 (EXIF wins)

#### Scenario: PNG headers

- **WHEN** a PNG holds pHYs 2835 by 2835 and 11811 by 11811 pixels per metre
- **THEN** the stored DPIs are 72 by 72 and 300 by 300

#### Scenario: Unequal sides

- **WHEN** a JPEG holds EXIF 300 by 150 per inch
- **THEN** the stored DPI is 300 by 150

### Requirement: A file with no readable stored DPI gets none

The engine SHALL give no stored DPI for a file that is not a JPEG or PNG, holds no density, or whose header is cut short before the density ends. A density with no unit (JFIF unit 0, EXIF unit 1, pHYs unit 0), a zero density or a zero denominator SHALL count as no density, so a JPEG's other density, when it has one, still answers.

#### Scenario: No answer

- **WHEN** the reader gets a JPEG with JFIF unit 0, a JPEG with no JFIF or EXIF density, a PNG with no pHYs chunk, a GIF, an empty byte array, a JPEG with EXIF 300/0, and a PNG cut short inside its pHYs chunk
- **THEN** each has no stored DPI, and none throws

#### Scenario: A density with no unit gives way to the other

- **WHEN** a JPEG holds JFIF unit 0 and EXIF 72/1 per inch, and another holds EXIF 300/1 with unit 1 and JFIF 150 per inch
- **THEN** the stored DPIs are 72 by 72 and 150 by 150

### Requirement: The DPI verdicts say when and against what they were checked

The engine SHALL hold the date the verdict edges were last checked and the sources they were checked against, each source with a name, a URL and the edges it backs, so that each edge, 300 and 150 DPI, has two or more sources.

#### Scenario: The verdict check record

- **WHEN** the verdict check record is read
- **THEN** it holds a date in YYYY-MM-DD form that is not in the future, every source has a name, an https URL and one or more of the edges 300 and 150, and each of the two edges is backed by at least two sources

### Requirement: Pixels that are not whole or a print size that is not positive get no DPI

The engine SHALL give no DPI, verdict or largest size for a pixel side that is not a whole number of at least 1, and no DPI for a print side that is not a positive finite number.

#### Scenario: Bad pixels

- **WHEN** a file of 1200.5, 0, −10, NaN or Infinity pixels on a side is checked at 8x10
- **THEN** there is no DPI, and no largest size

#### Scenario: Bad print sizes

- **WHEN** a 4032 by 3024 pixel file is checked at a print of 0, −8, NaN or Infinity inches on a side
- **THEN** there is no DPI

### Requirement: A header cut short is told apart from one with no density

Given a file's first bytes, the engine SHALL say whether a JPEG's or PNG's header runs past them, so that a density may sit in the part not given. A header read up to the image data, the end marker or a whole pHYs chunk SHALL count as read to its end, and so SHALL any other format.

#### Scenario: A density past the bytes read

- **WHEN** the engine gets the first 256 KiB of a PNG whose 300,000-byte iCCP chunk comes before its pHYs chunk, and of a JPEG with five 65,000-byte segments before its JFIF segment
- **THEN** each header counts as cut short, and neither has a stored DPI

#### Scenario: A header read to its end

- **WHEN** the engine gets a PNG with no pHYs chunk up to its IEND chunk, a JPEG with no density up to its image data marker, a PNG with a whole pHYs chunk, a WebP and an empty byte array
- **THEN** none counts as cut short

### Requirement: A JPEG or PNG file gets a new stored DPI

For the bytes of a whole JPEG or PNG file and a DPI that is a whole number from 1 to 9999, the engine SHALL give the bytes of the same file storing that DPI for its width and its height, whatever the file stored before: another DPI, unequal sides, a density per centimetre, a density with no unit, or none. Reading the new file's stored DPI SHALL give that DPI on both sides. The bytes passed in SHALL stay as they were.

#### Scenario: A JPEG set from 72 to 300

- **WHEN** a JPEG that stores 72 DPI in its JFIF header is set to 300 DPI
- **THEN** the new file's stored DPI is 300 by 300, and the original bytes still store 72 by 72

#### Scenario: A PNG set to 300

- **WHEN** a PNG that stores 72 DPI, and a PNG that stores none, are each set to 300 DPI
- **THEN** each new file's stored DPI is 300 by 300, held as 11811 by 11811 pixels per metre

#### Scenario: A file with no DPI, unequal sides or no unit

- **WHEN** a JPEG with no JFIF or EXIF density, a JPEG with EXIF 300 by 150 per inch, a JPEG with JFIF 118 by 118 per centimetre and a JPEG with JFIF unit 0 are each set to 240 DPI
- **THEN** each new file's stored DPI is 240 by 240

#### Scenario: The ends of the range

- **WHEN** a JPEG and a PNG are set to 1, 96, 299 and 9999 DPI
- **THEN** each new file's stored DPI is exactly that number on both sides

### Requirement: Every density a common reader uses says the new DPI

The new file SHALL hold the new DPI per inch in EXIF, changed where the file has EXIF and added where it has none, so that a reader that puts EXIF first, or puts it above a leftover XMP value, shows the new DPI. A JPEG's JFIF density and Photoshop resolution SHALL be changed where the file has them.

#### Scenario: A JPEG that stores its DPI three times

- **WHEN** a JPEG holding JFIF 72, EXIF 72 and a Photoshop resolution of 72 per inch is set to 300 DPI
- **THEN** its JFIF density, its EXIF resolution and its Photoshop resolution all say 300 per inch on both sides

#### Scenario: Photoshop data that runs past its segment

- **WHEN** a JPEG whose Photoshop segment holds a resolution of 72 per inch, then a resource longer than the rest of the segment, is set to 300 DPI
- **THEN** its Photoshop resolution says 300 per inch, and the rest of that segment is unchanged

#### Scenario: Photoshop data split over two segments

- **WHEN** a JPEG whose Photoshop data starts with a resource signed `MeSa` and one that runs on into a second segment, and holds a resolution of 72 per inch after them, is set to 300 DPI
- **THEN** its Photoshop resolution says 300 per inch, and no other byte of the two segments changes

#### Scenario: A JPEG with only a JFIF header

- **WHEN** a JPEG with JFIF 72 and no EXIF is set to 300 DPI
- **THEN** the new file holds JFIF 300 per inch first, then EXIF 300 per inch, then the rest of the file

### Requirement: A JFIF header is never added

The engine SHALL NOT add a JFIF header to a JPEG that has none, since the header can change how the file's colours are read.

#### Scenario: A JPEG stored as RGB with no JFIF header

- **WHEN** a JPEG whose pixels are stored as RGB, marked by an Adobe segment with transform 0, and that has no JFIF header, is set to 300 DPI
- **THEN** the new file holds EXIF 300 per inch and still has no JFIF header

### Requirement: A PNG holds one physical size and one EXIF chunk

A PNG given a new DPI SHALL hold exactly one physical-size chunk, before the image data, and exactly one EXIF chunk, and both SHALL have valid checksums. An EXIF chunk the PNG already has SHALL stay in its place; a PNG with none SHALL get one before the image data. An EXIF chunk that cannot be read SHALL be replaced, the one case where metadata is dropped, since a PNG may hold only one; one whose main entries run past its end stops the file instead.

#### Scenario: A PNG with an old EXIF chunk

- **WHEN** a PNG holding a physical size of 72 DPI, and an EXIF chunk of 72 per inch before the image data, is set to 300 DPI
- **THEN** the new file holds one physical-size chunk and one EXIF chunk, both 300 DPI and both before the image data, and every chunk's checksum is valid

#### Scenario: An EXIF chunk after the image data

- **WHEN** a PNG whose EXIF chunk comes after the image data and holds 72 per inch and an orientation of 6 is set to 300 DPI
- **THEN** its EXIF chunk is still after the image data, says 300 per inch and holds the orientation 6, and no second EXIF chunk is added

#### Scenario: A PNG whose EXIF cannot be read

- **WHEN** a PNG whose EXIF chunk has neither byte order mark is set to 300 DPI
- **THEN** the new file holds one EXIF chunk, which says 300 per inch

#### Scenario: A PNG whose EXIF starts with a JPEG's EXIF label

- **WHEN** a PNG whose EXIF chunk holds the label `Exif` and two zero bytes, then 72 per inch and an orientation of 6, is set to 300 DPI
- **THEN** its EXIF chunk still starts with the label, says 300 per inch and holds the orientation 6

### Requirement: Setting a DPI changes nothing else in the file

The new file's compressed image data SHALL be the same bytes as the original's, and so SHALL every segment or chunk that holds no density the engine sets, except a PNG's unreadable EXIF. EXIF that gains or changes a resolution SHALL keep its byte order and every other entry it had, with their values: the orientation, the camera data, the location and the thumbnail among them.

#### Scenario: The image data is untouched

- **WHEN** a JPEG and a PNG are each set to 300 DPI
- **THEN** the JPEG's bytes from its image data to the end of the file, and the PNG's image data chunks, are identical to the original's

#### Scenario: The colour profile and other segments stay

- **WHEN** a JPEG with a colour profile, an XMP packet and a comment is set to 300 DPI
- **THEN** those three segments are in the new file, byte for byte and in the same order

#### Scenario: EXIF with an orientation and no resolution

- **WHEN** a JPEG whose EXIF holds an orientation of 6, a link to camera data and a thumbnail, and no resolution, is set to 300 DPI, once in each byte order
- **THEN** the new EXIF says 300 per inch, keeps its byte order, lists its entries in tag order, and still gives the orientation 6, the same camera data and the same thumbnail

### Requirement: Setting a DPI is repeatable

Setting a DPI SHALL give the same bytes whether or not another DPI was set before, so a file changed many times does not grow.

#### Scenario: Set twice

- **WHEN** a JPEG and a PNG, each with no stored DPI, are set to 300 DPI, and the results are set to 300 DPI again
- **THEN** the second results equal the first, byte for byte

#### Scenario: Set to 300, then to 72

- **WHEN** a JPEG and a PNG are set to 300 DPI and the results to 72 DPI
- **THEN** each equals the original set to 72 DPI, byte for byte

### Requirement: A file is told apart as a JPEG, a PNG or neither

From a file's first bytes, and not from its name, the engine SHALL say whether it is a JPEG, a PNG or neither.

#### Scenario: The formats

- **WHEN** the first bytes of a JPEG, a PNG, a GIF, a WebP, a HEIC and an empty file are read
- **THEN** the answers are JPEG, PNG, and neither for the other four

### Requirement: A file or a DPI that cannot be set gives no new file

The engine SHALL give no new file, and SHALL NOT throw, for a file that is not a JPEG or PNG, a JPEG that ends or breaks before its image data, a PNG that does not start with its header chunk or ends before its end chunk, EXIF with no room for the added resolution, EXIF whose main entries run past its end, or a DPI that is not a whole number from 1 to 9999. Entries that run past the end stop the file because a viewer may still read an orientation from the ones that fit. Any other EXIF that cannot be read SHALL NOT stop a JPEG: its bytes stay, and new EXIF goes ahead of them.

#### Scenario: Files it cannot change

- **WHEN** a GIF, a WebP, an empty file, a JPEG cut short inside its EXIF, a JPEG with a broken segment length and a PNG cut short inside its image data are set to 300 DPI
- **THEN** none gives a new file, and none throws

#### Scenario: A file cut at any byte

- **WHEN** a JPEG with JFIF, EXIF and Photoshop data, and a PNG with a physical size and EXIF, are cut at every length shorter than the whole and set to 300 DPI
- **THEN** no cut throws, and every cut that ends before the JPEG's image data or the PNG's end gives no new file

#### Scenario: EXIF with no room left

- **WHEN** a JPEG whose EXIF fills its segment and holds no resolution is set to 300 DPI
- **THEN** there is no new file

#### Scenario: EXIF whose entries run past its end

- **WHEN** a JPEG and a PNG whose EXIF holds an orientation of 6 and counts more entries than it has room for are set to 300 DPI
- **THEN** there is no new file for either

#### Scenario: EXIF that cannot be read

- **WHEN** a JPEG whose EXIF has neither byte order mark is set to 300 DPI
- **THEN** the new file's stored DPI is 300 by 300, and the unreadable EXIF is still in it, after the new one

#### Scenario: A DPI out of range

- **WHEN** a JPEG is set to 0, −72, 72.5, 10000, NaN and Infinity DPI
- **THEN** there is no new file for any of them

### Requirement: The canvas list holds standard canvas sizes for prints and painting

The engine SHALL list the canvas sizes, upright, in five groups, each group with a label and a short use. A size another list already holds SHALL have that list's width and height, and the other lists SHALL NOT change.

#### Scenario: The canvas sizes

- **WHEN** the canvas sizes are read
- **THEN** they are, in order: 5x7, 8x10, 9x12, 11x14 and 12x16 in the small group; 16x20, 16x24, 18x24 and 20x24 in the medium group; 20x30, 24x30, 24x36, 30x40, 36x48 and 40x60 in the large group; 8x8, 10x10, 12x12, 16x16, 20x20, 24x24, 30x30 and 36x36 in the square group; 10x20, 12x24 and 12x36 in the panoramic group

#### Scenario: The canvas groups

- **WHEN** the canvas groups are read
- **THEN** they are, in order, labelled "Small", "Medium", "Large", "Square" and "Panoramic", with the uses "Studies, gifts and groups of canvases", "Portraits and one canvas on a small wall", "One canvas above a sofa or a bed", "Square photos, abstracts and sets" and "Skylines, beaches and long narrow walls"

#### Scenario: The canvas uses are their own

- **WHEN** the canvas group uses are compared with the frame catalog's, the photo print chart's, the art print groups', the poster frame picker's, the poster size chart's and the poster boards' use lines
- **THEN** none of the canvas uses appears in any of those lists

#### Scenario: Canvas sizes held elsewhere have one value

- **WHEN** 5x7, 8x10, 11x14, 12x16, 16x20, 18x24, 20x24, 20x30, 24x36, 8x8, 10x10, 12x12, 16x16 and 20x20 are looked up in the frame catalog, 16x24 in the photo print chart, 9x12 in the art print list, and 24x30, 30x40 and 36x48 in the poster size chart
- **THEN** each is found at the same width and height as in the canvas list

#### Scenario: The canvas sizes no other list holds

- **WHEN** 40x60, 24x24, 30x30, 36x36, 10x20, 12x24 and 12x36 are written in the inch and centimetre forms
- **THEN** the results are `40 × 60 in` and `101.6 × 152.4 cm`, `24 × 24 in` and `61 × 61 cm`, `30 × 30 in` and `76.2 × 76.2 cm`, `36 × 36 in` and `91.4 × 91.4 cm`, `10 × 20 in` and `25.4 × 50.8 cm`, `12 × 24 in` and `30.5 × 61 cm`, and `12 × 36 in` and `30.5 × 91.4 cm`; none of the seven is in another list

#### Scenario: The other lists do not change with the canvas list

- **WHEN** the frame catalog, the photo print chart, the art print list, the poster frame picker's sizes, the poster size chart and the poster boards are read after the canvas list is added
- **THEN** they still hold nineteen, fifteen, thirty-two, ten, sixteen and eight sizes

### Requirement: Each canvas size says what it is sold for

Every canvas size SHALL say whether it is sold both as a canvas print and as a blank canvas for painting, or as a print only.

#### Scenario: What each canvas size is sold for

- **WHEN** the canvas sizes are read by what they are sold for
- **THEN** 16x24 is for prints only, and every other size is for both

### Requirement: Six canvas sizes are marked common

The engine SHALL mark six canvas sizes as the most common, each of them sold both as a print and as a blank canvas.

#### Scenario: The common canvas sizes

- **WHEN** the common canvas sizes are read
- **THEN** they are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40, in that order

### Requirement: The canvas list says when and against what it was checked

The engine SHALL expose the date the canvas sizes were last checked and the sellers they were checked against, so a page can show both.

#### Scenario: The canvas check record

- **WHEN** the canvas check record is read
- **THEN** it holds a calendar date that is not in the future, at least two named sellers of canvas prints and at least two named sellers of blank canvas, each with a URL

### Requirement: The French canvas formats run from 0 to 120 in three series

The engine SHALL list the French canvas formats, stored upright, for the numbers 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100 and 120, each in the Figure, Landscape and Marine series, named by number and series letter: `10F`, `10P`, `10M`. At each number the three series SHALL share the long side.

#### Scenario: Sixty formats

- **WHEN** the French formats are read
- **THEN** there are sixty, twenty in each series, in number order, and no two have the same name

#### Scenario: Formats in centimetres

- **WHEN** 0F, 10F, 10P, 10M, 30F, 120F, 120P and 120M are written upright in the centimetre form
- **THEN** the results are `14 × 18 cm`, `46 × 55 cm`, `38 × 55 cm`, `33 × 55 cm`, `73 × 92 cm`, `130 × 195 cm`, `114 × 195 cm` and `97 × 195 cm`

#### Scenario: Every format's size

- **WHEN** the long side and the three short sides of each number are read in centimetres
- **THEN** they are those of this table

| Number | Long side | Figure | Landscape | Marine |
| ------ | --------- | ------ | --------- | ------ |
| 0      | 18        | 14     | 12        | 10     |
| 1      | 22        | 16     | 14        | 12     |
| 2      | 24        | 19     | 16        | 14     |
| 3      | 27        | 22     | 19        | 16     |
| 4      | 33        | 24     | 22        | 19     |
| 5      | 35        | 27     | 24        | 22     |
| 6      | 41        | 33     | 27        | 24     |
| 8      | 46        | 38     | 33        | 27     |
| 10     | 55        | 46     | 38        | 33     |
| 12     | 61        | 50     | 46        | 38     |
| 15     | 65        | 54     | 50        | 46     |
| 20     | 73        | 60     | 54        | 50     |
| 25     | 81        | 65     | 60        | 54     |
| 30     | 92        | 73     | 65        | 60     |
| 40     | 100       | 81     | 73        | 65     |
| 50     | 116       | 89     | 81        | 73     |
| 60     | 130       | 97     | 89        | 81     |
| 80     | 146       | 114    | 97        | 89     |
| 100    | 162       | 130    | 114       | 97     |
| 120    | 195       | 130    | 114       | 97     |

#### Scenario: Every format is whole centimetres

- **WHEN** every French format is written in the centimetre form
- **THEN** both of its sides are whole numbers

#### Scenario: Formats in inches

- **WHEN** 10F, 30F and 120F are written in inches to one decimal
- **THEN** the results are `18.1 × 21.7 in`, `28.7 × 36.2 in` and `51.2 × 76.8 in`

#### Scenario: Figure is the widest

- **WHEN** the three formats of any one number are compared
- **THEN** they have the same long side, and the Figure's short side is longer than the Landscape's, which is longer than the Marine's

### Requirement: Each French series has a use and a usual orientation

The engine SHALL give each French series its English label, its French name, a short use and the way it usually hangs.

#### Scenario: The three series

- **WHEN** the French series are read
- **THEN** they are, in order: "Figure" (Figure), "Portraits; the widest shape at each number", upright; "Landscape" (Paysage), "Landscapes; narrower than Figure", sideways; "Marine" (Marine), "Seascapes; the narrowest of the three", sideways

### Requirement: Canvases come in two depths

The engine SHALL offer two canvas depths, 0.75 and 1.5 inches, each with a short use and the extra length a print needs on each side to wrap it.

#### Scenario: The canvas depths

- **WHEN** the canvas depths are read
- **THEN** they are 0.75 inches, "Slim edge, made to go in a frame", with 1 inch extra on each side, and 1.5 inches, "Deep edge that can hang without a frame", with 2 inches

### Requirement: A wrapped canvas print needs a file larger than its front

For a canvas front and one of the two depths, the engine SHALL give the extra length on each side and the size of the print file, the front plus that extra on all four sides.

#### Scenario: A 16x20 canvas at both depths

- **WHEN** the print file is asked for a 16x20 canvas 0.75 and 1.5 inches deep
- **THEN** the extra is 1 and 2 inches on each side, and the files are 18 by 22 inches and 20 by 24 inches

#### Scenario: The file in pixels

- **WHEN** the file for a 16x20 canvas 1.5 inches deep is converted at 300 DPI
- **THEN** it is 6000 by 7200 pixels

#### Scenario: A canvas on its side

- **WHEN** the print file is asked for a canvas 36 inches wide, 24 tall and 1.5 deep
- **THEN** the file is 40 by 28 inches

#### Scenario: Every canvas size has a file

- **WHEN** the print file is asked for every size in the canvas list, at both depths
- **THEN** every size gets one

### Requirement: A canvas on the wall scene says whether it clears the ceiling

The engine SHALL hang one canvas, unframed and at true scale, beside a wall scene reference by the wall scene's rule, and SHALL say whether its top edge is at or below the 96 inch ceiling. The wall scene and the poster scene SHALL NOT change.

#### Scenario: A 24x36 canvas above the sofa

- **WHEN** an upright 24x36 canvas hangs above the sofa
- **THEN** its bottom edge is 42 inches above the floor, its top edge 78, it is centred on the sofa, and it clears the ceiling

#### Scenario: A canvas too tall above the sofa

- **WHEN** a 40x60 canvas hangs above the sofa upright, and then on its side
- **THEN** upright its top edge would be 102 inches above the floor and it does not clear the ceiling; on its side its top edge is 82 inches and it does

#### Scenario: A canvas that touches the ceiling

- **WHEN** a canvas 24 inches wide and 54 tall hangs above the sofa
- **THEN** its top edge is 96 inches above the floor, and it clears the ceiling

#### Scenario: Which sizes are too tall

- **WHEN** every canvas size and every French format hangs beside each reference, upright and on its side
- **THEN** the only ones that do not clear the ceiling are 40x60, 80F, 80P, 80M, 100F, 100P, 100M, 120F, 120P and 120M, upright, above the sofa

#### Scenario: Beside a person or a door

- **WHEN** every canvas size and every French format hangs beside the person and beside the door, upright and on its side
- **THEN** each has its centre 57 inches above the floor, stays above the floor and does not overlap the person or the door

### Requirement: A canvas too tall upright is shown on its side

For a canvas, the orientation a visitor wants and a wall scene reference, the engine SHALL give the orientation to show and SHALL say whether the canvas is too tall upright there. A canvas too tall upright SHALL be shown on its side, and any other canvas the way the visitor wants it.

#### Scenario: Turned above the sofa

- **WHEN** a 40x60 canvas is wanted upright above the sofa
- **THEN** it is shown on its side with its top edge 82 inches above the floor, and upright is said to be too tall

#### Scenario: Upright again beside the person or the door

- **WHEN** a 40x60 canvas is wanted upright beside the person, and 120F upright beside the door
- **THEN** both are shown upright, and upright is not said to be too tall

#### Scenario: Already on its side

- **WHEN** 80P is wanted on its side above the sofa
- **THEN** it is shown on its side, and upright is said to be too tall

#### Scenario: A canvas that fits either way

- **WHEN** a 24x36 canvas is wanted upright, and then on its side, above the sofa
- **THEN** it is shown upright, and then on its side, and upright is not said to be too tall

#### Scenario: What is shown always clears the ceiling

- **WHEN** every canvas size and every French format is wanted upright and on its side beside each reference
- **THEN** each is shown at or below the 96 inch ceiling

### Requirement: A canvas that is not a positive size or a depth that is not offered gets no answer

The engine SHALL give no print file, no place on the wall and no orientation to show for a canvas whose width or height is not a positive finite number, and no print file for a depth other than the two it offers.

#### Scenario: Not a positive canvas

- **WHEN** a print file, a place on the wall and an orientation to show are asked for a 0 by 20 canvas, a −16 by 20 canvas, a 16 by NaN canvas and a 16 by Infinity canvas
- **THEN** none of them gets an answer

#### Scenario: Not an offered depth

- **WHEN** a print file is asked for a 16x20 canvas with a depth of 0, −1.5, 1, 2.5, NaN and Infinity
- **THEN** none of them gets an answer

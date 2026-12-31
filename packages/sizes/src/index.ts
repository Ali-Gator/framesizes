/**
 * The size engine: the single source of every size the site shows.
 * @see openspec/specs/size-engine/spec.md
 */

/** {@link openspec/specs/size-engine/spec.md#requirement-a-size-is-written-in-one-of-three-fixed-forms} */
export { CM_PER_INCH, feetAndInches, toCm, toWholeCm, writeSize } from "./units";
/** {@link openspec/specs/size-engine/spec.md#requirement-inches-convert-to-centimetres-at-one-decimal} */
export type { Size, SizeForm, Unit } from "./units";
/** {@link openspec/specs/size-engine/spec.md#requirement-an-inch-length-is-written-to-the-nearest-eighth} */
export { eighthsOf, inEighths, writeEighths } from "./units";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-typed-length-is-read-with-fractions} */
export { readLength } from "./units";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-catalog-lists-the-us-ready-made-frame-sizes} */
export { CATALOG, commonFrames, findFrame, framesFor, nextSizeUp } from "./frames";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-size-can-be-listed-and-found-in-any-orientation} */
export type { Frame, Orientation } from "./frames";
/** {@link openspec/specs/size-engine/spec.md#requirement-frame-anatomy-is-computed-from-the-frame-and-the-image} */
export { frameAnatomy, MAT_OVERLAP, MOULDING, type Anatomy } from "./frames";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-catalog-says-when-and-against-what-it-was-checked} */
export { CHECK } from "./frames";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-wall-scene-places-a-frame-at-true-scale-beside-a-reference} */
export {
  ABOVE_SOFA,
  CENTRE_LINE,
  DOOR,
  PERSON_HEIGHT,
  REFERENCE_IDS,
  REFERENCES,
  SOFA,
  WALL_HEIGHT,
  wallScene,
  type Rect,
  type ReferenceId,
  type WallScene,
} from "./scene";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-reference-is-described-in-the-visitors-unit} */
export { referenceSentence } from "./scene";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-wall-tool-offers-seven-known-things-to-set-the-scale} */
export { KNOWN_IDS, KNOWN_THINGS, type KnownId, type KnownLength, type KnownThing } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-known-things-default-length-follows-the-visitors-unit} */
export { defaultLength } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-two-marked-points-and-a-real-length-give-the-photos-scale} */
export { scaleFromMark, type Point } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-photos-size-and-a-frames-place-convert-between-inches-and-pixels} */
export { photoPointToWall, photoSize, rectToPhoto, type Photo } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-demo-room-needs-no-marking} */
export { DEMO_ROOM, type Edges, type Wall } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-frames-distances-run-to-the-nearest-thing-in-line-with-it} */
export { frameDistances, type Distances, type Side } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-setting-a-distance-moves-only-that-frame} */
export { setDistance } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-photos-known-edges-come-from-what-the-visitor-marks} */
export { photoEdges, type PhotoMarks } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-marked-sofa-or-bed-becomes-furniture-on-the-photo} */
export { markedFurniture } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-dragged-frame-snaps-to-the-edges-and-centres-around-it} */
export { SNAP, snapFrame, type SnapLines } from "./wall";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-new-frame-is-placed-beside-the-selected-one} */
export { PLACE_GAP, placeBeside } from "./wall";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-actual-size-viewer-has-seven-sizes} */
export { ACTUAL_SIZES, oneDecimal, writeActual, type ActualSize } from "./screen";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-things-that-check-a-scale-have-both-edges} */
export { CHECK_OBJECTS, type Edges as CheckEdges } from "./screen";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-screens-diagonal-gives-its-scale} */
export { scaleFromDiagonal } from "./screen";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-screens-scale-has-a-first-guess} */
export {
  guessDiagonal,
  guessScale,
  isPhoneScreen,
  isTabletScreen,
  type ScreenInfo,
} from "./screen";

/** {@link openspec/specs/size-engine/spec.md#requirement-a-measured-frame-size-is-matched-to-a-standard-size} */
export { identifyFrame, MEASURE_TOLERANCE, type Identified, type Measurement } from "./measure";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-front-opening-gives-the-frame-size} */
export { LIP } from "./measure";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-metric-frame-size-is-named-when-it-is-closer-than-the-us-size} */
export { METRIC_FRAMES } from "./measure";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-standard-frames-measurements-are-listed} */
export { frameMeasurements, type FrameMeasurements } from "./measure";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-measurement-with-no-answer-says-why} */
export { whyNoAnswer, type NoAnswer } from "./measure";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-gallery-wall-planner-offers-five-templates} */
export { TEMPLATES, type Stack, type Template } from "./gallery";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-template-is-laid-out-with-one-gap-between-neighbours} */
export { GALLERY_GAP, layoutTemplate, type Layout } from "./gallery";
/** {@link openspec/specs/size-engine/spec.md#requirement-nail-marks-come-from-the-frames-hanger} */
export { nailMarks, type Hanger } from "./gallery";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-frame-with-no-nail-says-why} */
export { type NoNail } from "./gallery";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-gallery-group-is-measured-for-hanging} */
export { measureGroup, type GroupMeasure, type Nail } from "./gallery";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-whole-group-moves-as-one} */
export { groupDistances, setGroupDistance } from "./gallery";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-group-is-centred-on-the-wall} */
export { centreGroup } from "./gallery";

/** {@link openspec/specs/size-engine/spec.md#requirement-a-print-and-a-mat-width-give-the-mat-opening-and-the-frame-size} */
export { matSizes, type MatAnswer, type MatQuestion } from "./mat";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-print-names-the-frames-sold-with-a-pre-cut-mat-for-it} */
export { preCutFrames } from "./measure";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-frame-and-a-print-give-the-mat-border-on-each-side} */
export { matBorders } from "./mat";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-calculator-offers-four-mat-widths-and-starts-at-2-inches} */
export { MAT_WIDTH, MAT_WIDTHS } from "./mat";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-mat-question-that-gives-no-size-says-why} */
export { type NoMat, whyNoMat } from "./mat";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-engine-names-the-frame-sold-for-a-diploma} */
export { DIPLOMA } from "./mat";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-poster-frame-picker-offers-ten-poster-sizes} */
export { POSTERS, type Poster, type PosterGroup } from "./poster";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-poster-near-a2-or-a1-is-named-that-a-series-frame} */
export { A_FRAMES } from "./poster";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-poster-with-a-mat-names-the-standard-frames-that-hold-it} */
export { posterFrames, type MattedFrame, type PosterFrames } from "./poster";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-mat-border-on-a-poster-frame-is-1-to-4-inches} */
export { POSTER_BORDER } from "./poster";

/** {@link openspec/specs/size-engine/spec.md#requirement-a-mockup-offers-the-catalog-sizes-and-three-a-series-sizes-in-the-artworks-orientation} */
export { type Art, mockupSizes, type MockupSize, SQUARE_TOLERANCE } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-each-mockup-size-says-how-much-of-the-artwork-it-cuts} */
export { type MockupOption, mockupOptions } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-mockup-opens-on-the-size-that-cuts-least} */
export { mockupDefault, TIE as MOCKUP_TIE } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-opening-a-mockup-artwork-fills-is-the-frame-or-its-mat-opening} */
export { mockupOpening } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-visible-part-of-a-mockup-artwork-is-centred-and-follows-a-focus-point} */
export { type PixelRect, visiblePart } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-mockup-frame-hangs-at-true-scale-on-the-sample-wall} */
export { hangMockup, type Placement as MockupPlacement } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-mockup-has-a-whole-wall-view-and-a-close-up} */
export { mockupView, type View as MockupView } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-saved-mockup-is-2400-pixels-on-its-longer-side} */
export { EXPORT_LONG_SIDE, exportSize } from "./mockup";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-key-press-moves-a-mockup-artwork-by-a-fixed-step} */
export { focusStep, KEY_STEP } from "./mockup";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-poster-size-chart-lists-us-and-a-series-poster-sizes} */
export { type ChartPoster, POSTER_CHART } from "./poster-sizes";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-poster-size-chart-says-when-and-against-what-it-was-checked} */
export { POSTER_CHECK } from "./poster-sizes";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-size-at-a-print-resolution-gives-its-pixel-size} */
export { pixelSize } from "./poster-sizes";
/** {@link openspec/specs/size-engine/spec.md#requirement-one-to-three-posters-hang-together-on-the-wall-scene} */
export { type Hung, posterScene } from "./poster-sizes";
/** {@link openspec/specs/size-engine/spec.md#requirement-compared-posters-say-how-much-bigger-each-one-is} */
export { type Compared, comparePosters } from "./poster-sizes";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-photo-print-chart-lists-standard-photo-print-sizes-from-wallet-to-20x30} */
export { PHOTO_PRINTS, type PhotoGroup, type PhotoPrint } from "./photo-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-photo-print-chart-says-when-and-against-what-it-was-checked} */
export { PHOTO_CHECK } from "./photo-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-photo-print-size-says-how-much-of-a-photo-it-cuts} */
export { type Crop, photoCrop } from "./photo-prints";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-poster-board-chart-lists-poster-foam-and-tri-fold-boards} */
export { type Board, type BoardKind, POSTER_BOARDS } from "./poster-board";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-poster-board-chart-says-when-and-against-what-it-was-checked} */
export { BOARD_CHECK } from "./poster-board";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-tri-fold-board-has-three-panels-and-folds-to-half-its-width} */
export { boardPanels, foldedSize, type Panel } from "./poster-board";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-grid-places-sheets-on-each-panel} */
export { boardLayout, LAYOUT_DEFAULTS, type LayoutOptions, type Sheet } from "./poster-board";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-boards-layout-prints-on-one-letter-page-at-a-whole-number-scale} */
export { printScale } from "./poster-board";

/** {@link openspec/specs/size-engine/spec.md#requirement-gallery-wall-ideas-offer-four-rooms-each-with-three-sizes} */
export { ROOMS, type Room, type RoomId, type RoomSize } from "./gallery-ideas";
/** {@link openspec/specs/size-engine/spec.md#requirement-each-room-offers-its-idea-templates-in-size-steps} */
export { type IdeaTemplate } from "./gallery-ideas";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-rooms-sizes-say-when-and-against-what-they-were-checked} */
export { IDEAS_CHECK } from "./gallery-ideas";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-tvs-width-and-height-come-from-its-diagonal} */
export { tvSize } from "./gallery-ideas";
/** {@link openspec/specs/size-engine/spec.md#requirement-each-rooms-piece-sits-at-a-fixed-place-on-the-wall} */
export { HEADBOARD, nosing, roomIdeas, type RoomIdeas, STAIR, TV_CENTRE } from "./gallery-ideas";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-template-fits-over-a-sofa-a-bed-or-a-tv-at-two-thirds-of-its-width} */
export { CEILING_CLEAR, FIT, type Idea } from "./gallery-ideas";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-template-that-does-not-fit-says-why-step-by-step} */
export { type Miss, type NotOffered, type StepMiss } from "./gallery-ideas";

/** {@link openspec/specs/size-engine/spec.md#requirement-a-frame-on-an-open-wall-hangs-with-its-centre-57-inches-from-the-floor} */
export {
  CENTRE_RANGE,
  hangFrame,
  type HangQuestion,
  type HangSpot,
  type Hung as HungFrame,
} from "./hanging";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-frame-above-furniture-hangs-8-inches-above-its-top} */
export { ABOVE_FURNITURE } from "./hanging";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-hung-frames-nails-are-given-as-heights-above-the-floor} */
export { type HungNail } from "./hanging";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-hung-frame-is-checked-against-the-ceiling} */
export { CEILINGS } from "./hanging";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-hanging-question-with-no-answer-says-why} */
export { type NoHang, whyNoHang } from "./hanging";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-frame-refused-by-the-floor-or-the-ceiling-keeps-its-place} */
export { hangPlace } from "./hanging";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-hanging-rules-say-when-and-against-what-they-were-checked} */
export { HANGING_CHECK } from "./hanging";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-groups-standard-art-print-sizes-by-shape} */
export { ART_GROUPS, ART_PRINTS, type ArtGroup, type ArtPrint } from "./art-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-art-print-list-says-when-and-against-what-it-was-checked} */
export { ART_CHECK } from "./art-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-gets-the-art-print-sizes-that-fit-it-without-cropping} */
export { ART_CLOSE, ART_FIT, type ArtFit, artFits, type ArtFits } from "./art-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-an-artwork-that-is-not-a-usable-size-gets-no-art-print-answer} */
export { ART_LONGEST } from "./art-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-an-artworks-ratio-has-a-name} */
export { ratioName } from "./art-prints";
/** {@link openspec/specs/size-engine/spec.md#requirement-an-art-print-size-names-the-frames-that-match-it} */
export { artFrames, type ArtFrames } from "./art-prints";

/** {@link openspec/specs/size-engine/spec.md#requirement-a-pixel-size-at-a-print-resolution-gives-its-print-size-in-inches-or-centimetres} */
export { printSize } from "./pixels";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-converted-length-is-written-to-the-hundredth} */
export { writeConverted, writeLength } from "./pixels";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-size-typed-in-centimetres-converts-to-pixels-through-inches} */
export { pixelsOf } from "./pixels";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-converter-offers-dpi-presets-with-a-use-each-and-300-dpi-as-the-default} */
export { DEFAULT_DPI, DPI_PRESETS, type DpiPreset } from "./pixels";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-presets-say-when-and-against-what-they-were-checked} */
export { DPI_CHECK } from "./pixels";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-converters-chart-lists-its-pixel-lengths} */
export { PIXEL_CHART } from "./pixels";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-typed-pixel-count-is-read-as-whole-pixels} */
export { type PixelRead, readPixels } from "./pixels";

/** {@link openspec/specs/size-engine/spec.md#requirement-every-dpi-gets-one-of-three-verdicts-with-a-word-each} */
export { type Verdict, VERDICTS } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-verdicts-say-when-and-against-what-they-were-checked} */
export { VERDICT_CHECK } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-dpi-checker-lists-its-print-sizes} */
export { type CheckerSize, DPI_SIZES } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-files-pixel-size-at-a-print-size-gives-its-dpi} */
export { printDpi, type PrintDpi } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-dpi-is-written-as-a-whole-number-rounded-down} */
export { writeDpi } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-file-gets-the-largest-listed-size-that-stays-sharp} */
export { type Largest, largestSharp } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-files-stored-dpi-is-read-from-its-header} */
export { storedDpi } from "./dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-header-cut-short-is-told-apart-from-one-with-no-density} */
export { headerCut } from "./dpi";

/** {@link openspec/specs/size-engine/spec.md#requirement-a-jpeg-or-png-file-gets-a-new-stored-dpi} */
export { MAX_STORED_DPI, setStoredDpi } from "./set-dpi";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-file-is-told-apart-as-a-jpeg-a-png-or-neither} */
export { dpiFormat, type DpiFormat } from "./set-dpi";

/** {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-holds-standard-canvas-sizes-for-prints-and-painting} */
export { CANVAS_GROUPS, CANVAS_SIZES, type CanvasGroup, type CanvasSize } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-each-canvas-size-says-what-it-is-sold-for} */
export { type CanvasSold } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-canvas-list-says-when-and-against-what-it-was-checked} */
export { CANVAS_CHECK } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-the-french-canvas-formats-run-from-0-to-120-in-three-series} */
export { FRENCH_FORMATS, type FrenchFormat, type FrenchSeries } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-each-french-series-has-a-use-and-a-usual-orientation} */
export { FRENCH_SERIES } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-canvases-come-in-two-depths} */
export { CANVAS_DEPTHS } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-wrapped-canvas-print-needs-a-file-larger-than-its-front} */
export { wrapFile } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-on-the-wall-scene-says-whether-it-clears-the-ceiling} */
export { canvasOnWall } from "./canvas";
/** {@link openspec/specs/size-engine/spec.md#requirement-a-canvas-too-tall-upright-is-shown-on-its-side} */
export { shownCanvas } from "./canvas";

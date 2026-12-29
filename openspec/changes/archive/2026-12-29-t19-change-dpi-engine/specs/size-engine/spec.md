# Spec Delta

## ADDED Requirements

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

# Spec Delta

## MODIFIED Requirements

### Requirement: Each tile shows its size's cut and opens it large

The four tiles SHALL be wallet, 4x6, 5x7 and 8x10, each showing the whole photo with the cut strips shaded and the kept part outlined, and its cut in whole percent, or "Nothing cut" when it cuts nothing. A tile SHALL be a toggle button named by its caption, its size and its cut, pressed when its size is the large one; pressing it SHALL show that size large.

#### Scenario: A camera photo

- **WHEN** the photo is 6000 × 4000
- **THEN** the tiles read "Wallet" "7% cut", "4×6" "Nothing cut", "5×7" "7% cut" and "8×10" "17% cut", and the 4x6 tile is named "4×6 Nothing cut"

#### Scenario: Pressing a tile

- **WHEN** the visitor presses the 8x10 tile on the sample
- **THEN** only the 8x10 tile and the "8×10" chip are pressed, and the readout reads "8x10 print, landscape", "10 × 8 in" and "8x10 cuts 6% of this photo, from the left and right."

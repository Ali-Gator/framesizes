## MODIFIED Requirements

### Requirement: The policies show when they last changed

The Privacy Policy, Terms of Use and Refund Policy SHALL show their content date only on the "Updated" line that ends every live page (seo-base, "Every live page shows when it last changed"). They SHALL NOT show a second date under the `h1`.

#### Scenario: The Privacy Policy's date

- **WHEN** `/privacy-policy` is requested
- **THEN** `main` holds exactly one `time` element, whose `datetime` equals the page's site map content date, after the text "Updated" at the end of the page, and no text in it reads "Last updated"

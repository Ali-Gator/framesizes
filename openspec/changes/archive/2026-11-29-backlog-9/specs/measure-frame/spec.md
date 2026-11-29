## ADDED Requirements

### Requirement: A step title reads as words in the server HTML

A wizard step heading that holds a desktop title and a phone title SHALL separate them with whitespace, so its text never runs two titles into one word. The visible title at each width SHALL stay as it is.

#### Scenario: The step 2 and step 3 headings

- **WHEN** `/measure-picture-frame` is requested
- **THEN** the step 2 heading's text, with whitespace collapsed, is "2. Enter the sizes Measure the inside at the back", and the step 3 heading's is "3. Your answer Your frame"

## MODIFIED Requirements

### Requirement: Pin mode switches itself once the button is pinned

While the page is in pin mode because of `?pinned=0`, has no hash, and knows at least one store id, it SHALL ask the extension for its status every 2 seconds while the tab is visible. While the tab is hidden it SHALL keep no timer running; when the tab becomes visible again it SHALL ask at once, then every 2 seconds. It asks each set store id, Chrome's first. When any reply says pinned, it SHALL do three things: switch to usage mode, stop asking, and drop `pinned` from the address without adding a history entry. Every other parameter and any hash stay, so a reload opens in usage mode. A mode picked by a hash SHALL never switch by itself.

#### Scenario: The visitor pins the button

- **GIVEN** the page is open at `?pinned=0` and the extension replies not pinned
- **WHEN** the extension's next reply says pinned
- **THEN** within 2 seconds the page is in usage mode and it sends no further status message

#### Scenario: A hidden tab waits, then asks on show

- **GIVEN** the page is open at `?pinned=0` and the extension replies not pinned
- **WHEN** the tab is hidden for 6 seconds, the extension starts to reply pinned, and the tab is shown again
- **THEN** no status message is sent and no timer is pending while the tab is hidden, and the page is in usage mode as soon as the first reply after showing arrives, without waiting 2 seconds

#### Scenario: The visitor asked for the pin steps

- **GIVEN** the page is open at `#pin` and the extension replies pinned
- **WHEN** 4 seconds pass
- **THEN** the page is still in pin mode

#### Scenario: The address after the self-switch

- **GIVEN** the page is open at `?pinned=0&utm_source=store` and the extension replies not pinned
- **WHEN** the extension's next reply says pinned
- **THEN** the address's query is `?utm_source=store`, the history length is unchanged, and the page is in usage mode

#### Scenario: The Edge package pins its button

- **GIVEN** a fixture Edge store id, the page open at `?pinned=0&store=edge`, and only the Edge id replying, not pinned
- **WHEN** the Edge id's next reply says pinned
- **THEN** within 2 seconds the page is in usage mode and the address's query is `?store=edge`

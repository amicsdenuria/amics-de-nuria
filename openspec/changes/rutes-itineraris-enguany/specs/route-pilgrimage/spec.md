## ADDED Requirements

### Requirement: Ordered annual routes with backward-compatible reads

The site MUST use the published annual selector at `currentRoute-3`. The selector MUST hold an ordered list of one or more distinct route references once the list is editable in Studio.

#### Scenario: An existing selector still has one reference

- **GIVEN** a published selector with the legacy `currentRoute` field and no `currentRoutes` field
- **WHEN** the annual section resolves its routes
- **THEN** it MUST show the previously selected route as a single card

#### Scenario: A draft has a separate selection during migration

- **GIVEN** a published selector and a draft with different legacy references
- **WHEN** the approved migration applies
- **THEN** each version MUST receive a one-element list containing its own reference
- **AND** the published card and the draft selection MUST retain their original routes and publication states

#### Scenario: The editor changes a document after simulation

- **GIVEN** an approved migration plan for one or more specific revisions
- **WHEN** an affected revision changes before application
- **THEN** the transaction MUST reject the stale patch without partially migrating the selector versions

#### Scenario: An editor reorders selected routes in Studio

- **GIVEN** a migrated selector with two or more routes and list editing enabled
- **WHEN** an editor changes the order in **Rutes d’enguany**
- **THEN** Studio MUST save the references in that order and preview the first route and the selection count
- **AND** Studio MUST require one or more distinct references before publication

### Requirement: Routes landing page and catalogue

The landing page MUST present up to two annual route cards in editor order and link to a searchable catalogue for browsing the whole selection.

#### Scenario: The annual selection has exactly two routes

- **GIVEN** two valid selected routes
- **WHEN** a visitor opens the landing page
- **THEN** the two routes MUST be available through separate tabs, with the first selected by default
- **AND** **Inscriu-te** MUST retain its current link and behavior

#### Scenario: The annual selection has three or more routes

- **GIVEN** three or more valid selected routes
- **WHEN** a visitor opens the landing page
- **THEN** the first two routes MUST be available through separate tabs
- **AND** the third tab MUST link to `/rutes-itineraris/rutes?seleccio=enguany`
- **AND** the catalogue MUST include the entire annual selection

#### Scenario: Browsing other pilgrimages

- **GIVEN** a route catalogue and an annual selection
- **WHEN** the visitor opens **Altres pelegrinatges**
- **THEN** the landing page MUST show up to six routes outside that selection
- **AND** **Veure totes les rutes** MUST open the unfiltered catalogue
- **AND** text, annual selection and comarca MUST be combinable in the catalogue

### Requirement: The guide and upcoming outings are reachable from the landing page

The landing page MUST offer the guide and the upcoming outings catalogue as distinct actions.

#### Scenario: The visitor opens the guide

- **GIVEN** the visitor is on the routes landing page
- **WHEN** they activate **Llegir la guia (PDF)** after the introductory section
- **THEN** the original guide MUST open in the browser's PDF viewer

#### Scenario: The visitor browses upcoming outings

- **GIVEN** the visitor is on the routes landing page
- **WHEN** they activate **Altres Sortides**
- **THEN** Agenda MUST open with the upcoming period and the `sortida` type selected, including when there are zero results
- **AND** the featured outing card MUST still link to its own activity

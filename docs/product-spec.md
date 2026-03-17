# ShadeMatch India MVP Product Spec

## Problem

Indian users with medium-to-deep brown skin tones often cannot reliably find equivalent shades across brands due to inconsistent undertone labels and naming.

## MVP Goal

Given a selected category, brand, product, and shade, return ranked alternative shades from other brands sold in India with confidence and practical context.

## Primary User Story

As a user, I can choose my current product shade and get alternatives with quality notes, price context, and buy links.

## In Scope

- Structured shade matching for foundation, concealer, lipstick, lip liner, blush powder, blush cream, colour corrector, and compact.
- Ranking with confidence score and label.
- India-first availability and price snapshots.
- Consumer-focused matching UX only (no admin surface).

## Out of Scope

- Image upload and computer vision.
- Live scraping.
- Payments.
- End-user auth.
- Admin panel workflows.

## Key UX Outcomes

- Fast, guided selection flow.
- Helpful confidence messaging.
- Clear shopping metadata.

## Ranking Inputs

- Category equality gate.
- Depth similarity.
- Undertone proximity.
- Finish and coverage similarity.
- Skin type compatibility.
- Manual overrides via `ShadeMatch`.

## Data Trust Strategy

- Seed realistic demo records.
- Mark lower-certainty mappings with weaker confidence labels.
- Preserve rationale in explanation and `matchBasis` JSON.

## Success Criteria

- User can find alternatives in < 30 seconds.
- Results include affordable and premium options.
- Catalog coverage feels credible across required categories.

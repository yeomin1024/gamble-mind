# Acceptance checklist

## Repository and import

- [ ] Opens without import errors in a supported Godot 4.x release.
- [ ] `gameplay_rules.json` validates and all defaults are editable without code changes.
- [ ] No generated cache or source DCC binaries are accidentally committed.

## Composition

- [ ] Player camera sees all 12 item slots, all three choice cards, both submission slots, and both far CRTs.
- [ ] There is no player dashboard and no center monitor.
- [ ] Far-left CRT shows only ECG and lives; far-right shows only remaining counts.
- [ ] Neither CRT contains a face portrait.

## Interaction and rules

- [ ] Only legal remaining choices can be submitted.
- [ ] Cards snap to the correct anchors and reveal simultaneously.
- [ ] Rock/paper/scissors outcome is correct for all nine input pairs.
- [ ] Life and stock updates occur once per resolved round.
- [ ] Each item status supports unchecked, clear, and cheat found.
- [ ] Status badge follows its object and uses shape plus color.

## Art and performance

- [ ] Scale matches the blueprint within 2%.
- [ ] Opponent hands contact the table without obvious sliding.
- [ ] Player hands and icons remain readable under final lighting.
- [ ] 1080p performance target is met with stable frame pacing.
- [ ] Reduced motion and reduced flicker options are present.

## Automated tests

- [ ] Outcome matrix unit test.
- [ ] Stock cannot become negative.
- [ ] Match ends at zero lives.
- [ ] Illegal phase transitions are rejected.
- [ ] Inspection state serializes to the expected enum.
- [ ] Seeded opponent decisions reproduce exactly.


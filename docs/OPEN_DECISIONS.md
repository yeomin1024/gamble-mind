# Open product decisions

These values are deliberately configurable in `data/gameplay_rules.json` because the conversation did not fully define them:

1. Does a draw consume both submitted cards?
2. How many inspections may each participant perform per round?
3. Can more than one cheat point exist on a side?
4. Is the sixth item slot reserved for loot, a consumable, or permanently empty?
5. How is the player's own life shown without a player dashboard: chair LEDs, wrist LEDs, audio, or another diegetic device?
6. What occurs when one choice stock reaches zero or all stock is exhausted?
7. Is opponent choice information ever revealed before lock, and if so, which cheat enables it?
8. Are glass/lighter consumables, passive cheat locations, or both?

Implementation should keep these behaviors data-driven and avoid adding new large screens before product confirmation.


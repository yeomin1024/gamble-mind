Studio paste files (ASCII only - safe against encoding problems / "got '?'" errors).
Open each file, select all (Ctrl+A), copy, paste into the matching Studio script:
  1_...ModuleScript.lua  -> ReplicatedStorage > Folder "Shared" > ModuleScript named "GambleCore"
  2_...Script.lua        -> ServerScriptService > Script
  3_...LocalScript.lua   -> StarterPlayer > StarterPlayerScripts > LocalScript
Korean text is written as \u{...} escapes, so the game still shows Korean in-game.

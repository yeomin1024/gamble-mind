Studio paste files (ASCII only - safe against encoding problems / "got '?'" errors).
Open each file, select all (Ctrl+A), copy, paste into the matching Studio script:
  1_...ModuleScript.lua  -> ReplicatedStorage > Folder "Shared" > ModuleScript named "GambleCore"
  2_...Script.lua        -> ServerScriptService > Script
  3_...LocalScript.lua   -> StarterPlayer > StarterPlayerScripts > LocalScript
Korean text is written as \u{...} escapes, so the game still shows Korean in-game.
Studio paste files v2: ASCII only, NO comments, and no question-mark character anywhere in the files.
If Studio still reports got '?', the pasted text differs from these files - copy lines 27-29 as shown in Studio.

--!nonstrict
-- VERSION: v0.1.0 ? 2026-12-18 ? Gamble Mind Roblox ????? UI (? UI v0.5.0 ? ????? ??). ?? ??? GUI ? ??? (??? ?? ??).
-- ?????? ??? ??? ???(GM.viewFor)? ???. ?? ??? ?? ???. ??/???, ?? ????? ?? ??.
-- ???: Roblox ? ?? ID ? ????? ?? SFX_IDS ? ??? ? ? ?? ??? ?? ID ? ??? ???? (?? ??? ??? ???).

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")

local GM = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("GambleCore")) -- ??/?(?? ?????)? ??
local Remotes = ReplicatedStorage:WaitForChild("GambleRemotes")
local ActionRemote = Remotes:WaitForChild("Action")
local StateRemote = Remotes:WaitForChild("State")
local CHEATS, CHEAT_IDS, CAT, ITEMS, ITEM_IDS = GM.CHEATS, GM.CHEAT_IDS, GM.CAT, GM.ITEMS, GM.ITEM_IDS

local SFX_IDS = { -- ?: click = "rbxassetid://1234567890"
  click = "", select = "", deal = "", shuffle = "", flip = "", win = "", lose = "", tie = "", gameWin = "", gameLose = "",
  coin = "", coinLand = "", alert = "", cheat = "", item = "", hit = "", miss = "", ready = "",
}

-- ---------- ?? ----------
local C = {
  ink = Color3.fromRGB(12, 22, 24), panel = Color3.fromRGB(44, 58, 60), panel2 = Color3.fromRGB(30, 42, 44), edge = Color3.fromRGB(63, 82, 84),
  cream = Color3.fromRGB(243, 236, 216), mut = Color3.fromRGB(157, 177, 173), gold = Color3.fromRGB(245, 197, 66),
  red = Color3.fromRGB(254, 95, 85), redD = Color3.fromRGB(184, 52, 44), blue = Color3.fromRGB(30, 155, 255), blueD = Color3.fromRGB(10, 95, 168),
  orange = Color3.fromRGB(255, 157, 28), orangeD = Color3.fromRGB(184, 98, 10), green = Color3.fromRGB(56, 198, 144), greenD = Color3.fromRGB(29, 122, 88),
  purple = Color3.fromRGB(154, 104, 234), purpleD = Color3.fromRGB(94, 56, 168), grey = Color3.fromRGB(108, 123, 125), greyD = Color3.fromRGB(69, 81, 83),
  suitRed = Color3.fromRGB(200, 48, 43), suitBlk = Color3.fromRGB(28, 34, 38),
}
local BTN = { red = { C.red, C.redD }, blue = { C.blue, C.blueD }, orange = { C.orange, C.orangeD }, green = { C.green, C.greenD }, purple = { C.purple, C.purpleD }, grey = { C.grey, C.greyD } }
local CATCOL = { order = "purple", peek = "blue", swap = "red" }
local FONT_B, FONT_D = Enum.Font.SourceSansBold, Enum.Font.Arcade
local REASON = {
  skill_limit = "\u{CD94}\u{AC00} \u{C2A4}\u{D0AC} " .. GM.MAX_SKILLS .. "\u{C885} \u{D55C}\u{B3C4} \u{CD08}\u{ACFC}", gauge_full = "\u{C758}\u{C2EC} \u{AC8C}\u{C774}\u{C9C0} \u{AC00}\u{B4DD}", banned = "\u{D0D0}\u{C9C0}\u{B2F9}\u{D574} \u{AE08}\u{C9C0}\u{B428}", used_this_round = "\u{C774}\u{BC88} \u{B77C}\u{C6B4}\u{B4DC}\u{C5D0} \u{C774}\u{BBF8} \u{C0AC}\u{C6A9}",
  phase = "\u{C9C0}\u{AE08}\u{C740} \u{C0AC}\u{C6A9} \u{BD88}\u{AC00}", nothing_to_peek = "\u{C0C1}\u{B300}\u{AC00} \u{C544}\u{C9C1} \u{D328}\u{AD50}\u{D658}\u{C744} \u{C548} \u{D568}", bad_card = "\u{C120}\u{D0DD}\u{D560} \u{C218} \u{C5C6}\u{B294} \u{CE74}\u{B4DC}", used = "\u{C774}\u{BBF8} \u{C0AC}\u{C6A9}\u{D568}", round_limit = "\u{B77C}\u{C6B4}\u{B4DC}\u{B2F9} \u{C544}\u{C774}\u{D15C} 1\u{AC1C}",
  nothing = "\u{C9C0}\u{AE08}\u{C740} \u{D6A8}\u{ACFC} \u{C5C6}\u{C74C}", not_owned = "\u{BCF4}\u{C720}\u{D558}\u{C9C0} \u{C54A}\u{C74C}",
}
local PHASE_NAME = { prep = "\u{D589}\u{B3D9} \u{C120}\u{D0DD}", review = "\u{BC1C}\u{AC01}\u{B7}\u{D0D0}\u{C9C0}", pick = "\u{CE74}\u{B4DC} \u{C120}\u{D0DD}", tamper = "\u{ACF5}\u{AC1C} \u{C804} \u{D655}\u{C778}", result = "\u{ACB0}\u{ACFC}", gameover = "\u{AC8C}\u{C784} \u{C885}\u{B8CC}" }
local PH_LABEL = { prep = "\u{D589}\u{B3D9} \u{C120}\u{D0DD}", review = "\u{D655}\u{C778}", pick = "\u{C120}\u{D0DD}", tamper = "\u{ACF5}\u{AC1C} \u{C804}" }

-- ---------- GUI ??? ----------
local player = Players.LocalPlayer
local gui = Instance.new("ScreenGui")
gui.Name = "GambleMindUI"; gui.ResetOnSpawn = false; gui.IgnoreGuiInset = true; gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling; gui.DisplayOrder = 10
gui.Parent = player:WaitForChild("PlayerGui")

local function mk(class, props, parent)
  local o = Instance.new(class)
  for k, v in pairs(props or {}) do o[k] = v end
  if parent then o.Parent = parent end
  return o
end
local function corner(o, r) return mk("UICorner", { CornerRadius = UDim.new(0, r) }, o) end
local function stroke(o, th, col) return mk("UIStroke", { Thickness = th or 3, Color = col or C.ink, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, o) end
local function label(parent, text, size, col, props)
  local l = mk("TextLabel", { BackgroundTransparency = 1, Text = text, TextSize = size, TextColor3 = col or C.cream, Font = FONT_B, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left,
    TextYAlignment = Enum.TextYAlignment.Top, Size = UDim2.new(1, 0, 0, size + 4) }, parent)
  for k, v in pairs(props or {}) do l[k] = v end
  return l
end
local function vlist(parent, pad, align)
  return mk("UIListLayout", { FillDirection = Enum.FillDirection.Vertical, Padding = UDim.new(0, pad or 6), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = align or Enum.HorizontalAlignment.Left }, parent)
end
local function hlist(parent, pad, wraps, hAlign)
  return mk("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, Padding = UDim.new(0, pad or 8), SortOrder = Enum.SortOrder.LayoutOrder, Wraps = wraps or false,
    HorizontalAlignment = hAlign or Enum.HorizontalAlignment.Center, VerticalAlignment = Enum.VerticalAlignment.Center }, parent)
end
local function panel(parent, props)
  local f = mk("Frame", { BackgroundColor3 = C.panel }, parent)
  for k, v in pairs(props or {}) do f[k] = v end
  corner(f, 12); stroke(f, 3, C.ink)
  return f
end
local function tween(o, t, goal, style, dir) local tw = TweenService:Create(o, TweenInfo.new(t, style or Enum.EasingStyle.Quad, dir or Enum.EasingDirection.Out), goal); tw:Play(); return tw end

-- ---------- ??? ----------
local soundOn = true
local soundCache = {}
local function sfx(name)
  local id = SFX_IDS[name]
  if not soundOn or not id or id == "" then return end
  local s = soundCache[name]
  if not s then s = mk("Sound", { SoundId = id, Volume = 0.5 }, gui); soundCache[name] = s end
  s:Play()
end

-- ---------- ??: ??? ?? ????? ? ? (???? ??) ----------
local bg = mk("Frame", { Name = "Background", Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.fromRGB(14, 44, 44), BorderSizePixel = 0, ZIndex = 0 }, gui)
local g1 = mk("UIGradient", { Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, Color3.fromRGB(14, 44, 44)), ColorSequenceKeypoint.new(0.5, Color3.fromRGB(30, 92, 80)), ColorSequenceKeypoint.new(1, Color3.fromRGB(84, 30, 66)) }) }, bg)
local bg2 = mk("Frame", { Name = "Swirl", Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.fromRGB(255, 255, 255), BackgroundTransparency = 0.55, BorderSizePixel = 0, ZIndex = 0 }, gui)
local g2 = mk("UIGradient", { Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, Color3.fromRGB(84, 30, 66)), ColorSequenceKeypoint.new(0.5, Color3.fromRGB(18, 30, 52)), ColorSequenceKeypoint.new(1, Color3.fromRGB(30, 92, 80)) }) }, bg2)
RunService.RenderStepped:Connect(function()
  local t = os.clock()
  g1.Rotation = (t * 6) % 360
  g2.Rotation = (-t * 4 + 90) % 360
end)

local root = mk("Frame", { Name = "Root", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 1 }, gui)
local overlay = mk("Frame", { Name = "Overlay", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = 50, Visible = false, Active = false }, gui)

local function clear(f) for _, c in ipairs(f:GetChildren()) do c:Destroy() end end

-- ---------- ?? ----------
local view = nil -- ??? ?? ???
local setup = { specialty = nil, items = {}, hand = GM.HAND_DEFAULT }
local sel, mode, logOpen = {}, "menu", false
local prevHand, prevSlot, lastVerdict, lastAlert = {}, { "", "" }, "", ""
local coinState = { doneSeed = nil, animating = false }
local function fire(name, payload) ActionRemote:FireServer(name, payload or {}) end
local function selList() local l = {}; for id in pairs(sel) do table.insert(l, id) end; table.sort(l); return l end
local function selCount() local n = 0; for _ in pairs(sel) do n += 1 end; return n end
local render

-- ---------- ?? / ?? ----------
local function button(parent, text, subText, colorKey, onClick, disabled, size)
  local cols = BTN[colorKey or "grey"]
  local b = mk("TextButton", { Size = size or UDim2.fromOffset(150, 58), BackgroundColor3 = cols[1], Text = "", AutoButtonColor = false, BorderSizePixel = 0, Active = not disabled }, parent)
  corner(b, 10); stroke(b, 3, C.ink)
  mk("UIGradient", { Color = ColorSequence.new(cols[1], cols[2]), Rotation = 90 }, b)
  local t = mk("TextLabel", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, subText and 0.6 or 1, 0), Text = text, TextSize = 20, Font = FONT_B, TextColor3 = Color3.new(1, 1, 1), ZIndex = 2 }, b)
  mk("UIStroke", { Thickness = 1.5, Color = C.ink, Transparency = 0.5 }, t)
  if subText then mk("TextLabel", { BackgroundTransparency = 1, Position = UDim2.fromScale(0, 0.58), Size = UDim2.fromScale(1, 0.36), Text = subText, TextSize = 13, Font = FONT_B, TextColor3 = Color3.fromRGB(255, 240, 220), ZIndex = 2, TextWrapped = true }, b) end
  if disabled then b.BackgroundTransparency = 0.45; t.TextTransparency = 0.4
  else
    local st = b:FindFirstChildOfClass("UIStroke")
    b.MouseEnter:Connect(function() if st then st.Color = C.gold end end)
    b.MouseLeave:Connect(function() if st then st.Color = C.ink end end)
    b.MouseButton1Click:Connect(function() sfx("click"); onClick() end)
  end
  return b
end

-- ???/???/?? ?? (??????? ??)
local function tile(parent, o)
  local col = BTN[o.color or "purple"]
  local b = mk("TextButton", { Size = UDim2.fromOffset(176, 214), BackgroundColor3 = o.item and Color3.fromRGB(74, 65, 48) or Color3.fromRGB(58, 74, 76), Text = "", AutoButtonColor = false, BorderSizePixel = 0 }, parent)
  corner(b, 12); stroke(b, o.on and 4 or 3, o.on and C.gold or C.ink)
  local _pad = mk("UIPadding", { PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 10), PaddingBottom = UDim.new(0, 8) }, b)
  local tag = mk("TextLabel", { BackgroundColor3 = col[1], Text = o.tag, TextSize = 14, Font = FONT_B, TextColor3 = Color3.new(1, 1, 1), Size = UDim2.fromOffset(#o.tag > 3 and 72 or 62, 20), ZIndex = 2 }, b)
  corner(tag, 6); stroke(tag, 2, C.ink)
  mk("TextLabel", { BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 26), Size = UDim2.new(1, 0, 0, 26), Text = o.name, TextSize = 22, Font = FONT_B, TextColor3 = C.cream, TextXAlignment = Enum.TextXAlignment.Left }, b)
  mk("TextLabel", { BackgroundTransparency = 1, Position = UDim2.fromOffset(0, 56), Size = UDim2.new(1, 0, 1, -92), Text = o.desc, TextSize = 14, Font = FONT_B, TextColor3 = Color3.fromRGB(207, 218, 215), TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top }, b)
  mk("TextLabel", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 0, 1, o.why and -16 or 0), Size = UDim2.new(1, 0, 0, 18), Text = o.cost or "", TextSize = 14, Font = FONT_B, TextColor3 = C.gold, TextXAlignment = Enum.TextXAlignment.Left }, b)
  if o.why then mk("TextLabel", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 1), Position = UDim2.fromScale(0, 1), Size = UDim2.new(1, 0, 0, 16), Text = o.why, TextSize = 13, Font = FONT_B, TextColor3 = Color3.fromRGB(255, 176, 168), TextXAlignment = Enum.TextXAlignment.Left }, b) end
  if o.star then
    local st = mk("TextLabel", { BackgroundColor3 = C.gold, Text = o.star, TextSize = 14, Font = FONT_B, TextColor3 = Color3.fromRGB(58, 40, 0), Size = UDim2.fromOffset(66, 22), AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, 6, 0, -8), Rotation = 6, ZIndex = 3 }, b)
    corner(st, 8); stroke(st, 3, C.ink)
  end
  if o.off then b.BackgroundTransparency = 0.45; b.Active = false
  else
    b.MouseEnter:Connect(function() tween(b, 0.12, { Rotation = -1.5 }) end)
    b.MouseLeave:Connect(function() tween(b, 0.12, { Rotation = 0 }) end)
    b.MouseButton1Click:Connect(function() sfx("click"); o.onClick() end)
  end
  return b
end
local function cheatTile(parent, id, o)
  local c = CHEATS[id]
  return tile(parent, { color = CATCOL[c.cat], tag = CAT[c.cat].name, name = c.name, desc = c.desc, cost = o.spec and "\u{C758}\u{C2EC}\u{D589}\u{B3D9} \u{C5C6}\u{C74C} \u{B7} \u{AC8C}\u{C774}\u{C9C0} 0" or ("\u{AC8C}\u{C774}\u{C9C0} +" .. c.cost),
    star = o.spec and "\u{2605} \u{D2B9}\u{AE30}" or nil, on = o.on, off = o.off, why = o.why, onClick = o.onClick })
end
local function itemTile(parent, id, o)
  local it = ITEMS[id]
  local phases = {}
  for _, p in ipairs(it.phases) do table.insert(phases, PH_LABEL[p]) end
  return tile(parent, { color = "orange", item = true, tag = "\u{C77C}\u{D68C}\u{C6A9}", name = it.name, desc = it.desc, cost = #it.phases == 4 and "\u{C5B8}\u{C81C}\u{B4E0} \u{C0AC}\u{C6A9}" or table.concat(phases, " \u{B7} "),
    star = o.on and "\u{C120}\u{D0DD}\u{B428}" or nil, on = o.on, off = o.off, why = o.why, onClick = o.onClick })
end

-- ---------- ?? ----------
local function suitColor(s) return (s == "\u{2665}" or s == "\u{2666}") and C.suitRed or C.suitBlk end
local function cardFace(btn, card, w, h)
  if type(card.r) == "number" then
    local col = suitColor(card.s)
    local function corners(parentFrame)
      mk("TextLabel", { BackgroundTransparency = 1, Position = UDim2.fromOffset(4, 2), Size = UDim2.fromOffset(w * 0.34, h * 0.17), Text = tostring(card.r), TextSize = math.floor(w * 0.24), Font = FONT_D, TextColor3 = col }, parentFrame)
      mk("TextLabel", { BackgroundTransparency = 1, Position = UDim2.fromOffset(4, h * 0.17), Size = UDim2.fromOffset(w * 0.34, h * 0.12), Text = card.s, TextSize = math.floor(w * 0.2), Font = FONT_B, TextColor3 = col }, parentFrame)
    end
    corners(btn)
    local br = mk("Frame", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, 0, 1, 0), Size = UDim2.fromOffset(w * 0.4, h * 0.32), Rotation = 180 }, btn)
    corners(br)
    mk("TextLabel", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = card.s, TextSize = math.floor(w * 0.56), Font = FONT_B, TextColor3 = col }, btn)
  else
    local king = card.r == "K"
    btn.BackgroundColor3 = king and Color3.fromRGB(240, 205, 96) or Color3.fromRGB(150, 120, 230)
    mk("UIGradient", { Color = king and ColorSequence.new(Color3.fromRGB(251, 227, 138), Color3.fromRGB(217, 165, 36)) or ColorSequence.new(Color3.fromRGB(201, 182, 255), Color3.fromRGB(108, 67, 196)), Rotation = 70 }, btn)
    local fg = king and Color3.fromRGB(74, 48, 0) or Color3.fromRGB(29, 10, 71)
    mk("TextLabel", { BackgroundTransparency = 1, Position = UDim2.fromOffset(5, 2), Size = UDim2.fromOffset(w * 0.4, h * 0.22), Text = card.r, TextSize = math.floor(w * 0.34), Font = FONT_D, TextColor3 = fg }, btn)
    local _br = mk("TextLabel", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(1, 1), Position = UDim2.new(1, -5, 1, -2), Size = UDim2.fromOffset(w * 0.4, h * 0.22), Text = card.r, TextSize = math.floor(w * 0.34), Font = FONT_D, TextColor3 = fg, Rotation = 180 }, btn)
    local tag = mk("TextLabel", { BackgroundColor3 = Color3.fromRGB(255, 255, 255), BackgroundTransparency = 0.7, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(w * 0.8, h * 0.2),
      Text = king and "\u{D0B9}" or "\u{C5D0}\u{C774}\u{C2A4}", TextSize = math.floor(w * 0.2), Font = FONT_B, TextColor3 = fg }, btn)
    corner(tag, 4); stroke(tag, 2, fg)
  end
end
local function cardBack(btn, w, h)
  btn.BackgroundColor3 = Color3.fromRGB(138, 31, 53)
  local inner = mk("Frame", { BackgroundColor3 = Color3.fromRGB(176, 42, 69), Position = UDim2.fromOffset(4, 4), Size = UDim2.new(1, -8, 1, -8) }, btn)
  corner(inner, 6); stroke(inner, 2, C.cream)
  mk("UIGradient", { Color = ColorSequence.new(Color3.fromRGB(190, 52, 80), Color3.fromRGB(120, 24, 44)), Rotation = 45 }, inner)
  local d = mk("Frame", { BackgroundColor3 = C.blue, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromOffset(w * 0.34, w * 0.34), Rotation = 45 }, inner)
  stroke(d, 3, C.ink)
end
-- o: back, can, selected, rot, z, onClick, peeked
local function makeCard(parent, card, w, h, o)
  local b = mk("TextButton", { Size = UDim2.fromOffset(w, h), BackgroundColor3 = C.cream, Text = "", AutoButtonColor = false, BorderSizePixel = 0, AnchorPoint = Vector2.new(0.5, 1),
    Rotation = o.rot or 0, ZIndex = o.z or 1, Active = o.can == true }, parent)
  corner(b, math.floor(w * 0.1))
  local st = stroke(b, 3, o.peeked and C.blue or C.ink)
  if o.back then cardBack(b, w, h) else cardFace(b, card, w, h) end
  if o.selected then st.Color = C.gold; st.Thickness = 5 end
  return b
end

-- ---------- ??? ----------
local function renderTitle()
  local sf = mk("ScrollingFrame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 8, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new() }, root)
  local col = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, -40, 0, 0), Position = UDim2.fromOffset(20, 20), AutomaticSize = Enum.AutomaticSize.Y }, sf)
  vlist(col, 14, Enum.HorizontalAlignment.Center)
  label(col, "GAMBLE MIND", 64, C.gold, { Font = FONT_D, TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 76), LayoutOrder = 1 })
  label(col, "\u{C0C1}\u{B300} \u{BAB0}\u{B798} \u{C18D}\u{C784}\u{C218}\u{B97C} \u{C4F0}\u{ACE0}, \u{C0C1}\u{B300}\u{C758} \u{C18D}\u{C784}\u{C218}\u{B97C} \u{C7A1}\u{C544}\u{B0B4}\u{B294} 1:1 \u{CE74}\u{B4DC} \u{B300}\u{ACB0}. \u{C591}\u{CABD} \u{BAA8}\u{B450} \u{D0B9}\u{ACFC} \u{C5D0}\u{C774}\u{C2A4}\u{B97C} \u{B4E4}\u{ACE0} \u{C2DC}\u{C791}\u{D558}\u{BA70}, \u{BAA8}\u{B4E0} \u{D589}\u{B3D9}\u{C740} \u{B3D9}\u{C2DC}\u{C5D0} \u{C9C4}\u{D589}\u{B429}\u{B2C8}\u{B2E4}.", 17, C.mut,
    { TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(0.8, 0, 0, 44), LayoutOrder = 2 })
  label(col, "\u{2460} \u{D2B9}\u{AE30} \u{C2A4}\u{D0AC} 1\u{AC1C} \u{B7} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C774} \u{BCF4}\u{C774}\u{C9C0} \u{C54A}\u{ACE0} \u{AC8C}\u{C774}\u{C9C0}\u{C5D0}\u{B3C4} \u{C601}\u{D5A5}\u{C774} \u{C5C6}\u{C2B5}\u{B2C8}\u{B2E4}", 18, C.cream, { TextXAlignment = Enum.TextXAlignment.Center, LayoutOrder = 3 })
  local row1 = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 4 }, col)
  hlist(row1, 14, true)
  for _, id in ipairs(CHEAT_IDS) do
    cheatTile(row1, id, { spec = setup.specialty == id, on = setup.specialty == id, onClick = function() setup.specialty = id; render(view) end })
  end
  label(col, ("\u{2461} \u{C77C}\u{D68C}\u{C6A9} \u{C544}\u{C774}\u{D15C} \u{CD5C}\u{B300} %d\u{AC1C} (%d/%d) \u{B7} \u{B9E4}\u{CE58} \u{B3D9}\u{C548} 1\u{BC88}\u{C529}, \u{B77C}\u{C6B4}\u{B4DC}\u{B2F9} 1\u{AC1C}"):format(GM.ITEM_SLOTS, #setup.items, GM.ITEM_SLOTS), 18, C.cream, { TextXAlignment = Enum.TextXAlignment.Center, LayoutOrder = 5 })
  local row2 = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 6 }, col)
  hlist(row2, 14, true)
  for _, id in ipairs(ITEM_IDS) do
    local idx = table.find(setup.items, id)
    itemTile(row2, id, { on = idx ~= nil, off = idx == nil and #setup.items >= GM.ITEM_SLOTS, onClick = function()
      if idx then table.remove(setup.items, idx) elseif #setup.items < GM.ITEM_SLOTS then table.insert(setup.items, id) end
      render(view)
    end })
  end
  local step = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.fromOffset(300, 44), LayoutOrder = 7 }, col)
  hlist(step, 12)
  label(step, "\u{C22B}\u{C790}\u{D328}", 20, C.cream, { Size = UDim2.fromOffset(60, 30), TextYAlignment = Enum.TextYAlignment.Center })
  button(step, "\u{2212}", nil, "grey", function() setup.hand = math.max(3, setup.hand - 1); render(view) end, false, UDim2.fromOffset(40, 36))
  label(step, tostring(setup.hand), 26, C.gold, { Size = UDim2.fromOffset(40, 30), Font = FONT_D, TextXAlignment = Enum.TextXAlignment.Center, TextYAlignment = Enum.TextYAlignment.Center })
  button(step, "+", nil, "grey", function() setup.hand = math.min(8, setup.hand + 1); render(view) end, false, UDim2.fromOffset(40, 36))
  local startHolder = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.fromOffset(260, 70), LayoutOrder = 8 }, col)
  button(startHolder, "\u{B9E4}\u{CE58} \u{C2DC}\u{C791}", setup.specialty and "\u{BA3C}\u{C800} \u{B3D9}\u{C804}\u{C744} \u{B358}\u{C9D1}\u{B2C8}\u{B2E4}" or "\u{D2B9}\u{AE30}\u{B97C} \u{BA3C}\u{C800} \u{ACE0}\u{B974}\u{C138}\u{C694}", "red", function()
    fire("StartMatch", { specialty = setup.specialty, items = setup.items, hand = setup.hand })
  end, setup.specialty == nil, UDim2.fromOffset(260, 66))
  label(col, "\u{ADDC}\u{CE59}: \u{B3D9}\u{C804} \u{B358}\u{C9C0}\u{AE30}\u{B97C} \u{B9DE}\u{D78C} \u{CABD}\u{C774} \u{C120}\u{ACF5}/\u{D6C4}\u{ACF5}\u{C744} \u{ACE0}\u{B985}\u{B2C8}\u{B2E4}. \u{B371} 2~9 \u{D7} 4\u{BB34}\u{B2AC}, \u{C22B}\u{C790}\u{D328} N\u{C7A5} + \u{D0B9}\u{B7}\u{C5D0}\u{C774}\u{C2A4}. \u{C22B}\u{C790} < \u{D0B9} < \u{C5D0}\u{C774}\u{C2A4} < \u{C22B}\u{C790}. \u{C22B}\u{C790}\u{D328}\u{B294} \u{C9C4} \u{CABD}\u{B9CC} \u{C18C}\u{BAA8}(\u{BB34}\u{C2B9}\u{BD80}\u{BA74} \u{B458} \u{B2E4}), \u{D0B9}/\u{C5D0}\u{C774}\u{C2A4}\u{AC00} \u{C9C0}\u{BA74} \u{ADF8} \u{AC8C}\u{C784} \u{D328}\u{BC30}, 3\u{AC8C}\u{C784} \u{C120}\u{CDE8}. \u{D589}\u{B3D9} \u{C120}\u{D0DD} \u{2192} \u{C154}\u{D50C} \u{2192} \u{BC1C}\u{AC01}\u{B7}\u{D0D0}\u{C9C0} \u{2192} \u{CE74}\u{B4DC} \u{B3D9}\u{C2DC} \u{C120}\u{D0DD} \u{2192} \u{ACF5}\u{AC1C} \u{C804} \u{D655}\u{C778} \u{2192} \u{ACF5}\u{AC1C}. \u{C5F0}\u{AD6C}/\u{AD50}\u{C721}\u{C6A9}\u{C774}\u{BA70} \u{C2E4}\u{C81C} \u{B3C4}\u{BC15}\u{B7}\u{D22C}\u{C790} \u{C870}\u{C5B8}\u{C774} \u{C544}\u{B2D9}\u{B2C8}\u{B2E4}.", 14, C.mut,
    { TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(0.8, 0, 0, 60), LayoutOrder = 9 })
end

-- ---------- ?? ----------
local function renderCoin(v)
  local box = panel(root, { Size = UDim2.fromOffset(520, 360), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.55) })
  local coin = mk("Frame", { BackgroundColor3 = Color3.fromRGB(224, 168, 40), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0, 90), Size = UDim2.fromOffset(110, 110), ZIndex = 3 }, box)
  corner(coin, 55); stroke(coin, 5, C.ink)
  local face = mk("TextLabel", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "\u{C55E}", TextSize = 42, Font = FONT_B, TextColor3 = Color3.fromRGB(90, 58, 0), ZIndex = 4 }, coin)
  local title = label(box, "", 28, C.gold, { Position = UDim2.fromOffset(20, 168), Size = UDim2.new(1, -40, 0, 36), TextXAlignment = Enum.TextXAlignment.Center })
  local body = label(box, "", 18, C.cream, { Position = UDim2.fromOffset(20, 208), Size = UDim2.new(1, -40, 0, 50), TextXAlignment = Enum.TextXAlignment.Center })
  local acts = mk("Frame", { BackgroundTransparency = 1, Position = UDim2.new(0, 20, 1, -92), Size = UDim2.new(1, -40, 0, 70) }, box)
  hlist(acts, 16)
  local function showFace(c) face.Text = c == "H" and "\u{C55E}" or "\u{B4A4}"; coin.BackgroundColor3 = c == "H" and Color3.fromRGB(224, 168, 40) or Color3.fromRGB(127, 160, 216) end

  if v.stage == "coin" then
    title.Text = "\u{B3D9}\u{C804} \u{B358}\u{C9C0}\u{AE30}"; body.Text = "\u{C55E}\u{BA74}\u{C774}\u{B098} \u{B4B7}\u{BA74}\u{C744} \u{B9DE}\u{D788}\u{BA74} \u{C120}\u{ACF5}/\u{D6C4}\u{ACF5}\u{C744} \u{C9C1}\u{C811} \u{ACE0}\u{B985}\u{B2C8}\u{B2E4}."
    button(acts, "\u{C55E}\u{BA74}", nil, "orange", function() fire("CoinGuess", { guess = "H" }) end)
    button(acts, "\u{B4B7}\u{BA74}", nil, "blue", function() fire("CoinGuess", { guess = "T" }) end)
    return
  end
  -- ??? ??? ?: ? ?? ???? ?? ??
  if coinState.doneSeed ~= v.seed then
    coinState.animating = true; title.Text = "\u{B3D9}\u{C804}\u{C774} \u{B3CC}\u{C544}\u{AC11}\u{B2C8}\u{B2E4}\u{2026}"; sfx("coin")
    task.spawn(function()
      for i = 1, 7 do
        tween(coin, 0.18, { Size = UDim2.fromOffset(8, 110) }).Completed:Wait()
        showFace(i % 2 == 1 and "T" or "H")
        tween(coin, 0.18, { Size = UDim2.fromOffset(110, 110) }).Completed:Wait()
      end
      showFace(v.coin)
      coinState.animating = false; coinState.doneSeed = v.seed
      sfx("coinLand")
      if view then render(view) end
    end)
    tween(coin, 1.2, { Position = UDim2.new(0.5, 0, 0, 20) }, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
    return
  end
  showFace(v.coin)
  if v.stage == "order" then
    title.Text = (v.coin == "H" and "\u{C55E}\u{BA74}!" or "\u{B4B7}\u{BA74}!")
    if v.coinWinner == "me" then
      body.Text = "\u{B9DE}\u{D614}\u{C2B5}\u{B2C8}\u{B2E4}. \u{C120}\u{ACF5}\u{ACFC} \u{D6C4}\u{ACF5} \u{C911} \u{ACE0}\u{B974}\u{C138}\u{C694}."
      button(acts, "\u{C120}\u{ACF5}", nil, "red", function() fire("Order", { first = true }) end)
      button(acts, "\u{D6C4}\u{ACF5}", nil, "blue", function() fire("Order", { first = false }) end)
    else body.Text = "\u{BE57}\u{B098}\u{AC14}\u{C2B5}\u{B2C8}\u{B2E4}. \u{C0C1}\u{B300}\u{AC00} \u{C21C}\u{C11C}\u{B97C} \u{ACE0}\u{B974}\u{B294} \u{C911}\u{2026}" end
  else
    title.Text = v.coinWinner == "me" and "\u{B0B4}\u{AC00} \u{C21C}\u{C11C}\u{B97C} \u{ACE8}\u{B790}\u{C2B5}\u{B2C8}\u{B2E4}" or "\u{C0C1}\u{B300}\u{AC00} \u{C21C}\u{C11C}\u{B97C} \u{ACE8}\u{B790}\u{C2B5}\u{B2C8}\u{B2E4}"
    body.Text = ("1\u{AC8C}\u{C784} \u{C120}\u{ACF5}: %s \u{B7} \u{C774}\u{D6C4} \u{AC8C}\u{C784}\u{B9C8}\u{B2E4} \u{AD50}\u{B300}\u{D569}\u{B2C8}\u{B2E4}."):format(v.first == "me" and "\u{B098}" or "\u{C0C1}\u{B300}")
    button(acts, "\u{AC8C}\u{C784} \u{C2DC}\u{C791}", nil, "orange", function() fire("BeginGame") end, false, UDim2.fromOffset(200, 60))
  end
end

-- ---------- ??? / ?? ----------
local function closeOverlay() clear(overlay); overlay.Visible = false end
local function openTray(title, sub, builder, width)
  clear(overlay); overlay.Visible = true
  local _dim = mk("TextButton", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = Color3.fromRGB(5, 12, 12), BackgroundTransparency = 0.28, Text = "", AutoButtonColor = false, BorderSizePixel = 0, ZIndex = 50 }, overlay)
  local p = panel(overlay, { Size = UDim2.fromOffset(width or 960, 0), AutomaticSize = Enum.AutomaticSize.Y, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), ZIndex = 51 })
  p.BackgroundColor3 = C.panel
  mk("UISizeConstraint", { MaxSize = Vector2.new(math.huge, gui.AbsoluteSize.Y - 40) }, p)
  mk("UIPadding", { PaddingLeft = UDim.new(0, 18), PaddingRight = UDim.new(0, 18), PaddingTop = UDim.new(0, 14), PaddingBottom = UDim.new(0, 14) }, p)
  vlist(p, 8, Enum.HorizontalAlignment.Center)
  label(p, title, 26, C.gold, { LayoutOrder = 1, Size = UDim2.new(1, 0, 0, 32) })
  label(p, sub, 15, C.mut, { LayoutOrder = 2, Size = UDim2.new(1, 0, 0, 38) })
  local grid = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 3 }, p)
  hlist(grid, 12, true)
  builder(grid)
  local acts = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 64), LayoutOrder = 4 }, p)
  hlist(acts, 12)
  return acts
end
local function trayClose(acts) button(acts, "\u{B2EB}\u{AE30}", nil, "grey", function() mode = "menu"; sel = {}; render(view) end, false, UDim2.fromOffset(120, 50)) end

local function showCheatTray(v)
  local g = v.game
  local used = #v.skills.me > 0 and table.concat((function() local t = {}; for _, id in ipairs(v.skills.me) do table.insert(t, CHEATS[id].name) end; return t end)(), ", ") or "\u{C5C6}\u{C74C}"
  local acts = openTray("\u{C18D}\u{C784}\u{C218} \u{C0AC}\u{C6A9}", ("\u{2605}\u{D2B9}\u{AE30}\u{B294} \u{D56D}\u{C0C1} \u{C0AC}\u{C6A9} \u{AC00}\u{B2A5}\u{D569}\u{B2C8}\u{B2E4}. \u{CD94}\u{AC00} \u{C2A4}\u{D0AC} \u{C0AC}\u{C6A9}: %s (%d/%d\u{C885}). \u{C0AC}\u{C6A9} \u{C2DC} \u{C758}\u{C2EC} \u{AC8C}\u{C774}\u{C9C0}\u{AC00} \u{C624}\u{B974}\u{ACE0} \u{BC1C}\u{AC01}\u{B960} = \u{AC8C}\u{C774}\u{C9C0}\u{F7}5 (\u{C9C0}\u{AE08} %d%%). \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C740} \u{C154}\u{D50C} \u{B4A4} \u{D655}\u{C778} \u{AD6C}\u{AC04}\u{C5D0}\u{C11C} \u{C0C1}\u{B300}\u{C5D0}\u{AC8C} \u{ACF5}\u{AC1C}\u{B429}\u{B2C8}\u{B2E4}."):format(used, #v.skills.me, GM.MAX_SKILLS, math.floor(v.gauge.me / GM.GAUGE_MAX * 100 + 0.5)),
    function(grid)
      for _, id in ipairs(CHEAT_IDS) do
        local whyCode = g.cheatWhy[id]
        cheatTile(grid, id, { spec = v.specialty == id, off = whyCode ~= nil and whyCode ~= false, why = whyCode and (REASON[whyCode] or whyCode) or nil, onClick = function()
          if id == "swap" then
            if g.swapWhy then return end
            mode = "cheat-swap"; sel = {}; render(view)
          else mode = "menu"; fire("Cheat", { id = id }); render(view) end
        end })
      end
    end)
  trayClose(acts)
end
local function showItemTray(v)
  local g = v.game
  local acts = openTray("\u{C77C}\u{D68C}\u{C6A9} \u{C544}\u{C774}\u{D15C}", "\u{B9E4}\u{CE58} \u{B3D9}\u{C548} \u{C544}\u{C774}\u{D15C}\u{B9C8}\u{B2E4} 1\u{BC88}\u{C529}, \u{D55C} \u{B77C}\u{C6B4}\u{B4DC}\u{C5D0} 1\u{AC1C}\u{AE4C}\u{C9C0} \u{C4F8} \u{C218} \u{C788}\u{C2B5}\u{B2C8}\u{B2E4}. \u{C18D}\u{C784}\u{C218}\u{AC00} \u{C544}\u{B2C8}\u{BBC0}\u{B85C} \u{AC8C}\u{C774}\u{C9C0}\u{AC00} \u{C624}\u{B974}\u{C9C0} \u{C54A}\u{ACE0} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{B3C4} \u{B098}\u{C624}\u{C9C0} \u{C54A}\u{C2B5}\u{B2C8}\u{B2E4}. \u{C0C1}\u{B300}\u{C5D0}\u{AC8C}\u{B294} \u{C0AC}\u{C6A9} \u{C0AC}\u{C2E4}\u{B9CC} \u{BCF4}\u{C785}\u{B2C8}\u{B2E4}.", function(grid)
    for _, it in ipairs(v.items.me) do
      local whyCode = g.itemWhy[it.id]
      itemTile(grid, it.id, { off = whyCode ~= nil and whyCode ~= false, why = whyCode and (REASON[whyCode] or whyCode) or nil, onClick = function() mode = "menu"; fire("Item", { id = it.id }); render(view) end })
    end
  end, 520)
  trayClose(acts)
end
local function showAccuseTray(v)
  local g = v.game
  local acts = openTray(g.blindMode and "\u{BB34}\u{AD00} \u{D0D0}\u{C9C0}" or "\u{D0D0}\u{C9C0}", ("\u{C0C1}\u{B300}\u{AC00} \u{C4F4} \u{C18D}\u{C784}\u{C218}\u{B97C} \u{ACE0}\u{B974}\u{C138}\u{C694}. \u{B9DE}\u{D788}\u{BA74} \u{ADF8} \u{C18D}\u{C784}\u{C218}\u{AC00} \u{AE08}\u{C9C0}\u{B418}\u{ACE0}, \u{BE57}\u{B098}\u{AC00}\u{BA74} \u{D0D0}\u{C9C0} \u{D69F}\u{C218}\u{AC00} \u{C904}\u{C5B4}\u{B4ED}\u{B2C8}\u{B2E4} (\u{B0A8}\u{C740} %d\u{D68C}). %s"):format(v.detects.me, g.blindMode and "\u{BB34}\u{AD00} \u{D0D0}\u{C9C0}\u{B294} \u{B9E4}\u{CE58}\u{C5D0} 1\u{BC88}, \u{C228}\u{C740} \u{D2B9}\u{AE30}\u{B3C4} \u{C801}\u{C911}\u{D560} \u{C218} \u{C788}\u{C2B5}\u{B2C8}\u{B2E4}." or ""), function(grid)
    for _, id in ipairs(CHEAT_IDS) do cheatTile(grid, id, { onClick = function() mode = "menu"; fire("Accuse", { id = id }); render(view) end }) end
  end)
  trayClose(acts)
end
local function showPending(v)
  local g = v.game
  local lines = {}
  for _, a in ipairs(g.pending) do table.insert(lines, ("%s \u{B7} \u{C0C1}\u{B300}\u{AC00} %s"):format(a.round == 0 and "\u{C154}\u{D50C} \u{C804}" or ("R" .. a.round), a.action)) end
  local acts = openTray("\u{26A0} \u{C758}\u{C2EC}\u{C2A4}\u{B7EC}\u{C6B4} \u{D589}\u{B3D9}", table.concat(lines, "\n") .. ("\n\u{C18D}\u{C784}\u{C218}\u{B97C} \u{D0D0}\u{C9C0}\u{D560}\u{AE4C}\u{C694}? (\u{B0A8}\u{C740} %d\u{D68C} \u{B7} \u{BE57}\u{B098}\u{AC00}\u{BA74} \u{2212}1)"):format(v.detects.me), function() end, 460)
  button(acts, "\u{D0D0}\u{C9C0}\u{D55C}\u{B2E4}", nil, "green", function() fire("AskYes"); mode = "accuse"; render(view) end, false, UDim2.fromOffset(150, 52))
  button(acts, "\u{B118}\u{C5B4}\u{AC04}\u{B2E4}", nil, "grey", function() fire("AskNo") end, false, UDim2.fromOffset(150, 52))
end

-- ---------- ?? ?? ----------
local function chipsRow(parent, n)
  local f = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 20) }, parent)
  hlist(f, 4, false, Enum.HorizontalAlignment.Left)
  for i = 1, GM.GAUGE_MAX do
    local on = i <= n
    local colr = i <= 2 and C.green or (i <= 4 and C.orange or C.red)
    local c = mk("Frame", { Size = UDim2.fromOffset(18, 18), BackgroundColor3 = on and colr or Color3.fromRGB(23, 34, 36) }, f)
    corner(c, 4); stroke(c, 2, C.ink)
  end
end
local function kv(parent, text, col) return label(parent, text, 14, col or C.mut, { AutomaticSize = Enum.AutomaticSize.Y, Size = UDim2.new(1, 0, 0, 16) }) end

local function renderSidebar(v, g, AS)
  local side = mk("ScrollingFrame", { Position = UDim2.fromOffset(10, 10), Size = UDim2.new(0, 230, 1, -20), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 4, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new() }, root)
  vlist(side, 10)
  label(side, "GAMBLE\nMIND", 22, C.gold, { Font = FONT_D, Size = UDim2.new(1, 0, 0, 56), LayoutOrder = 1 })
  local function box(order) local p = panel(side, { Size = UDim2.new(1, -6, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = order }); mk("UIPadding", { PaddingLeft = UDim.new(0, 10), PaddingRight = UDim.new(0, 10), PaddingTop = UDim.new(0, 8), PaddingBottom = UDim.new(0, 8) }, p); vlist(p, 4); return p end
  local b1 = box(2)
  label(b1, ("\u{AC8C}\u{C784} %d \u{B7} %s"):format(g.no, g.round == 0 and "\u{C2DC}\u{C791}" or ("R" .. g.round)), 17, C.cream, { TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 22) })
  local ph = label(b1, PHASE_NAME[g.phase], 14, Color3.fromRGB(42, 23, 0), { BackgroundTransparency = 0, BackgroundColor3 = C.gold, TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 20) }); corner(ph, 6)
  for _, who in ipairs({ { "\u{B098}", g.first == "me" }, { "\u{C0C1}\u{B300}", g.first == "foe" } }) do
    local r = label(b1, ("%s  \u{B7}  %s"):format(who[1], who[2] and "\u{C120}\u{ACF5}" or "\u{D6C4}\u{ACF5}"), 16, who[2] and Color3.fromRGB(255, 233, 160) or Color3.fromRGB(221, 196, 255),
      { BackgroundTransparency = 0, BackgroundColor3 = who[2] and Color3.fromRGB(122, 93, 18) or Color3.fromRGB(75, 42, 99), Size = UDim2.new(1, 0, 0, 26), TextYAlignment = Enum.TextYAlignment.Center }); corner(r, 8); stroke(r, 2, C.ink)
  end
  local b2 = box(3)
  label(b2, ("%d : %d"):format(v.wins.me, v.wins.foe), 28, C.cream, { Font = FONT_D, TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 34) })
  kv(b2, ("\u{C120}\u{CDE8} %d\u{C2B9}"):format(v.goal)).TextXAlignment = Enum.TextXAlignment.Center
  local b3 = box(4)
  label(b3, "\u{B098}", 15, C.blue, { Size = UDim2.new(1, 0, 0, 18) }); chipsRow(b3, v.gauge.me)
  kv(b3, ("\u{BC1C}\u{AC01}\u{B960} %d%%   \u{D0D0}\u{C9C0} %d/2"):format(math.floor(v.gauge.me / GM.GAUGE_MAX * 100 + 0.5), v.detects.me), C.cream)
  kv(b3, "\u{2605}\u{D2B9}\u{AE30} " .. CHEATS[v.specialty].name, C.cream)
  local names = {}; for _, id in ipairs(v.skills.me) do table.insert(names, CHEATS[id].name) end
  kv(b3, ("\u{CD94}\u{AC00} %d/%d%s"):format(#v.skills.me, GM.MAX_SKILLS, #names > 0 and (" \u{B7} " .. table.concat(names, ", ")) or ""))
  if #v.banned.me > 0 then local t = {}; for _, id in ipairs(v.banned.me) do table.insert(t, CHEATS[id].name) end; kv(b3, "\u{AE08}\u{C9C0}\u{B428} " .. table.concat(t, ", "), Color3.fromRGB(255, 176, 168)) end
  local itemNames = {}
  for _, it in ipairs(v.items.me) do table.insert(itemNames, (it.used and "\u{2717} " or "\u{25CF} ") .. ITEMS[it.id].name) end
  kv(b3, "\u{C544}\u{C774}\u{D15C}: " .. (#itemNames > 0 and table.concat(itemNames, "  ") or "\u{C5C6}\u{C74C}"), C.orange)
  local b4 = box(5)
  label(b4, "\u{C0C1}\u{B300}", 15, C.red, { Size = UDim2.new(1, 0, 0, 18) }); chipsRow(b4, v.gauge.foe)
  kv(b4, ("\u{BC1C}\u{AC01}\u{B960} %d%%   \u{D0D0}\u{C9C0} %d/2"):format(math.floor(v.gauge.foe / GM.GAUGE_MAX * 100 + 0.5), v.detects.foe), C.cream)
  kv(b4, ("\u{CD94}\u{AC00}\u{C2A4}\u{D0AC} %d/%d   \u{C544}\u{C774}\u{D15C} %d\u{AC1C} \u{B0A8}\u{C74C}"):format(v.skills.foeCount, GM.MAX_SKILLS, v.items.foeLeft))
  if #v.banned.foe > 0 then local t = {}; for _, id in ipairs(v.banned.foe) do table.insert(t, CHEATS[id].name) end; kv(b4, "\u{AE08}\u{C9C0}\u{C2DC}\u{D0B4} " .. table.concat(t, ", ")) end
  if g.scout then kv(b4, ("\u{C815}\u{CC30} \u{D3C9}\u{ADE0} %s \u{B7} \u{CD5C}\u{ACE0} %d (%s)"):format(tostring(g.scout.avg), g.scout.max, g.scout.round == 0 and "\u{C2DC}\u{C791}" or ("R" .. g.scout.round)), C.cream) end
  local row = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, -6, 0, 40), LayoutOrder = 6 }, side)
  hlist(row, 6, false, Enum.HorizontalAlignment.Left)
  button(row, logOpen and "\u{AE30}\u{B85D} \u{B2EB}\u{AE30}" or "\u{AE30}\u{B85D}", nil, "grey", function() logOpen = not logOpen; render(view) end, false, UDim2.fromOffset(70, 34))
  button(row, soundOn and "\u{C18C}\u{B9AC} \u{CF2C}" or "\u{C18C}\u{B9AC} \u{B054}", nil, "grey", function() soundOn = not soundOn; render(view) end, false, UDim2.fromOffset(70, 34))
  button(row, "\u{C0C8} \u{B9E4}\u{CE58}", nil, "grey", function() fire("Quit") end, false, UDim2.fromOffset(70, 34))
end

local function renderLog(v, AS)
  local p = panel(root, { AnchorPoint = Vector2.new(1, 0), Position = UDim2.new(1, -10, 0, 10), Size = UDim2.new(0, 300, 1, -20) })
  local sf = mk("ScrollingFrame", { Position = UDim2.fromOffset(8, 8), Size = UDim2.new(1, -16, 1, -16), BackgroundColor3 = Color3.fromRGB(10, 18, 19), BorderSizePixel = 0, ScrollBarThickness = 5, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new() }, p)
  corner(sf, 8)
  mk("UIPadding", { PaddingLeft = UDim.new(0, 6), PaddingRight = UDim.new(0, 6), PaddingTop = UDim.new(0, 6), PaddingBottom = UDim.new(0, 6) }, sf)
  vlist(sf, 4)
  for i, e in ipairs(v.feed) do
    local col = e.side == "me" and Color3.fromRGB(212, 235, 255) or e.side == "foe" and Color3.fromRGB(255, 217, 212) or Color3.fromRGB(255, 233, 176)
    label(sf, e.text, 15, col, { AutomaticSize = Enum.AutomaticSize.Y, Size = UDim2.new(1, 0, 0, 18), LayoutOrder = i })
  end
  task.defer(function() sf.CanvasPosition = Vector2.new(0, sf.AbsoluteCanvasSize.Y) end)
end

local function renderGame(v)
  local g = v.game
  local ph = g.phase
  local AS = gui.AbsoluteSize
  local sidebarW, logW = 250, logOpen and 310 or 0
  local mainW = math.max(300, AS.X - sidebarW - logW - 20)
  local H = AS.Y - 20
  local cw = math.clamp(math.floor(math.min(mainW * 0.11, (H - 290) / 2.78 / 1.4)), 40, 96)
  local ch = math.floor(cw * 1.4)
  local canSelPick = ph == "pick" and g.pick == nil
  local win = ph == "review" or ph == "tamper"

  -- ?? ?? (?? ??? ??? ??? ? ??)
  if (mode == "accuse" and (g.accuseWhy ~= nil or not win)) or (mode == "cheat-swap" and (ph ~= "tamper" or g.done.me)) or ((mode == "cheat" or mode == "item") and g.done.me) then mode = "menu" end
  local handIds = {}
  for _, c in ipairs(g.hand) do handIds[c.id] = true end
  for id in pairs(sel) do if not handIds[id] then sel[id] = nil end end
  if not canSelPick and mode ~= "cheat-swap" then sel = {} end

  renderSidebar(v, g, AS)
  if logOpen then renderLog(v, AS) end

  local main = mk("Frame", { Position = UDim2.fromOffset(sidebarW, 10), Size = UDim2.fromOffset(mainW, H), BackgroundTransparency = 1 }, root)
  local foeH, feltH, handH, dockH = math.floor(ch * 0.56) + 40, ch + 120, ch + 70, 112
  local foeZ = mk("Frame", { Size = UDim2.new(1, 0, 0, foeH), BackgroundTransparency = 1 }, main)
  local felt = panel(main, { Position = UDim2.fromOffset(0, foeH + 4), Size = UDim2.new(1, 0, 0, feltH), BackgroundColor3 = Color3.fromRGB(10, 28, 28) })
  felt.BackgroundTransparency = 0.25
  local handZ = mk("Frame", { Position = UDim2.fromOffset(0, foeH + feltH + 8), Size = UDim2.new(1, 0, 0, handH), BackgroundTransparency = 1 }, main)
  local dock = mk("Frame", { AnchorPoint = Vector2.new(0, 1), Position = UDim2.fromScale(0, 1), Size = UDim2.new(1, 0, 0, dockH), BackgroundTransparency = 1 }, main)

  -- ?? ??? (??)
  local foeRemain = math.max(0, g.foeCount - ((g.foePicked and ph ~= "result" and ph ~= "gameover") and 1 or 0))
  label(foeZ, ("\u{C0C1}\u{B300} \u{B7} %d\u{C7A5} \u{B0A8}\u{C74C}"):format(foeRemain), 15, C.mut, { Size = UDim2.new(1, 0, 0, 18) })
  local fw, fh = math.floor(cw * 0.56), math.floor(ch * 0.56)
  for i = 1, foeRemain do
    local off = i - (foeRemain + 1) / 2
    makeCard(foeZ, nil, fw, fh, { back = true, rot = -off * 2.2, z = i }).Position = UDim2.new(0.5, off * fw * 0.5, 0, fh + 22)
  end
  if #g.known > 0 then
    local pk = mk("Frame", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0), Position = UDim2.new(0, 0, 0, 20), Size = UDim2.fromOffset(fw * (#g.known + 1), fh + 8) }, foeZ)
    label(pk, "\u{C5FF}\u{BCF8} \u{D328}", 13, C.blue, { Size = UDim2.fromOffset(60, 16) })
    for i, c in ipairs(g.known) do makeCard(pk, c, fw, fh, { peeked = true, z = i }).Position = UDim2.fromOffset(34 + i * (fw + 4), fh + 4) end
  end

  -- ??: ?? ? ? + VS
  local showFoe = ph == "result" or ph == "gameover"
  local slotW, slotH = math.floor(cw * 1.06), math.floor(ch * 1.06)
  local function slot(xScale, tagText, glow)
    local s = mk("Frame", { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(xScale, 0, 0, 22), Size = UDim2.fromOffset(slotW, slotH), BackgroundTransparency = 1 }, felt)
    corner(s, 12); stroke(s, 3, glow and C.gold or Color3.fromRGB(110, 120, 112)).Transparency = glow and 0 or 0.5
    local tg = label(s, tagText, 13, C.cream, { BackgroundTransparency = 0, BackgroundColor3 = glow and C.gold or C.ink, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0), Size = UDim2.fromOffset(90, 18), TextXAlignment = Enum.TextXAlignment.Center })
    if glow then tg.TextColor3 = Color3.fromRGB(42, 23, 0) end
    corner(tg, 6)
    return s
  end
  local foeReady = g.foePicked and g.pick == nil and ph == "pick"
  local sFoe = slot(0.32, foeReady and "\u{C0C1}\u{B300} \u{C120}\u{D0DD} \u{C644}\u{B8CC}" or "\u{C0C1}\u{B300}", foeReady)
  local sMe = slot(0.68, "\u{B098}", false)
  label(felt, "VS", 26, C.gold, { Font = FONT_D, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, 22 + slotH / 2 - 14), Size = UDim2.fromOffset(60, 30), TextXAlignment = Enum.TextXAlignment.Center })
  local k1 = g.foePicked and ((showFoe and g.foePick) and (g.foePick.id .. "F") or "B") or ""
  local k0 = g.pick and g.pick.id or ""
  if g.foePicked then
    local c = makeCard(sFoe, g.foePick, cw, ch, { back = not (showFoe and g.foePick), z = 2 })
    c.Position = UDim2.fromScale(0.5, 0.97)
    if k1 ~= prevSlot[2] then
      if showFoe then sfx("flip"); c.Size = UDim2.fromOffset(6, ch); tween(c, 0.3, { Size = UDim2.fromOffset(cw, ch) }, Enum.EasingStyle.Back)
      else sfx("deal"); local p0 = c.Position; c.Position = p0 - UDim2.fromOffset(0, 140); tween(c, 0.3, { Position = p0 }, Enum.EasingStyle.Back) end
    end
  end
  if g.pick then
    local c = makeCard(sMe, g.pick, cw, ch, { z = 2 })
    c.Position = UDim2.fromScale(0.5, 0.97)
    if k0 ~= prevSlot[1] then local p0 = c.Position; c.Position = p0 + UDim2.fromOffset(0, 160); tween(c, 0.3, { Position = p0 }, Enum.EasingStyle.Back) end
  end
  prevSlot = { k0, k1 }

  -- ?? ?? / ???? / ??
  local y = 22 + slotH + 8
  if showFoe and g.result then
    local r = g.result
    local key = ("%d-%d-%s"):format(g.no, g.round, ph)
    local head = r.winner == nil and "\u{BB34}\u{C2B9}\u{BD80} \u{B7} \u{B458} \u{B2E4} \u{C18C}\u{BAA8}" or (r.winner == "me" and "\u{B77C}\u{C6B4}\u{B4DC} \u{C2B9}\u{B9AC} \u{B7} \u{C0C1}\u{B300} \u{CE74}\u{B4DC} \u{C18C}\u{BAA8}" or "\u{B77C}\u{C6B4}\u{B4DC} \u{D328}\u{BC30} \u{B7} \u{B0B4} \u{CE74}\u{B4DC} \u{C18C}\u{BAA8}")
    local extra = {}
    if #r.shielded > 0 then local t = {}; for _, s2 in ipairs(r.shielded) do table.insert(t, s2 == "me" and "\u{B0B4}" or "\u{C0C1}\u{B300}") end; table.insert(extra, "\u{BC29}\u{D328} \u{BC1C}\u{B3D9}: " .. table.concat(t, "\u{B7}") .. " \u{C22B}\u{C790}\u{D328} \u{BCF4}\u{D638}") end
    if r.doubled then table.insert(extra, ("\u{B354}\u{BE14} \u{B2E4}\u{C6B4}: %s %s \u{CD94}\u{AC00} \u{C18C}\u{BAA8}"):format(r.doubled.side == "me" and "\u{B0B4}" or "\u{C0C1}\u{B300}", (r.doubled.card.s or "") .. tostring(r.doubled.card.r))) end
    if r.gameWinner then table.insert(extra, ("%s \u{B9E4}\u{CE58} %d : %d%s"):format(r.gameWinner == "me" and "\u{AC8C}\u{C784} \u{C2B9}\u{B9AC}!" or "\u{AC8C}\u{C784} \u{D328}\u{BC30}\u{2026}", v.wins.me, v.wins.foe, v.over and (v.winner == "me" and " \u{B7} \u{B9E4}\u{CE58} \u{C6B0}\u{C2B9}" or " \u{B7} \u{B9E4}\u{CE58} \u{D328}\u{BC30}") or ""))
    elseif r.draw then table.insert(extra, "\u{C591}\u{CABD} \u{CE74}\u{B4DC} \u{C18C}\u{C9C4} \u{B7} \u{BB34}\u{C2B9}\u{BD80} \u{AC8C}\u{C784} (\u{C810}\u{C218} \u{BCC0}\u{B3D9} \u{C5C6}\u{C74C})") end
    local colr = r.winner == "me" and Color3.fromRGB(27, 107, 158) or r.winner == "foe" and Color3.fromRGB(156, 45, 42) or Color3.fromRGB(91, 104, 112)
    local vb = label(felt, head .. (#extra > 0 and ("\n" .. table.concat(extra, " / ")) or ""), 18, C.cream, { BackgroundTransparency = 0, BackgroundColor3 = colr, AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y),
      Size = UDim2.fromOffset(math.min(mainW - 40, 520), #extra > 0 and 52 or 30), TextXAlignment = Enum.TextXAlignment.Center, TextYAlignment = Enum.TextYAlignment.Center })
    corner(vb, 10); stroke(vb, 3, C.ink)
    if key ~= lastVerdict then
      lastVerdict = key
      if r.winner == "me" then sfx("win") elseif r.winner == "foe" then sfx("lose") else sfx("tie") end
      if r.gameWinner then task.delay(0.5, function() sfx(r.gameWinner == "me" and "gameWin" or "gameLose") end) end
      vb.Size = UDim2.fromOffset(10, 10); tween(vb, 0.3, { Size = UDim2.fromOffset(math.min(mainW - 40, 520), #extra > 0 and 52 or 30) }, Enum.EasingStyle.Back)
      local p0 = felt.Position
      task.spawn(function() for _, dx in ipairs({ -7, 6, -4, 3, 0 }) do felt.Position = p0 + UDim2.fromOffset(dx, 0); task.wait(0.05) end end)
    end
    y += (#extra > 0 and 56 or 34)
  else lastVerdict = "" end
  if #g.shown > 0 then
    local t = {}; for _, a in ipairs(g.shown) do table.insert(t, ("%s %s"):format(a.round == 0 and "\u{C154}\u{D50C} \u{C804}" or ("R" .. a.round), a.action)) end
    label(felt, "\u{26A0} \u{C0C1}\u{B300}\u{C758} \u{C758}\u{C2EC}\u{D589}\u{B3D9}: " .. table.concat(t, " / "), 15, Color3.fromRGB(255, 213, 138), { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.new(1, -20, 0, 20), TextXAlignment = Enum.TextXAlignment.Center })
    y += 22
  end
  if v.notice ~= "" then label(felt, v.notice, 16, Color3.fromRGB(255, 213, 138), { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.new(1, -20, 0, 22), TextXAlignment = Enum.TextXAlignment.Center }) end

  -- ? ? (???)
  local role = g.first == "me" and "\u{C120}\u{ACF5}" or "\u{D6C4}\u{ACF5}"
  label(handZ, ("\u{B0B4} \u{D328} \u{B7} %s \u{B7} \u{D0B9}\u{ACFC} \u{C5D0}\u{C774}\u{C2A4} \u{BCF4}\u{C720}"):format(role), 15, C.mut, { Size = UDim2.new(1, 0, 0, 18) })
  local hand = {}
  for _, c in ipairs(g.hand) do if not ((ph == "pick" or ph == "tamper") and g.pick and g.pick.id == c.id) then table.insert(hand, c) end end
  local n = #hand
  local canSel = (canSelPick and mode == "menu") or mode == "cheat-swap"
  local step = n > 1 and math.min(cw * 0.74, (mainW - cw - 20) / (n - 1)) or 0
  local newCount, newHand = 0, {}
  for i, c in ipairs(hand) do
    newHand[c.id] = true
    local off = i - (n + 1) / 2
    local baseY = -math.floor(off * off * 1.7) - (sel[c.id] and 38 or 0)
    local card = makeCard(handZ, c, cw, ch, { can = canSel, selected = sel[c.id], rot = off * 3.4, z = 10 + i })
    local basePos = UDim2.new(0.5, math.floor(off * step), 1, baseY - 4)
    card.Position = basePos
    if not prevHand[c.id] then
      newCount += 1
      card.Position = basePos + UDim2.fromOffset(0, -220); card.Rotation = -20
      task.delay((newCount - 1) * 0.06, function() if card.Parent then tween(card, 0.4, { Position = basePos, Rotation = off * 3.4 }, Enum.EasingStyle.Back) end end)
    end
    if canSel then
      card.MouseEnter:Connect(function() if not sel[c.id] then tween(card, 0.12, { Position = basePos - UDim2.fromOffset(0, 24) }); card.ZIndex = 60 end end)
      card.MouseLeave:Connect(function() tween(card, 0.12, { Position = basePos }); card.ZIndex = 10 + i end)
      card.MouseButton1Click:Connect(function()
        sfx("select")
        if mode == "cheat-swap" then sel = { [c.id] = true } elseif sel[c.id] then sel[c.id] = nil else sel[c.id] = true end
        render(view)
      end)
    end
  end
  if newCount > 0 then sfx(g.round == 0 and "shuffle" or "deal") end
  prevHand = newHand

  -- ?? + ?? ?
  local numSel = 0
  for id in pairs(sel) do if id:match("^[\u{2660}\u{2665}\u{2666}\u{2663}]") then numSel += 1 end end
  local nsel = selCount()
  local hint, mainBtns = "", {}
  local function addMain(text, sub, colorKey, fn, disabled) table.insert(mainBtns, { text, sub, colorKey, fn, disabled }) end
  if mode == "cheat-swap" then
    hint = "\u{AD50}\u{CCB4}\u{D560} \u{CE74}\u{B4DC}\u{B97C} \u{C190}\u{D328}\u{C5D0}\u{C11C} 1\u{C7A5} \u{ACE0}\u{B974}\u{C138}\u{C694}"
    addMain("\u{BC14}\u{AFD4}\u{CE58}\u{AE30} \u{D655}\u{C815}", nil, "red", function() local id = selList()[1]; mode = "menu"; sel = {}; fire("Cheat", { id = "swap", arg = id }) end, nsel ~= 1)
    addMain("\u{CDE8}\u{C18C}", nil, "grey", function() mode = "menu"; sel = {}; render(view) end)
  elseif ph == "prep" then
    hint = g.done.me and "\u{D589}\u{B3D9} \u{C120}\u{D0DD} \u{C644}\u{B8CC} \u{B7} \u{C0C1}\u{B300}\u{B97C} \u{AE30}\u{B2E4}\u{B9AC}\u{B294} \u{C911}\u{2026}" or "\u{C154}\u{D50C} \u{C804} \u{D589}\u{B3D9}\u{C744} \u{ACE0}\u{B974}\u{C138}\u{C694} (\u{C18D}\u{C784}\u{C218}\u{B7}\u{C544}\u{C774}\u{D15C}\u{B7}\u{C758}\u{C2EC}\u{D589}\u{B3D9}). \u{B05D}\u{B098}\u{BA74} \u{C900}\u{BE44} \u{C644}\u{B8CC} \u{2014} \u{C0C1}\u{B300}\u{B3C4} \u{B3D9}\u{C2DC}\u{C5D0} \u{ACE0}\u{B974}\u{B294} \u{C911}\u{C785}\u{B2C8}\u{B2E4}"
    addMain("\u{C900}\u{BE44} \u{C644}\u{B8CC}", "\u{B458} \u{B2E4} \u{B05D}\u{B098}\u{BA74} \u{B3D9}\u{C2DC}\u{C5D0} \u{C154}\u{D50C}", "orange", function() sfx("ready"); fire("Confirm") end, g.done.me)
  elseif ph == "review" then
    hint = g.done.me and "\u{D655}\u{C778} \u{C644}\u{B8CC} \u{B7} \u{C0C1}\u{B300} \u{D655}\u{C778} \u{C911}\u{2026}" or "\u{C154}\u{D50C} \u{C644}\u{B8CC}. \u{BC1C}\u{AC01} \u{C5EC}\u{BD80}\u{C640} \u{C0C1}\u{B300}\u{C758} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C744} \u{D655}\u{C778}\u{D558}\u{ACE0} \u{D0D0}\u{C9C0}\u{D558}\u{AC70}\u{B098} \u{B118}\u{C5B4}\u{AC00}\u{C138}\u{C694}"
    addMain("\u{D655}\u{C778} \u{C644}\u{B8CC}", "\u{D0D0}\u{C9C0} \u{C5EC}\u{BD80}\u{B97C} \u{C815}\u{D588}\u{C73C}\u{BA74}", "orange", function() sfx("ready"); fire("Confirm") end, g.done.me)
  elseif ph == "pick" then
    if g.pick == nil then
      hint = g.foePicked and "\u{26A1} \u{C0C1}\u{B300}\u{B294} \u{C774}\u{BBF8} \u{CE74}\u{B4DC}\u{B97C} \u{ACE8}\u{B790}\u{C2B5}\u{B2C8}\u{B2E4}" or (nsel == 0 and "\u{CE74}\u{B4DC}\u{B97C} \u{B20C}\u{B7EC} \u{ACE0}\u{B974}\u{C138}\u{C694} \u{B7} 1\u{C7A5}\u{C774}\u{BA74} \u{C81C}\u{CD9C}, \u{C22B}\u{C790}\u{D328}\u{B294} \u{C5EC}\u{B7EC} \u{C7A5} \u{AD50}\u{D658} \u{AC00}\u{B2A5} (\u{C0C1}\u{B300}\u{B3C4} \u{B3D9}\u{C2DC}\u{C5D0} \u{ACE0}\u{B974}\u{B294} \u{C911})" or nsel == 1 and "\u{C774} \u{CE74}\u{B4DC}\u{B97C} \u{C81C}\u{CD9C}\u{D558}\u{AC70}\u{B098} \u{AD50}\u{D658}\u{D560} \u{C218} \u{C788}\u{C2B5}\u{B2C8}\u{B2E4}" or ("%d\u{C7A5} \u{C120}\u{D0DD} \u{B7} \u{AD50}\u{D658}\u{B9CC} \u{AC00}\u{B2A5}\u{D569}\u{B2C8}\u{B2E4} (\u{C81C}\u{CD9C}\u{C740} 1\u{C7A5})"):format(nsel))
      addMain("\u{CE74}\u{B4DC} \u{C81C}\u{CD9C}", nil, "red", function() fire("Pick", { id = selList()[1] }); sel = {} end, nsel ~= 1)
      addMain("\u{D328}\u{AD50}\u{D658}", ("\u{B0A8}\u{C740} %d\u{D68C}"):format(g.exchangeLeft), "blue", function() fire("Exchange", { ids = selList() }); sel = {} end, not (nsel >= 1 and numSel == nsel and g.exchangeLeft > 0))
    else
      hint = "\u{CE74}\u{B4DC} \u{C81C}\u{CD9C} \u{C644}\u{B8CC} \u{B7} \u{C0C1}\u{B300}\u{AC00} \u{ACE0}\u{B974}\u{B294} \u{C911}\u{2026}"
      addMain("\u{C0C1}\u{B300} \u{B300}\u{AE30}", nil, "grey", function() end, true)
    end
  elseif ph == "tamper" then
    hint = g.done.me and "\u{ACF5}\u{AC1C} \u{C900}\u{BE44} \u{C644}\u{B8CC} \u{B7} \u{C0C1}\u{B300} \u{D655}\u{C778} \u{C911}\u{2026}" or "\u{ACF5}\u{AC1C} \u{C804} \u{B9C8}\u{C9C0}\u{B9C9} \u{D655}\u{C778}: \u{C18D}\u{C784}\u{C218}\u{B7}\u{D0D0}\u{C9C0}\u{B7}\u{C544}\u{C774}\u{D15C}\u{C744} \u{C4F4} \u{B4A4} \u{ACB0}\u{ACFC} \u{ACF5}\u{AC1C}\u{B97C} \u{B204}\u{B974}\u{C138}\u{C694}"
    addMain("\u{ACB0}\u{ACFC} \u{ACF5}\u{AC1C}", "\u{B458} \u{B2E4} \u{C900}\u{BE44}\u{B418}\u{BA74} \u{ACF5}\u{AC1C}", "orange", function() sfx("ready"); fire("Confirm") end, g.done.me)
  elseif ph == "result" then addMain("\u{B2E4}\u{C74C} \u{B77C}\u{C6B4}\u{B4DC}", nil, "orange", function() fire("Next") end)
  elseif ph == "gameover" then
    if v.over then addMain(v.winner == "me" and "\u{B9E4}\u{CE58} \u{C2B9}\u{B9AC} \u{B7} \u{C0C8} \u{B9E4}\u{CE58}" or "\u{B9E4}\u{CE58} \u{D328}\u{BC30} \u{B7} \u{C0C8} \u{B9E4}\u{CE58}", nil, "red", function() fire("Quit") end)
    else addMain("\u{B2E4}\u{C74C} \u{AC8C}\u{C784}", "\u{C120}\u{ACF5}/\u{D6C4}\u{ACF5} \u{AD50}\u{B300}", "orange", function() fire("NextGame") end) end
  end
  label(dock, hint, 16, C.cream, { Size = UDim2.new(1, 0, 0, 22), TextXAlignment = Enum.TextXAlignment.Center, Position = UDim2.fromOffset(0, 0) })
  local btnRow = mk("Frame", { Position = UDim2.fromOffset(0, 26), Size = UDim2.new(1, 0, 0, 62), BackgroundTransparency = 1 }, dock)
  hlist(btnRow, 10, true)
  for _, b in ipairs(mainBtns) do button(btnRow, b[1], b[2], b[3], b[4], b[5], UDim2.fromOffset(150, 58)) end
  local actOk = mode ~= "cheat-swap" and not g.done.me and (ph == "prep" or ph == "review" or ph == "pick" or ph == "tamper")
  if actOk then
    if ph ~= "review" then
      button(btnRow, "\u{C18D}\u{C784}\u{C218}", "\u{C2A4}\u{D0AC} \u{BAA9}\u{B85D}", "purple", function() mode = "cheat"; render(view) end, false, UDim2.fromOffset(120, 58))
      button(btnRow, "\u{C758}\u{C2EC}\u{D589}\u{B3D9}", g.canFake and "\u{C5F0}\u{B9C9} (\u{AC8C}\u{C774}\u{C9C0} \u{2264}2)" or "\u{C9C0}\u{AE08}\u{C740} \u{BD88}\u{AC00}", "grey", function() fire("Fake") end, not g.canFake, UDim2.fromOffset(130, 58))
    end
    if win then
      local sub = g.accuseWhy == nil and (g.blindMode and "\u{B9E4}\u{CE58} 1\u{D68C} \u{B7} \u{D2B9}\u{AE30}\u{B3C4} \u{C801}\u{C911}" or ("\u{B0A8}\u{C740} %d\u{D68C}"):format(v.detects.me)) or (v.blindUsed and "\u{BB34}\u{AD00} \u{D0D0}\u{C9C0} \u{C0AC}\u{C6A9}\u{D568}" or "\u{C9C0}\u{AE08}\u{C740} \u{BD88}\u{AC00}")
      button(btnRow, g.blindMode and "\u{BB34}\u{AD00} \u{D0D0}\u{C9C0}" or "\u{D0D0}\u{C9C0}", sub, "green", function() mode = "accuse"; render(view) end, g.accuseWhy ~= nil, UDim2.fromOffset(130, 58))
    end
    local left = 0; for _, it in ipairs(v.items.me) do if not it.used then left += 1 end end
    button(btnRow, "\u{C544}\u{C774}\u{D15C}", left > 0 and ("\u{B0A8}\u{C740} %d\u{AC1C}"):format(left) or "\u{BAA8}\u{B450} \u{C0AC}\u{C6A9}", "orange", function() mode = "item"; render(view) end, left == 0, UDim2.fromOffset(120, 58))
  end

  -- ??? / ??
  closeOverlay()
  if mode == "cheat" then showCheatTray(v)
  elseif mode == "item" then showItemTray(v)
  elseif mode == "accuse" then showAccuseTray(v)
  elseif win and g.accuseWhy == nil and #g.pending > 0 then
    local key = ""
    for _, a in ipairs(g.pending) do key ..= a.round .. a.cat .. "," end
    if key ~= lastAlert then lastAlert = key; sfx("alert") end
    showPending(v)
  end
end

-- ---------- ?? ??? ----------
render = function(v)
  view = v -- ?? ??? ?? ??? ??
  if coinState.animating then return end -- ?? ?? ??? ?? ??? ?? (??? ?? view ? ??)
  clear(root)
  if not v or v.stage == "none" or v.stage == nil then
    prevHand = {}; prevSlot = { "", "" }; lastVerdict = ""; lastAlert = ""; mode = "menu"; sel = {}; closeOverlay()
    renderTitle(); return
  end
  if not v.game then closeOverlay(); renderCoin(v); return end
  renderGame(v)
end

local lastGameNo = -1
StateRemote.OnClientEvent:Connect(function(v)
  if v and v.game then
    if v.game.no ~= lastGameNo then lastGameNo = v.game.no; prevHand = {}; prevSlot = { "", "" }; mode = "menu"; sel = {} end
  elseif v and v.stage ~= nil and v.stage ~= "none" then lastGameNo = -1 end
  render(v)
end)
gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(function() if view and not coinState.animating then render(view) end end)
render(nil)

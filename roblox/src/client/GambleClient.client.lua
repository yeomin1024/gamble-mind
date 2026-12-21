--!nonstrict
-- VERSION: v0.1.1 — 2026-12-21 — loadCore() 추가. v0.1.0 — Gamble Mind Roblox 클라이언트 UI (웹 UI v0.5.0 의 구조·흐름 포팅). 전부 코드로 GUI 를 만든다 (에디터 작업 없음).
-- 클라이언트는 서버가 보내는 스냅샷(GM.viewFor)만 그린다. 게임 판정은 하지 않는다. 연구/교육용, 실제 도박·투자 조언 아님.
-- 사운드: Roblox 는 에셋 ID 가 필요하므로 아래 SFX_IDS 에 본인이 쓸 수 있는 오디오 에셋 ID 를 채우면 재생된다 (비어 있으면 조용히 건너뜀).

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local RunService = game:GetService("RunService")

local function loadCore() -- GambleCore 모듈을 ReplicatedStorage 어디에 두었든 찾고, ModuleScript 가 아니면 원인을 명확히 알린다
  local found
  local deadline = os.clock() + 15
  repeat
    for _, inst in ipairs(ReplicatedStorage:GetDescendants()) do
      if inst.Name == "GambleCore" then
        found = inst
        if inst:IsA("ModuleScript") then return require(inst) end
      end
    end
    task.wait(0.25)
  until os.clock() > deadline
  if found then
    error(("[GambleCore] '%s' 의 종류가 %s 입니다. ModuleScript 여야 합니다. 삭제하고 ModuleScript 를 새로 만들어 내용을 붙여넣으세요."):format(found:GetFullName(), found.ClassName), 0)
  end
  error("[GambleCore] ReplicatedStorage 안에서 이름이 정확히 GambleCore 인 ModuleScript 를 찾지 못했습니다 (대소문자·앞뒤 글자 확인).", 0)
end
local GM = loadCore() -- 상수/표(카드 이름·설명)만 사용
local Remotes = ReplicatedStorage:WaitForChild("GambleRemotes")
local ActionRemote = Remotes:WaitForChild("Action")
local StateRemote = Remotes:WaitForChild("State")
local CHEATS, CHEAT_IDS, CAT, ITEMS, ITEM_IDS = GM.CHEATS, GM.CHEAT_IDS, GM.CAT, GM.ITEMS, GM.ITEM_IDS

local SFX_IDS = { -- 예: click = "rbxassetid://1234567890"
  click = "", select = "", deal = "", shuffle = "", flip = "", win = "", lose = "", tie = "", gameWin = "", gameLose = "",
  coin = "", coinLand = "", alert = "", cheat = "", item = "", hit = "", miss = "", ready = "",
}

-- ---------- 테마 ----------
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
  skill_limit = "추가 스킬 " .. GM.MAX_SKILLS .. "종 한도 초과", gauge_full = "의심 게이지 가득", banned = "탐지당해 금지됨", used_this_round = "이번 라운드에 이미 사용",
  phase = "지금은 사용 불가", nothing_to_peek = "상대가 아직 패교환을 안 함", bad_card = "선택할 수 없는 카드", used = "이미 사용함", round_limit = "라운드당 아이템 1개",
  nothing = "지금은 효과 없음", not_owned = "보유하지 않음",
}
local PHASE_NAME = { prep = "행동 선택", review = "발각·탐지", pick = "카드 선택", tamper = "공개 전 확인", result = "결과", gameover = "게임 종료" }
local PH_LABEL = { prep = "행동 선택", review = "확인", pick = "선택", tamper = "공개 전" }

-- ---------- GUI 도우미 ----------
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

-- ---------- 사운드 ----------
local soundOn = true
local soundCache = {}
local function sfx(name)
  local id = SFX_IDS[name]
  if not soundOn or not id or id == "" then return end
  local s = soundCache[name]
  if not s then s = mk("Sound", { SoundId = id, Volume = 0.5 }, gui); soundCache[name] = s end
  s:Play()
end

-- ---------- 배경: 천천히 도는 그라디언트 두 겹 (소용돌이 느낌) ----------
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

-- ---------- 상태 ----------
local view = nil -- 마지막 서버 스냅샷
local setup = { specialty = nil, items = {}, hand = GM.HAND_DEFAULT }
local sel, mode, logOpen = {}, "menu", false
local prevHand, prevSlot, lastVerdict, lastAlert = {}, { "", "" }, "", ""
local coinState = { doneSeed = nil, animating = false }
local function fire(name, payload) ActionRemote:FireServer(name, payload or {}) end
local function selList() local l = {}; for id in pairs(sel) do table.insert(l, id) end; table.sort(l); return l end
local function selCount() local n = 0; for _ in pairs(sel) do n += 1 end; return n end
local render

-- ---------- 버튼 / 타일 ----------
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

-- 속임수/아이템/특기 타일 (타이틀·트레이 공용)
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
  return tile(parent, { color = CATCOL[c.cat], tag = CAT[c.cat].name, name = c.name, desc = c.desc, cost = o.spec and "의심행동 없음 · 게이지 0" or ("게이지 +" .. c.cost),
    star = o.spec and "★ 특기" or nil, on = o.on, off = o.off, why = o.why, onClick = o.onClick })
end
local function itemTile(parent, id, o)
  local it = ITEMS[id]
  local phases = {}
  for _, p in ipairs(it.phases) do table.insert(phases, PH_LABEL[p]) end
  return tile(parent, { color = "orange", item = true, tag = "일회용", name = it.name, desc = it.desc, cost = #it.phases == 4 and "언제든 사용" or table.concat(phases, " · "),
    star = o.on and "선택됨" or nil, on = o.on, off = o.off, why = o.why, onClick = o.onClick })
end

-- ---------- 카드 ----------
local function suitColor(s) return (s == "♥" or s == "♦") and C.suitRed or C.suitBlk end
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
      Text = king and "킹" or "에이스", TextSize = math.floor(w * 0.2), Font = FONT_B, TextColor3 = fg }, btn)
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

-- ---------- 타이틀 ----------
local function renderTitle()
  local sf = mk("ScrollingFrame", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 8, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new() }, root)
  local col = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, -40, 0, 0), Position = UDim2.fromOffset(20, 20), AutomaticSize = Enum.AutomaticSize.Y }, sf)
  vlist(col, 14, Enum.HorizontalAlignment.Center)
  label(col, "GAMBLE MIND", 64, C.gold, { Font = FONT_D, TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 76), LayoutOrder = 1 })
  label(col, "상대 몰래 속임수를 쓰고, 상대의 속임수를 잡아내는 1:1 카드 대결. 양쪽 모두 킹과 에이스를 들고 시작하며, 모든 행동은 동시에 진행됩니다.", 17, C.mut,
    { TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(0.8, 0, 0, 44), LayoutOrder = 2 })
  label(col, "① 특기 스킬 1개 · 의심행동이 보이지 않고 게이지에도 영향이 없습니다", 18, C.cream, { TextXAlignment = Enum.TextXAlignment.Center, LayoutOrder = 3 })
  local row1 = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, LayoutOrder = 4 }, col)
  hlist(row1, 14, true)
  for _, id in ipairs(CHEAT_IDS) do
    cheatTile(row1, id, { spec = setup.specialty == id, on = setup.specialty == id, onClick = function() setup.specialty = id; render(view) end })
  end
  label(col, ("② 일회용 아이템 최대 %d개 (%d/%d) · 매치 동안 1번씩, 라운드당 1개"):format(GM.ITEM_SLOTS, #setup.items, GM.ITEM_SLOTS), 18, C.cream, { TextXAlignment = Enum.TextXAlignment.Center, LayoutOrder = 5 })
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
  label(step, "숫자패", 20, C.cream, { Size = UDim2.fromOffset(60, 30), TextYAlignment = Enum.TextYAlignment.Center })
  button(step, "−", nil, "grey", function() setup.hand = math.max(3, setup.hand - 1); render(view) end, false, UDim2.fromOffset(40, 36))
  label(step, tostring(setup.hand), 26, C.gold, { Size = UDim2.fromOffset(40, 30), Font = FONT_D, TextXAlignment = Enum.TextXAlignment.Center, TextYAlignment = Enum.TextYAlignment.Center })
  button(step, "+", nil, "grey", function() setup.hand = math.min(8, setup.hand + 1); render(view) end, false, UDim2.fromOffset(40, 36))
  local startHolder = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.fromOffset(260, 70), LayoutOrder = 8 }, col)
  button(startHolder, "매치 시작", setup.specialty and "먼저 동전을 던집니다" or "특기를 먼저 고르세요", "red", function()
    fire("StartMatch", { specialty = setup.specialty, items = setup.items, hand = setup.hand })
  end, setup.specialty == nil, UDim2.fromOffset(260, 66))
  label(col, "규칙: 동전 던지기를 맞힌 쪽이 선공/후공을 고릅니다. 덱 2~9 × 4무늬, 숫자패 N장 + 킹·에이스. 숫자 < 킹 < 에이스 < 숫자. 숫자패는 진 쪽만 소모(무승부면 둘 다), 킹/에이스가 지면 그 게임 패배, 3게임 선취. 행동 선택 → 셔플 → 발각·탐지 → 카드 동시 선택 → 공개 전 확인 → 공개. 연구/교육용이며 실제 도박·투자 조언이 아닙니다.", 14, C.mut,
    { TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(0.8, 0, 0, 60), LayoutOrder = 9 })
end

-- ---------- 동전 ----------
local function renderCoin(v)
  local box = panel(root, { Size = UDim2.fromOffset(520, 360), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.55) })
  local coin = mk("Frame", { BackgroundColor3 = Color3.fromRGB(224, 168, 40), AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.new(0.5, 0, 0, 90), Size = UDim2.fromOffset(110, 110), ZIndex = 3 }, box)
  corner(coin, 55); stroke(coin, 5, C.ink)
  local face = mk("TextLabel", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Text = "앞", TextSize = 42, Font = FONT_B, TextColor3 = Color3.fromRGB(90, 58, 0), ZIndex = 4 }, coin)
  local title = label(box, "", 28, C.gold, { Position = UDim2.fromOffset(20, 168), Size = UDim2.new(1, -40, 0, 36), TextXAlignment = Enum.TextXAlignment.Center })
  local body = label(box, "", 18, C.cream, { Position = UDim2.fromOffset(20, 208), Size = UDim2.new(1, -40, 0, 50), TextXAlignment = Enum.TextXAlignment.Center })
  local acts = mk("Frame", { BackgroundTransparency = 1, Position = UDim2.new(0, 20, 1, -92), Size = UDim2.new(1, -40, 0, 70) }, box)
  hlist(acts, 16)
  local function showFace(c) face.Text = c == "H" and "앞" or "뒤"; coin.BackgroundColor3 = c == "H" and Color3.fromRGB(224, 168, 40) or Color3.fromRGB(127, 160, 216) end

  if v.stage == "coin" then
    title.Text = "동전 던지기"; body.Text = "앞면이나 뒷면을 맞히면 선공/후공을 직접 고릅니다."
    button(acts, "앞면", nil, "orange", function() fire("CoinGuess", { guess = "H" }) end)
    button(acts, "뒷면", nil, "blue", function() fire("CoinGuess", { guess = "T" }) end)
    return
  end
  -- 동전이 던져진 뒤: 한 번만 연출하고 결과 표시
  if coinState.doneSeed ~= v.seed then
    coinState.animating = true; title.Text = "동전이 돌아갑니다…"; sfx("coin")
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
    title.Text = (v.coin == "H" and "앞면!" or "뒷면!")
    if v.coinWinner == "me" then
      body.Text = "맞혔습니다. 선공과 후공 중 고르세요."
      button(acts, "선공", nil, "red", function() fire("Order", { first = true }) end)
      button(acts, "후공", nil, "blue", function() fire("Order", { first = false }) end)
    else body.Text = "빗나갔습니다. 상대가 순서를 고르는 중…" end
  else
    title.Text = v.coinWinner == "me" and "내가 순서를 골랐습니다" or "상대가 순서를 골랐습니다"
    body.Text = ("1게임 선공: %s · 이후 게임마다 교대합니다."):format(v.first == "me" and "나" or "상대")
    button(acts, "게임 시작", nil, "orange", function() fire("BeginGame") end, false, UDim2.fromOffset(200, 60))
  end
end

-- ---------- 트레이 / 모달 ----------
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
local function trayClose(acts) button(acts, "닫기", nil, "grey", function() mode = "menu"; sel = {}; render(view) end, false, UDim2.fromOffset(120, 50)) end

local function showCheatTray(v)
  local g = v.game
  local used = #v.skills.me > 0 and table.concat((function() local t = {}; for _, id in ipairs(v.skills.me) do table.insert(t, CHEATS[id].name) end; return t end)(), ", ") or "없음"
  local acts = openTray("속임수 사용", ("★특기는 항상 사용 가능합니다. 추가 스킬 사용: %s (%d/%d종). 사용 시 의심 게이지가 오르고 발각률 = 게이지÷5 (지금 %d%%). 의심행동은 셔플 뒤 확인 구간에서 상대에게 공개됩니다."):format(used, #v.skills.me, GM.MAX_SKILLS, math.floor(v.gauge.me / GM.GAUGE_MAX * 100 + 0.5)),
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
  local acts = openTray("일회용 아이템", "매치 동안 아이템마다 1번씩, 한 라운드에 1개까지 쓸 수 있습니다. 속임수가 아니므로 게이지가 오르지 않고 의심행동도 나오지 않습니다. 상대에게는 사용 사실만 보입니다.", function(grid)
    for _, it in ipairs(v.items.me) do
      local whyCode = g.itemWhy[it.id]
      itemTile(grid, it.id, { off = whyCode ~= nil and whyCode ~= false, why = whyCode and (REASON[whyCode] or whyCode) or nil, onClick = function() mode = "menu"; fire("Item", { id = it.id }); render(view) end })
    end
  end, 520)
  trayClose(acts)
end
local function showAccuseTray(v)
  local g = v.game
  local acts = openTray(g.blindMode and "무관 탐지" or "탐지", ("상대가 쓴 속임수를 고르세요. 맞히면 그 속임수가 금지되고, 빗나가면 탐지 횟수가 줄어듭니다 (남은 %d회). %s"):format(v.detects.me, g.blindMode and "무관 탐지는 매치에 1번, 숨은 특기도 적중할 수 있습니다." or ""), function(grid)
    for _, id in ipairs(CHEAT_IDS) do cheatTile(grid, id, { onClick = function() mode = "menu"; fire("Accuse", { id = id }); render(view) end }) end
  end)
  trayClose(acts)
end
local function showPending(v)
  local g = v.game
  local lines = {}
  for _, a in ipairs(g.pending) do table.insert(lines, ("%s · 상대가 %s"):format(a.round == 0 and "셔플 전" or ("R" .. a.round), a.action)) end
  local acts = openTray("⚠ 의심스러운 행동", table.concat(lines, "\n") .. ("\n속임수를 탐지할까요? (남은 %d회 · 빗나가면 −1)"):format(v.detects.me), function() end, 460)
  button(acts, "탐지한다", nil, "green", function() fire("AskYes"); mode = "accuse"; render(view) end, false, UDim2.fromOffset(150, 52))
  button(acts, "넘어간다", nil, "grey", function() fire("AskNo") end, false, UDim2.fromOffset(150, 52))
end

-- ---------- 게임 화면 ----------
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
  label(b1, ("게임 %d · %s"):format(g.no, g.round == 0 and "시작" or ("R" .. g.round)), 17, C.cream, { TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 22) })
  local ph = label(b1, PHASE_NAME[g.phase], 14, Color3.fromRGB(42, 23, 0), { BackgroundTransparency = 0, BackgroundColor3 = C.gold, TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 20) }); corner(ph, 6)
  for _, who in ipairs({ { "나", g.first == "me" }, { "상대", g.first == "foe" } }) do
    local r = label(b1, ("%s  ·  %s"):format(who[1], who[2] and "선공" or "후공"), 16, who[2] and Color3.fromRGB(255, 233, 160) or Color3.fromRGB(221, 196, 255),
      { BackgroundTransparency = 0, BackgroundColor3 = who[2] and Color3.fromRGB(122, 93, 18) or Color3.fromRGB(75, 42, 99), Size = UDim2.new(1, 0, 0, 26), TextYAlignment = Enum.TextYAlignment.Center }); corner(r, 8); stroke(r, 2, C.ink)
  end
  local b2 = box(3)
  label(b2, ("%d : %d"):format(v.wins.me, v.wins.foe), 28, C.cream, { Font = FONT_D, TextXAlignment = Enum.TextXAlignment.Center, Size = UDim2.new(1, 0, 0, 34) })
  kv(b2, ("선취 %d승"):format(v.goal)).TextXAlignment = Enum.TextXAlignment.Center
  local b3 = box(4)
  label(b3, "나", 15, C.blue, { Size = UDim2.new(1, 0, 0, 18) }); chipsRow(b3, v.gauge.me)
  kv(b3, ("발각률 %d%%   탐지 %d/2"):format(math.floor(v.gauge.me / GM.GAUGE_MAX * 100 + 0.5), v.detects.me), C.cream)
  kv(b3, "★특기 " .. CHEATS[v.specialty].name, C.cream)
  local names = {}; for _, id in ipairs(v.skills.me) do table.insert(names, CHEATS[id].name) end
  kv(b3, ("추가 %d/%d%s"):format(#v.skills.me, GM.MAX_SKILLS, #names > 0 and (" · " .. table.concat(names, ", ")) or ""))
  if #v.banned.me > 0 then local t = {}; for _, id in ipairs(v.banned.me) do table.insert(t, CHEATS[id].name) end; kv(b3, "금지됨 " .. table.concat(t, ", "), Color3.fromRGB(255, 176, 168)) end
  local itemNames = {}
  for _, it in ipairs(v.items.me) do table.insert(itemNames, (it.used and "✗ " or "● ") .. ITEMS[it.id].name) end
  kv(b3, "아이템: " .. (#itemNames > 0 and table.concat(itemNames, "  ") or "없음"), C.orange)
  local b4 = box(5)
  label(b4, "상대", 15, C.red, { Size = UDim2.new(1, 0, 0, 18) }); chipsRow(b4, v.gauge.foe)
  kv(b4, ("발각률 %d%%   탐지 %d/2"):format(math.floor(v.gauge.foe / GM.GAUGE_MAX * 100 + 0.5), v.detects.foe), C.cream)
  kv(b4, ("추가스킬 %d/%d   아이템 %d개 남음"):format(v.skills.foeCount, GM.MAX_SKILLS, v.items.foeLeft))
  if #v.banned.foe > 0 then local t = {}; for _, id in ipairs(v.banned.foe) do table.insert(t, CHEATS[id].name) end; kv(b4, "금지시킴 " .. table.concat(t, ", ")) end
  if g.scout then kv(b4, ("정찰 평균 %s · 최고 %d (%s)"):format(tostring(g.scout.avg), g.scout.max, g.scout.round == 0 and "시작" or ("R" .. g.scout.round)), C.cream) end
  local row = mk("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, -6, 0, 40), LayoutOrder = 6 }, side)
  hlist(row, 6, false, Enum.HorizontalAlignment.Left)
  button(row, logOpen and "기록 닫기" or "기록", nil, "grey", function() logOpen = not logOpen; render(view) end, false, UDim2.fromOffset(70, 34))
  button(row, soundOn and "소리 켬" or "소리 끔", nil, "grey", function() soundOn = not soundOn; render(view) end, false, UDim2.fromOffset(70, 34))
  button(row, "새 매치", nil, "grey", function() fire("Quit") end, false, UDim2.fromOffset(70, 34))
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

  -- 모드 정리 (서버 상태가 바뀌어 무효가 된 경우)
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

  -- 상대 부채꼴 (뒷면)
  local foeRemain = math.max(0, g.foeCount - ((g.foePicked and ph ~= "result" and ph ~= "gameover") and 1 or 0))
  label(foeZ, ("상대 · %d장 남음"):format(foeRemain), 15, C.mut, { Size = UDim2.new(1, 0, 0, 18) })
  local fw, fh = math.floor(cw * 0.56), math.floor(ch * 0.56)
  for i = 1, foeRemain do
    local off = i - (foeRemain + 1) / 2
    makeCard(foeZ, nil, fw, fh, { back = true, rot = -off * 2.2, z = i }).Position = UDim2.new(0.5, off * fw * 0.5, 0, fh + 22)
  end
  if #g.known > 0 then
    local pk = mk("Frame", { BackgroundTransparency = 1, AnchorPoint = Vector2.new(0, 0), Position = UDim2.new(0, 0, 0, 20), Size = UDim2.fromOffset(fw * (#g.known + 1), fh + 8) }, foeZ)
    label(pk, "엿본 패", 13, C.blue, { Size = UDim2.fromOffset(60, 16) })
    for i, c in ipairs(g.known) do makeCard(pk, c, fw, fh, { peeked = true, z = i }).Position = UDim2.fromOffset(34 + i * (fw + 4), fh + 4) end
  end

  -- 펠트: 슬롯 두 개 + VS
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
  local sFoe = slot(0.32, foeReady and "상대 선택 완료" or "상대", foeReady)
  local sMe = slot(0.68, "나", false)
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

  -- 결과 배너 / 의심행동 / 알림
  local y = 22 + slotH + 8
  if showFoe and g.result then
    local r = g.result
    local key = ("%d-%d-%s"):format(g.no, g.round, ph)
    local head = r.winner == nil and "무승부 · 둘 다 소모" or (r.winner == "me" and "라운드 승리 · 상대 카드 소모" or "라운드 패배 · 내 카드 소모")
    local extra = {}
    if #r.shielded > 0 then local t = {}; for _, s2 in ipairs(r.shielded) do table.insert(t, s2 == "me" and "내" or "상대") end; table.insert(extra, "방패 발동: " .. table.concat(t, "·") .. " 숫자패 보호") end
    if r.doubled then table.insert(extra, ("더블 다운: %s %s 추가 소모"):format(r.doubled.side == "me" and "내" or "상대", (r.doubled.card.s or "") .. tostring(r.doubled.card.r))) end
    if r.gameWinner then table.insert(extra, ("%s 매치 %d : %d%s"):format(r.gameWinner == "me" and "게임 승리!" or "게임 패배…", v.wins.me, v.wins.foe, v.over and (v.winner == "me" and " · 매치 우승" or " · 매치 패배") or ""))
    elseif r.draw then table.insert(extra, "양쪽 카드 소진 · 무승부 게임 (점수 변동 없음)") end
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
    local t = {}; for _, a in ipairs(g.shown) do table.insert(t, ("%s %s"):format(a.round == 0 and "셔플 전" or ("R" .. a.round), a.action)) end
    label(felt, "⚠ 상대의 의심행동: " .. table.concat(t, " / "), 15, Color3.fromRGB(255, 213, 138), { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.new(1, -20, 0, 20), TextXAlignment = Enum.TextXAlignment.Center })
    y += 22
  end
  if v.notice ~= "" then label(felt, v.notice, 16, Color3.fromRGB(255, 213, 138), { AnchorPoint = Vector2.new(0.5, 0), Position = UDim2.new(0.5, 0, 0, y), Size = UDim2.new(1, -20, 0, 22), TextXAlignment = Enum.TextXAlignment.Center }) end

  -- 내 패 (부채꼴)
  local role = g.first == "me" and "선공" or "후공"
  label(handZ, ("내 패 · %s · 킹과 에이스 보유"):format(role), 15, C.mut, { Size = UDim2.new(1, 0, 0, 18) })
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

  -- 힌트 + 버튼 독
  local numSel = 0
  for id in pairs(sel) do if id:match("^[♠♥♦♣]") then numSel += 1 end end
  local nsel = selCount()
  local hint, mainBtns = "", {}
  local function addMain(text, sub, colorKey, fn, disabled) table.insert(mainBtns, { text, sub, colorKey, fn, disabled }) end
  if mode == "cheat-swap" then
    hint = "교체할 카드를 손패에서 1장 고르세요"
    addMain("바꿔치기 확정", nil, "red", function() local id = selList()[1]; mode = "menu"; sel = {}; fire("Cheat", { id = "swap", arg = id }) end, nsel ~= 1)
    addMain("취소", nil, "grey", function() mode = "menu"; sel = {}; render(view) end)
  elseif ph == "prep" then
    hint = g.done.me and "행동 선택 완료 · 상대를 기다리는 중…" or "셔플 전 행동을 고르세요 (속임수·아이템·의심행동). 끝나면 준비 완료 — 상대도 동시에 고르는 중입니다"
    addMain("준비 완료", "둘 다 끝나면 동시에 셔플", "orange", function() sfx("ready"); fire("Confirm") end, g.done.me)
  elseif ph == "review" then
    hint = g.done.me and "확인 완료 · 상대 확인 중…" or "셔플 완료. 발각 여부와 상대의 의심행동을 확인하고 탐지하거나 넘어가세요"
    addMain("확인 완료", "탐지 여부를 정했으면", "orange", function() sfx("ready"); fire("Confirm") end, g.done.me)
  elseif ph == "pick" then
    if g.pick == nil then
      hint = g.foePicked and "⚡ 상대는 이미 카드를 골랐습니다" or (nsel == 0 and "카드를 눌러 고르세요 · 1장이면 제출, 숫자패는 여러 장 교환 가능 (상대도 동시에 고르는 중)" or nsel == 1 and "이 카드를 제출하거나 교환할 수 있습니다" or ("%d장 선택 · 교환만 가능합니다 (제출은 1장)"):format(nsel))
      addMain("카드 제출", nil, "red", function() fire("Pick", { id = selList()[1] }); sel = {} end, nsel ~= 1)
      addMain("패교환", ("남은 %d회"):format(g.exchangeLeft), "blue", function() fire("Exchange", { ids = selList() }); sel = {} end, not (nsel >= 1 and numSel == nsel and g.exchangeLeft > 0))
    else
      hint = "카드 제출 완료 · 상대가 고르는 중…"
      addMain("상대 대기", nil, "grey", function() end, true)
    end
  elseif ph == "tamper" then
    hint = g.done.me and "공개 준비 완료 · 상대 확인 중…" or "공개 전 마지막 확인: 속임수·탐지·아이템을 쓴 뒤 결과 공개를 누르세요"
    addMain("결과 공개", "둘 다 준비되면 공개", "orange", function() sfx("ready"); fire("Confirm") end, g.done.me)
  elseif ph == "result" then addMain("다음 라운드", nil, "orange", function() fire("Next") end)
  elseif ph == "gameover" then
    if v.over then addMain(v.winner == "me" and "매치 승리 · 새 매치" or "매치 패배 · 새 매치", nil, "red", function() fire("Quit") end)
    else addMain("다음 게임", "선공/후공 교대", "orange", function() fire("NextGame") end) end
  end
  label(dock, hint, 16, C.cream, { Size = UDim2.new(1, 0, 0, 22), TextXAlignment = Enum.TextXAlignment.Center, Position = UDim2.fromOffset(0, 0) })
  local btnRow = mk("Frame", { Position = UDim2.fromOffset(0, 26), Size = UDim2.new(1, 0, 0, 62), BackgroundTransparency = 1 }, dock)
  hlist(btnRow, 10, true)
  for _, b in ipairs(mainBtns) do button(btnRow, b[1], b[2], b[3], b[4], b[5], UDim2.fromOffset(150, 58)) end
  local actOk = mode ~= "cheat-swap" and not g.done.me and (ph == "prep" or ph == "review" or ph == "pick" or ph == "tamper")
  if actOk then
    if ph ~= "review" then
      button(btnRow, "속임수", "스킬 목록", "purple", function() mode = "cheat"; render(view) end, false, UDim2.fromOffset(120, 58))
      button(btnRow, "의심행동", g.canFake and "연막 (게이지 ≤2)" or "지금은 불가", "grey", function() fire("Fake") end, not g.canFake, UDim2.fromOffset(130, 58))
    end
    if win then
      local sub = g.accuseWhy == nil and (g.blindMode and "매치 1회 · 특기도 적중" or ("남은 %d회"):format(v.detects.me)) or (v.blindUsed and "무관 탐지 사용함" or "지금은 불가")
      button(btnRow, g.blindMode and "무관 탐지" or "탐지", sub, "green", function() mode = "accuse"; render(view) end, g.accuseWhy ~= nil, UDim2.fromOffset(130, 58))
    end
    local left = 0; for _, it in ipairs(v.items.me) do if not it.used then left += 1 end end
    button(btnRow, "아이템", left > 0 and ("남은 %d개"):format(left) or "모두 사용", "orange", function() mode = "item"; render(view) end, left == 0, UDim2.fromOffset(120, 58))
  end

  -- 트레이 / 모달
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

-- ---------- 렌더 진입점 ----------
render = function(v)
  view = v -- 연출 중에도 최신 상태는 보관
  if coinState.animating then return end -- 동전 연출 중에는 다시 그리지 않음 (끝나면 최신 view 로 렌더)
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

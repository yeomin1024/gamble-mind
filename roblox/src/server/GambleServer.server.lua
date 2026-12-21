--!nonstrict
-- VERSION: v0.1.1 — 2026-12-21 — loadCore(): GambleCore 위치/종류 자동 탐색 + 명확한 에러 (require invalid argument 대응). v0.1.0 — Gamble Mind Roblox 서버. 플레이어마다 독립된 매치(사람=side 0, AI=side 1)를 서버가 판정한다.
-- 원칙: 클라이언트는 "무엇을 하고 싶은지"만 보내고, 판정·난수·AI·숨은 정보는 전부 서버에 있다 (GM.viewFor 가 숨은 정보를 걸러서 보냄).
-- 로그: [UI] 단계는 클라이언트 요청/AI 진행을 기록 (GM.Logger 레벨: DEBUG/INFO/WARN/OFF, 아래 LOG_LEVEL 로 조절). 연구/교육용, 실제 도박·투자 조언 아님.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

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
local GM = loadCore()
local LOG_LEVEL = "INFO" -- "DEBUG" 로 바꾸면 요청 단위 로그까지 출력
GM.Logger.setLevel(LOG_LEVEL)
local function ulog(kv, level) GM.Logger.log("SERVER", level or "INFO", kv) end

-- ---------- 리모트 ----------
local Remotes = Instance.new("Folder")
Remotes.Name = "GambleRemotes"
local ActionRemote = Instance.new("RemoteEvent"); ActionRemote.Name = "Action"; ActionRemote.Parent = Remotes
local StateRemote = Instance.new("RemoteEvent"); StateRemote.Name = "State"; StateRemote.Parent = Remotes
Remotes.Parent = ReplicatedStorage

-- ---------- 세션 ----------
local sessions = {} -- [Player] = { m, notice, aiToken, rate }
local AI_PICK_DELAY = { 0.8, 1.7 } -- 연출용 지연(게임 RNG 아님)
local AI_STEP_DELAY = { 0.5, 0.9 }
local COIN_ANIM_SECONDS = 3.2 -- 클라이언트 동전 연출 길이와 맞춤: 이 시간 뒤에 AI가 순서를 고른다
local MAX_ACTIONS_PER_SEC = 20

local REASON_TXT = {
  skill_limit = "추가 스킬 " .. GM.MAX_SKILLS .. "종 한도 초과", gauge_full = "의심 게이지 가득", banned = "탐지당해 금지됨", used_this_round = "이번 라운드에 이미 사용",
  phase = "지금은 사용 불가", nothing_to_peek = "상대가 아직 패교환을 안 함", bad_card = "선택할 수 없는 카드", used = "이미 사용함", round_limit = "라운드당 아이템 1개",
  nothing = "지금은 효과 없음", not_owned = "보유하지 않음", unknown = "알 수 없음", bad_cards = "선택할 수 없는 카드", no_detects = "탐지 횟수 없음", blind_used = "무관 탐지 사용함",
}
local function why(r) return REASON_TXT[r] or tostring(r) end

local function push(player)
  local s = sessions[player]
  if not s then
    StateRemote:FireClient(player, { stage = "none" })
    return
  end
  StateRemote:FireClient(player, GM.viewFor(s.m, 0, { notice = s.notice }))
end

local function rand(range) return range[1] + math.random() * (range[2] - range[1]) end

local aiStep
aiStep = function(player, s)
  s.aiToken += 1
  local token, mm = s.aiToken, s.m
  if not mm.g or not GM.AI.needsAct(mm, 1) then return end
  local delay = rand(mm.g.phase == "pick" and AI_PICK_DELAY or AI_STEP_DELAY)
  task.delay(delay, function()
    if sessions[player] ~= s or s.m ~= mm or s.aiToken ~= token then return end -- 세션이 바뀌었거나 새 예약이 생김
    local from = mm.g.phase
    GM.AI.act(mm, 1)
    ulog({ ai = "act", game = mm.g.no, round = mm.g.round, from = from, to = mm.g.phase }, "DEBUG")
    push(player)
    aiStep(player, s)
  end)
end

local function afterAction(player, s)
  push(player)
  aiStep(player, s)
end

-- ---------- 입력 검증 ----------
local function isId(t, id) return type(id) == "string" and t[id] ~= nil end
local function validItems(list)
  local out, seen = {}, {}
  if type(list) ~= "table" then return out end
  for _, id in ipairs(list) do
    if isId(GM.ITEMS, id) and not seen[id] and #out < GM.ITEM_SLOTS then seen[id] = true; table.insert(out, id) end
  end
  return out
end
local function visibleActsPrompted(m) for _, a in ipairs(GM.visibleFoeActs(m, 0)) do a.prompted = true end end

-- ---------- 액션 처리 ----------
local handlers = {}

function handlers.StartMatch(player, payload)
  if type(payload) ~= "table" or not isId(GM.CHEATS, payload.specialty) then return end
  local hand = math.clamp(math.floor(tonumber(payload.hand) or GM.HAND_DEFAULT), 3, 8)
  local seed = bit32.band(os.time() * 1000 + (player.UserId % 100000), 0xFFFFFFFF)
  local tmp = { rng = GM.mulberry32(bit32.bxor(seed, 0x9e3779b9)) }
  local aiLoad = GM.AI.randomLoadout(tmp)
  local aiItems = GM.AI.chooseItems(tmp)
  local m = GM.createMatch({ seed = seed, handSize = hand, loadouts = GM.pair({ specialty = payload.specialty }, aiLoad), items = GM.pair(validItems(payload.items), aiItems) })
  local old = sessions[player]
  sessions[player] = { m = m, notice = "", aiToken = old and old.aiToken or 0 }
  ulog({ event = "match_start", player = player.UserId, seed = seed, hand = hand, specialty = payload.specialty, items = validItems(payload.items) })
  push(player)
end

function handlers.Quit(player)
  sessions[player] = nil
  push(player)
end

function handlers.CoinGuess(player, payload, s)
  local guess = type(payload) == "table" and payload.guess
  if guess ~= "H" and guess ~= "T" then return end
  local m = s.m
  local r = GM.tossCoin(m, guess)
  if not r.ok then return end
  ulog({ act = "coin", guess = guess, coin = r.coin, winner = r.winner })
  push(player)
  if m.coinWinner == 1 then -- 못 맞히면 AI가 순서를 고른다 (연출이 끝난 뒤)
    task.delay(COIN_ANIM_SECONDS + 1.2, function()
      if sessions[player] ~= s or s.m ~= m or m.stage ~= "order" then return end
      GM.AI.chooseOrder(m, 1)
      ulog({ ai = "chooseOrder", first = m.first })
      push(player)
    end)
  end
end

function handlers.Order(player, payload, s)
  if type(payload) ~= "table" or type(payload.first) ~= "boolean" then return end
  if GM.chooseOrder(s.m, 0, payload.first).ok then push(player) end
end

function handlers.BeginGame(player, _, s)
  local m = s.m
  if m.stage ~= "play" or m.g ~= nil then return end
  GM.startGame(m)
  afterAction(player, s)
end

function handlers.NextGame(player, _, s)
  local m = s.m
  if not m.g or m.g.phase ~= "gameover" or m.over then return end
  GM.startGame(m)
  s.notice = ""
  afterAction(player, s)
end

function handlers.Next(player, _, s)
  local m = s.m
  if m.g and GM.nextRound(m) then s.notice = ""; afterAction(player, s) end
end

function handlers.Confirm(player, _, s)
  if s.m.g and GM.confirm(s.m, 0).ok then s.notice = ""; afterAction(player, s) end
end

function handlers.Pick(player, payload, s)
  if type(payload) ~= "table" or type(payload.id) ~= "string" then return end
  if s.m.g and GM.pick(s.m, 0, payload.id).ok then s.notice = ""; afterAction(player, s) end
end

function handlers.Exchange(player, payload, s)
  if type(payload) ~= "table" or type(payload.ids) ~= "table" or #payload.ids > 10 then return end
  local ids = {}
  for _, id in ipairs(payload.ids) do if type(id) == "string" then table.insert(ids, id) end end
  local r = GM.exchange(s.m, 0, ids)
  s.notice = r.ok and "" or ("교환할 수 없음: " .. why(r.reason))
  afterAction(player, s)
end

function handlers.Cheat(player, payload, s)
  if type(payload) ~= "table" or not isId(GM.CHEATS, payload.id) then return end
  local id, arg = payload.id, type(payload.arg) == "string" and payload.arg or nil
  local r = GM.useCheat(s.m, 0, id, arg)
  if r.ok then
    s.notice = ("%s 사용%s"):format(GM.CHEATS[id].name, (r.revealed and r.visible) and " · ⚠ 의심행동이 상대에게 노출됨" or "")
    if id == "swap" then s.notice = ("바꿔치기 완료%s"):format(r.visible and " · ⚠ 의심행동이 상대에게 노출됨" or "") end
  else
    s.notice = "사용 불가: " .. why(r.reason)
  end
  afterAction(player, s)
end

function handlers.Item(player, payload, s)
  if type(payload) ~= "table" or not isId(GM.ITEMS, payload.id) then return end
  local r = GM.useItem(s.m, 0, payload.id)
  s.notice = r.ok and ("%s 사용 · %s"):format(GM.ITEMS[payload.id].name, r.detail) or ("사용 불가: " .. why(r.reason))
  afterAction(player, s)
end

function handlers.Fake(player, _, s)
  local r = GM.fakeAction(s.m, 0)
  s.notice = r.ok and ("의심행동만 함: %s%s"):format(GM.CAT[r.cat].action, r.revealed and "" or " (확인 구간에서 공개)") or "지금은 불가"
  afterAction(player, s)
end

function handlers.Accuse(player, payload, s)
  if type(payload) ~= "table" or not isId(GM.CHEATS, payload.id) then return end
  local id = payload.id
  local r = GM.accuse(s.m, 0, id)
  if r.hit then s.notice = ("✔ 적중! 상대의 '%s' 금지%s"):format(GM.CHEATS[id].name, r.blind and " (무관 탐지)" or "")
  elseif r.ok then s.notice = "✘ 빗나감 · 탐지 −1" .. (r.fakeCaught and " · 상대의 가짜 의심행동이었음, 상대 게이지 −2" or "")
  else s.notice = "탐지 불가: " .. why(r.reason) end
  afterAction(player, s)
end

function handlers.AskYes(player, _, s) visibleActsPrompted(s.m); push(player) end -- 탐지 창은 클라이언트가 연다
function handlers.AskNo(player, _, s) visibleActsPrompted(s.m); push(player) end

local NEEDS_SESSION = { Quit = false, StartMatch = false }
ActionRemote.OnServerEvent:Connect(function(player, name, payload)
  if type(name) ~= "string" then return end
  local handler = handlers[name]
  if not handler then return end
  -- 요청 속도 제한 (초당 MAX_ACTIONS_PER_SEC)
  local now = os.clock()
  local bucket = player:GetAttribute("gmBucketT") or now
  local count = player:GetAttribute("gmBucketN") or 0
  if now - bucket >= 1 then bucket, count = now, 0 end
  count += 1
  player:SetAttribute("gmBucketT", bucket); player:SetAttribute("gmBucketN", count)
  if count > MAX_ACTIONS_PER_SEC then ulog({ warn = "rate_limit", player = player.UserId }, "WARN"); return end

  local s = sessions[player]
  if NEEDS_SESSION[name] ~= false and not s then return end
  ulog({ act = name, player = player.UserId, phase = s and s.m.g and s.m.g.phase or "-" }, "DEBUG")
  local ok, err = pcall(handler, player, payload, s)
  if not ok then
    ulog({ error = tostring(err), act = name, player = player.UserId }, "WARN")
    if s then s.notice = "오류가 발생했습니다. 새 매치를 시작해 주세요."; push(player) end
  end
end)

Players.PlayerAdded:Connect(function(player) task.defer(push, player) end)
Players.PlayerRemoving:Connect(function(player) sessions[player] = nil end)
for _, p in ipairs(Players:GetPlayers()) do task.defer(push, p) end
ulog({ event = "server_ready", core = GM.VERSION, webCore = GM.WEB_CORE_VERSION })

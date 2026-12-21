




local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local function loadCore() 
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
    error(("[GambleCore] '%s' \u{C758} \u{C885}\u{B958}\u{AC00} %s \u{C785}\u{B2C8}\u{B2E4}. ModuleScript \u{C5EC}\u{C57C} \u{D569}\u{B2C8}\u{B2E4}. \u{C0AD}\u{C81C}\u{D558}\u{ACE0} ModuleScript \u{B97C} \u{C0C8}\u{B85C} \u{B9CC}\u{B4E4}\u{C5B4} \u{B0B4}\u{C6A9}\u{C744} \u{BD99}\u{C5EC}\u{B123}\u{C73C}\u{C138}\u{C694}."):format(found:GetFullName(), found.ClassName), 0)
  end
  error("[GambleCore] ReplicatedStorage \u{C548}\u{C5D0}\u{C11C} \u{C774}\u{B984}\u{C774} \u{C815}\u{D655}\u{D788} GambleCore \u{C778} ModuleScript \u{B97C} \u{CC3E}\u{C9C0} \u{BABB}\u{D588}\u{C2B5}\u{B2C8}\u{B2E4} (\u{B300}\u{C18C}\u{BB38}\u{C790}\u{B7}\u{C55E}\u{B4A4} \u{AE00}\u{C790} \u{D655}\u{C778}).", 0)
end
local GM = loadCore()
local LOG_LEVEL = "INFO" 
GM.Logger.setLevel(LOG_LEVEL)
local function ulog(kv, level) GM.Logger.log("SERVER", level or "INFO", kv) end


local Remotes = Instance.new("Folder")
Remotes.Name = "GambleRemotes"
local ActionRemote = Instance.new("RemoteEvent"); ActionRemote.Name = "Action"; ActionRemote.Parent = Remotes
local StateRemote = Instance.new("RemoteEvent"); StateRemote.Name = "State"; StateRemote.Parent = Remotes
Remotes.Parent = ReplicatedStorage


local sessions = {} 
local AI_PICK_DELAY = { 0.8, 1.7 } 
local AI_STEP_DELAY = { 0.5, 0.9 }
local COIN_ANIM_SECONDS = 3.2 
local MAX_ACTIONS_PER_SEC = 20

local REASON_TXT = {
  skill_limit = "\u{CD94}\u{AC00} \u{C2A4}\u{D0AC} " .. GM.MAX_SKILLS .. "\u{C885} \u{D55C}\u{B3C4} \u{CD08}\u{ACFC}", gauge_full = "\u{C758}\u{C2EC} \u{AC8C}\u{C774}\u{C9C0} \u{AC00}\u{B4DD}", banned = "\u{D0D0}\u{C9C0}\u{B2F9}\u{D574} \u{AE08}\u{C9C0}\u{B428}", used_this_round = "\u{C774}\u{BC88} \u{B77C}\u{C6B4}\u{B4DC}\u{C5D0} \u{C774}\u{BBF8} \u{C0AC}\u{C6A9}",
  phase = "\u{C9C0}\u{AE08}\u{C740} \u{C0AC}\u{C6A9} \u{BD88}\u{AC00}", nothing_to_peek = "\u{C0C1}\u{B300}\u{AC00} \u{C544}\u{C9C1} \u{D328}\u{AD50}\u{D658}\u{C744} \u{C548} \u{D568}", bad_card = "\u{C120}\u{D0DD}\u{D560} \u{C218} \u{C5C6}\u{B294} \u{CE74}\u{B4DC}", used = "\u{C774}\u{BBF8} \u{C0AC}\u{C6A9}\u{D568}", round_limit = "\u{B77C}\u{C6B4}\u{B4DC}\u{B2F9} \u{C544}\u{C774}\u{D15C} 1\u{AC1C}",
  nothing = "\u{C9C0}\u{AE08}\u{C740} \u{D6A8}\u{ACFC} \u{C5C6}\u{C74C}", not_owned = "\u{BCF4}\u{C720}\u{D558}\u{C9C0} \u{C54A}\u{C74C}", unknown = "\u{C54C} \u{C218} \u{C5C6}\u{C74C}", bad_cards = "\u{C120}\u{D0DD}\u{D560} \u{C218} \u{C5C6}\u{B294} \u{CE74}\u{B4DC}", no_detects = "\u{D0D0}\u{C9C0} \u{D69F}\u{C218} \u{C5C6}\u{C74C}", blind_used = "\u{BB34}\u{AD00} \u{D0D0}\u{C9C0} \u{C0AC}\u{C6A9}\u{D568}",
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
    if sessions[player] ~= s or s.m ~= mm or s.aiToken ~= token then return end 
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
  if m.coinWinner == 1 then 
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
  s.notice = r.ok and "" or ("\u{AD50}\u{D658}\u{D560} \u{C218} \u{C5C6}\u{C74C}: " .. why(r.reason))
  afterAction(player, s)
end

function handlers.Cheat(player, payload, s)
  if type(payload) ~= "table" or not isId(GM.CHEATS, payload.id) then return end
  local id, arg = payload.id, type(payload.arg) == "string" and payload.arg or nil
  local r = GM.useCheat(s.m, 0, id, arg)
  if r.ok then
    s.notice = ("%s \u{C0AC}\u{C6A9}%s"):format(GM.CHEATS[id].name, (r.revealed and r.visible) and " \u{B7} \u{26A0} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C774} \u{C0C1}\u{B300}\u{C5D0}\u{AC8C} \u{B178}\u{CD9C}\u{B428}" or "")
    if id == "swap" then s.notice = ("\u{BC14}\u{AFD4}\u{CE58}\u{AE30} \u{C644}\u{B8CC}%s"):format(r.visible and " \u{B7} \u{26A0} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C774} \u{C0C1}\u{B300}\u{C5D0}\u{AC8C} \u{B178}\u{CD9C}\u{B428}" or "") end
  else
    s.notice = "\u{C0AC}\u{C6A9} \u{BD88}\u{AC00}: " .. why(r.reason)
  end
  afterAction(player, s)
end

function handlers.Item(player, payload, s)
  if type(payload) ~= "table" or not isId(GM.ITEMS, payload.id) then return end
  local r = GM.useItem(s.m, 0, payload.id)
  s.notice = r.ok and ("%s \u{C0AC}\u{C6A9} \u{B7} %s"):format(GM.ITEMS[payload.id].name, r.detail) or ("\u{C0AC}\u{C6A9} \u{BD88}\u{AC00}: " .. why(r.reason))
  afterAction(player, s)
end

function handlers.Fake(player, _, s)
  local r = GM.fakeAction(s.m, 0)
  s.notice = r.ok and ("\u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{B9CC} \u{D568}: %s%s"):format(GM.CAT[r.cat].action, r.revealed and "" or " (\u{D655}\u{C778} \u{AD6C}\u{AC04}\u{C5D0}\u{C11C} \u{ACF5}\u{AC1C})") or "\u{C9C0}\u{AE08}\u{C740} \u{BD88}\u{AC00}"
  afterAction(player, s)
end

function handlers.Accuse(player, payload, s)
  if type(payload) ~= "table" or not isId(GM.CHEATS, payload.id) then return end
  local id = payload.id
  local r = GM.accuse(s.m, 0, id)
  if r.hit then s.notice = ("\u{2714} \u{C801}\u{C911}! \u{C0C1}\u{B300}\u{C758} '%s' \u{AE08}\u{C9C0}%s"):format(GM.CHEATS[id].name, r.blind and " (\u{BB34}\u{AD00} \u{D0D0}\u{C9C0})" or "")
  elseif r.ok then s.notice = "\u{2718} \u{BE57}\u{B098}\u{AC10} \u{B7} \u{D0D0}\u{C9C0} \u{2212}1" .. (r.fakeCaught and " \u{B7} \u{C0C1}\u{B300}\u{C758} \u{AC00}\u{C9DC} \u{C758}\u{C2EC}\u{D589}\u{B3D9}\u{C774}\u{C5C8}\u{C74C}, \u{C0C1}\u{B300} \u{AC8C}\u{C774}\u{C9C0} \u{2212}2" or "")
  else s.notice = "\u{D0D0}\u{C9C0} \u{BD88}\u{AC00}: " .. why(r.reason) end
  afterAction(player, s)
end

function handlers.AskYes(player, _, s) visibleActsPrompted(s.m); push(player) end 
function handlers.AskNo(player, _, s) visibleActsPrompted(s.m); push(player) end

local NEEDS_SESSION = { Quit = false, StartMatch = false }
ActionRemote.OnServerEvent:Connect(function(player, name, payload)
  if type(name) ~= "string" then return end
  local handler = handlers[name]
  if not handler then return end
  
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
    if s then s.notice = "\u{C624}\u{B958}\u{AC00} \u{BC1C}\u{C0DD}\u{D588}\u{C2B5}\u{B2C8}\u{B2E4}. \u{C0C8} \u{B9E4}\u{CE58}\u{B97C} \u{C2DC}\u{C791}\u{D574} \u{C8FC}\u{C138}\u{C694}."; push(player) end
  end
end)

Players.PlayerAdded:Connect(function(player) task.defer(push, player) end)
Players.PlayerRemoving:Connect(function(player) sessions[player] = nil end)
for _, p in ipairs(Players:GetPlayers()) do task.defer(push, p) end
ulog({ event = "server_ready", core = GM.VERSION, webCore = GM.WEB_CORE_VERSION })

-- viewFor 검증: (1) 숨은 정보 누출 없음 (2) RemoteEvent 직렬화 안전(문자열 키/1부터 배열, 함수·메타테이블 없음) (3) 교착 없음.  실행: luau test_view.lua -a 200
local GM = require("../src/shared/GambleCore")
GM.Logger.setLevel("OFF")
local a1 = ...
local N = tonumber(a1) or 200
local errors = {}
local function err(msg) if #errors < 12 then table.insert(errors, msg) end end

local function checkSerializable(v, path, depth)
  local t = type(v)
  if t == "function" or t == "userdata" or t == "thread" then err("non-serializable " .. t .. " at " .. path); return end
  if t ~= "table" then return end
  if getmetatable(v) ~= nil then err("metatable at " .. path) end
  if depth > 8 then err("too deep at " .. path); return end
  local n, maxIdx, strKeys = 0, 0, 0
  for k, val in pairs(v) do
    n += 1
    if type(k) == "number" then
      if k < 1 or k ~= math.floor(k) then err("bad numeric key " .. tostring(k) .. " at " .. path) end
      maxIdx = math.max(maxIdx, k)
    elseif type(k) == "string" then strKeys += 1
    else err("bad key type at " .. path) end
    checkSerializable(val, path .. "." .. tostring(k), depth + 1)
  end
  if maxIdx > 0 and strKeys > 0 then err("mixed table at " .. path) end
  if maxIdx > 0 and maxIdx ~= n - strKeys then err("sparse array at " .. path) end
end

local steps, views = 0, 0
for i = 0, N - 1 do
  local seed = 5000 + i
  local tmp = { rng = GM.mulberry32(bit32.bxor(seed, 0x9e3779b9)) }
  local m = GM.createMatch({ seed = seed, handSize = 3 + (i % 6), loadouts = GM.pair(GM.AI.randomLoadout(tmp), GM.AI.randomLoadout(tmp)), items = GM.pair(GM.AI.chooseItems(tmp), GM.AI.chooseItems(tmp)) })
  checkSerializable(GM.viewFor(m, 0), "coinstage", 0)
  GM.tossCoin(m, GM.AI.guessCoin(m)); GM.AI.chooseOrder(m, m.coinWinner)
  GM.startGame(m)
  local guard = 0
  while not m.over and guard < 20000 do
    guard += 1
    local g = m.g
    if g.phase == "result" then GM.nextRound(m)
    elseif g.phase == "gameover" then GM.startGame(m)
    else
      local acted = false
      for s = 0, 1 do if GM.AI.act(m, s) then acted = true end end
      if not acted then err("stuck seed=" .. seed); break end
    end
    -- 뷰 검사 (양쪽 시점)
    for side = 0, 1 do
      local v = GM.viewFor(m, side)
      views += 1
      checkSerializable(v, "view", 0)
      local vg, g2, foe = v.game, m.g, 1 - side
      if vg then
        local mineCount = #GM.allCards(g2, side)
        if #vg.hand ~= mineCount then err("hand size mismatch") end
        if vg.foeCount ~= #GM.allCards(g2, foe) then err("foeCount mismatch") end
        local showFoe = g2.phase == "result" or g2.phase == "gameover"
        if vg.foePick ~= nil and not showFoe then err("foe pick leaked before result seed=" .. seed) end
        if showFoe and g2.picks[foe] and vg.foePick == nil then err("foe pick missing at result") end
        if vg.foePicked ~= (g2.picks[foe] ~= nil) then err("foePicked mismatch") end
        for _, c in ipairs(vg.known) do if not g2.known[side]:has(c.id) then err("unknown card in known[]") end end
        if g2.phase ~= "result" and g2.phase ~= "gameover" and vg.result ~= nil then err("result leaked early") end
        for _, a in ipairs(vg.shown) do if a.cat == nil then err("bad shown act") end end
      end
      -- 피드: 상대 항목은 pub 만, 내 항목은 priv 만. 상대의 priv(숨은 상세)가 상대 줄로 새면 안 됨
      local feedTexts = {}
      for _, f in ipairs(v.feed) do if f.side == "foe" then feedTexts[f.text] = true end end
      for j = math.max(1, #m.feed - 159), #m.feed do
        local e = m.feed[j]
        if e.side == foe and e.priv ~= nil and e.priv ~= e.pub and feedTexts[e.priv] then err("foe priv leaked into feed: " .. e.priv) end
      end
      if vg and vg.pending then for _, p in ipairs(vg.pending) do if p.action == nil then err("bad pending") end end end
    end
    steps += 1
  end
  if guard >= 20000 then err("runaway seed=" .. seed) end
end
print(("test_view: matches=%d steps=%d views=%d errors=%d"):format(N, steps, views, #errors))
for _, e in ipairs(errors) do print("  ERR " .. e) end
if #errors > 0 then error("test_view failed") end

-- Luau 포팅 출력. 웹(parity.js)과 같은 형식. 실행: luau parity.lua -a N DUMP
local GM = require("../src/shared/GambleCore")
GM.Logger.setLevel("OFF")
local a1, a2 = ...
local N, DUMP = tonumber(a1) or 40, tonumber(a2) or 6
local out = {}
for i = 0, N - 1 do
  local seed = 1000 + i
  local tmp = { rng = GM.mulberry32(bit32.bxor(seed, 0x9e3779b9)) }
  local l0, l1 = GM.AI.randomLoadout(tmp), GM.AI.randomLoadout(tmp)
  local i0, i1 = GM.AI.chooseItems(tmp), GM.AI.chooseItems(tmp)
  local m = GM.createMatch({ seed = seed, handSize = 3 + (i % 6), loadouts = GM.pair(l0, l1), items = GM.pair(i0, i1) })
  GM.tossCoin(m, GM.AI.guessCoin(m)); GM.AI.chooseOrder(m, m.coinWinner)
  local steps, rounds = 0, 0
  GM.startGame(m)
  while not m.over and steps < 20000 do
    steps += 1
    local g = m.g
    if g.phase == "result" then GM.nextRound(m); rounds += 1
    elseif g.phase == "gameover" then GM.startGame(m)
    else
      local acted = false
      for s = 0, 1 do if GM.AI.act(m, s) then acted = true end end
      if not acted then table.insert(out, "STUCK seed=" .. seed); break end
    end
  end
  table.insert(out, ("seed=%d wins=%d:%d games=%d rounds=%d feed=%d gauge=%d,%d detects=%d,%d"):format(seed, m.wins[0], m.wins[1], m.gameNo, rounds, #m.feed, m.gauge[0], m.gauge[1], m.detectsLeft[0], m.detectsLeft[1]))
  if i < DUMP then
    for _, e in ipairs(m.feed) do table.insert(out, ("  %s|%s|%s"):format(e.side == nil and "S" or tostring(e.side), e.pub or "-", e.priv or "-")) end
  end
end
print(table.concat(out, "\n"))

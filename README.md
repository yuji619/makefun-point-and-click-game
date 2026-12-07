[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuji619/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuji619/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# 灯塔守望者的一夜 · The Keeper's Night

暴风雨夜，白沙角灯塔的灯灭了，海燕号正在驶近礁石。你是守望者小满——
在小屋、悬崖和灯室之间穿梭，找齐煤油、火柴和铜钥匙，擦亮透镜、倒油点灯、
摇动曲柄，让光重新划破雨夜。

## 玩法

- **点一点**：点击场景里的东西（煤油罐、火柴盒、航海日志、抽屉、猫、灯塔大门……），
  悬停时会有金色虚线框和名字提示。
- **解谜**：日志里藏着钥匙的下落；先擦透镜、再倒油、再点火、最后摇曲柄——顺序错了会白白烧掉一根火柴。
- **火柴只有 3 根**：在没油的灯芯上点火会浪费火柴，烧完了灯还黑着就得重来。
- **猫记得你**：煤球会记得你有没有摸过它；灯亮了，它就在火边睡着了。
- **键盘也能玩**：Tab 切换可点之处，Enter 使用，1–4 选物品，M 静音。

## 本地试玩

```sh
node serve.ts
# 打开 http://localhost:8080
```

截图状态（确定性，`?seed=1`）：`?shot=start` 标题画面，`?shot=play` 小屋进行中，
`?shot=lamp` 灯室点火前，`?shot=end` 黎明结局。

## 技术

- 纯手写 Canvas 2D 绘制场景（无图片、无外部资源、无网络请求），WebAudio 合成音效
  （雨声、风声、开门、火柴、黎明琶音）。
- `main.ts` 把 `game/` 与 `screenshots/` 拷到 `/output` 并用 `vendor/makefun-game.ts`
  的 `buildDossier` 写 `dossier.json`。
- 参赛：[make.fun 赏金页](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

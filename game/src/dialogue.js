// dialogue.js — every line the keeper says or thinks, and the logbook's pages.
// One voice throughout: practical, a little tired, fond of the cat and the sea.

export const LINES = {
  intro:
    '暴风雨夜，白沙角灯塔的灯灭了。海燕号正在驶近礁石——天亮之前，必须让灯重新亮起来。',
  cottageFirst:
    '小屋里暖烘烘的。煤油罐在架子上，火柴盒在桌上，先把能用的都带上。',
  logbook:
    '航海日志写着：“灯塔门的铜钥匙，我收在写字台的抽屉里。——老守望者 阿海”。',
  logbookAgain: '日志上还记着：“透镜蒙了雾，灯光就照不远。先擦镜片，再倒油，点了火再摇曲柄。”',
  drawerLocked: '抽屉上了锁？不，只是卡住了。用力一拉——里面躺着一把铜钥匙。',
  gotOil: '煤油罐入手，沉甸甸的。灯室里的灯就靠它了。',
  gotMatches: '火柴盒入手。只剩 3 根，每一根都不能浪费。',
  gotKey: '铜钥匙入手。灯塔的大门，就靠它了。',
  gotCloth: '镜头布入手。透镜蒙了雾，得用它擦干净。',
  catFirst: '煤球蹭了蹭你的手，呼噜呼噜的。它好像知道今晚有大事。',
  catAgain: '煤球眯着眼看你，尾巴尖轻轻摆着。等灯亮了，就回来陪它。',
  catAfterWin: '煤球蜷在火边睡着了，呼噜声和着雨声。今晚，它也守了一夜灯。',
  doorToCliff: '推开门，风雨扑面而来。灯塔就在悬崖上。',
  cliffFirst: '雨打在脸上。灯塔高高地立着，大门紧闭，门上挂着一块擦透镜的布。',
  doorLocked: '大门锁着。铜钥匙——对，铜钥匙应该能打开它。',
  doorUnlocked: '咔哒。铜钥匙转了半圈，大门开了。一股霉味和海风涌出来。',
  lampFirst: '灯室里黑漆漆的，巨大的透镜蒙着一层雾，灯芯干得发脆。',
  lensDirty: '透镜蒙着雾，光照不出去。先用镜头布把它擦亮。',
  lensCleaned: '透镜擦得锃亮，映出窗外的海。',
  oilEmpty: '灯油壶空了。把煤油罐里的油倒进去。',
  oilFilled: '油倒满了，灯芯慢慢浸透。',
  lightNoOil: '灯芯是干的，火柴“嗤”地烧完了。白白浪费一根……',
  lightNoMatches: '火柴用完了。灯还黑着，风还在吼。',
  lampLit: '火苗“腾”地窜起来，暖黄的光漫过整个灯室。',
  crankBeforeLit: '曲柄沉得很。灯还没点着，转它也没用。',
  crankDim: '透镜还蒙着雾，转起来也照不远。先擦干净它。',
  crankTurned: '曲柄转动，透镜缓缓旋转——一道强光划破雨夜，扫向大海！',
  ending:
    '天边泛起鱼肚白。海燕号平安驶过礁石，汽笛长鸣，像在说一声谢谢。',
  failTitle: '火柴用完了',
  failBody: '灯还黑着，风还在吼。别灰心——再试一次，这回先倒油，再点火。',
  hintOil: '提示：先去小屋拿煤油罐和火柴，看看航海日志。',
  hintKey: '提示：日志说铜钥匙在写字台的抽屉里。',
  hintCliff: '提示：带上铜钥匙，去悬崖边开灯塔的大门。',
  hintCloth: '提示：门边挂着镜头布，擦透镜用得上。',
  hintLamp: '提示：擦镜片 → 倒油 → 点火 → 摇曲柄。',
};

export const OBJECTIVES = {
  cottage: '在小屋里找齐煤油、火柴和钥匙',
  cliff: '用铜钥匙打开灯塔大门',
  lamp: '擦亮透镜，倒油点灯，摇动曲柄',
  ending: '灯亮了——天亮了',
};

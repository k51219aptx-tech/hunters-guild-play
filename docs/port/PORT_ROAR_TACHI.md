# 咆哮 + 太刀連鎖 移植メモ (クォータービュー版)

移植元: hunters-guild `claude/wonderful-shannon-jy5zpw` (AUDIO_ROAR.md / TACHI_FRAMES.md)。
このリポジトリの構造 (Oe=世界, kn=描画, ke=音) に合わせて適応。戦闘バランス数値・モンスターAI・赤範囲判定は無変更。

## 咆哮
- `assets/wyvern_roar_cham_v1.mp3` (1.30 s, 15,992 bytes) を base64 で index.html に埋め込み (単一ファイル配布のまま)。
- `ke.attach` でデコード。`play('roar')` はデコード済みなら実音源を等倍で再生、未デコードなら従来の合成音にフォールバック。
- 音量設定 (volume 0.8) は不変。roar と enrage は同時発火するため1つの音源で兼用。
- 終端 1.25 s は、咆哮後の最速テレグラフ 1.45 s (roar 1.1 + idle 0.35) より 0.1 s 以上前。

## 太刀連鎖
- タイミングは `tools/port/tachi_table.js` の表で管理 (値は従来と同一)。
- 先行入力: 1枠・寿命120ms・ヒットストップ中は寿命が減らない (step冒頭で latch)。優先度 dash>kabuto>kiri>attack。
- 見切り成功後の再受付: 「別の攻撃ID」「新規押下」「再受付窓内 (反撃斬り開始 0.20s〜)」の3条件すべて必須。同一IDでは再加点なし。
- 3段目からの早期離脱なし (kabutoは3段目でも制限していない)。連撃は3段で終了し周回しない (従来どおり)。

## 既知の影響 (補償なし)
連鎖で総ダメージと練気獲得が増える: 見切り1回 = 140ダメージ / +25ゲージ、2連鎖 = 280 / +50。
バランスは未補正。調整が必要なら別判断。

## テスト
`NODE_PATH=$(npm root -g) node tools/port/test_tachi.js` (45項目) / `node tools/port/test_roar.js` (12項目、ffmpeg必要)。
`?hgtest=1` のときだけ `window.__hg` を公開 (通常プレイでは無効)。再ビルド: `python3 tools/port/build.py <main版index.html> <出力>`。

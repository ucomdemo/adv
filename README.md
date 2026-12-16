# ChatGPT Desktop 空島大冒險

本專案使用 **Astra 6.3 Max** 製作，以 Three.js 打造可在瀏覽器遊玩的繁體中文 3D 闖關遊戲。

## 專案用途

這款遊戲幫助初次使用 ChatGPT Desktop App 的玩家，認識 Chat、Work 和 Codex 各自適合的任務，並練習如何說明需求、檢查成果。

玩家跟著機器人小星籌備親子觀星夜，從發想活動主題、整理場地報價，一路到修正報名網站。三關共六道情境題，每題都有解析，適合個人自學或團隊入門教學。

## 開始遊玩

用瀏覽器開啟 [index.html](./index.html)，按「開始冒險」。這一個檔案就包含 Three.js、遊戲程式、字型與美術素材，可離線遊玩，不需登入或啟動伺服器。

## 玩法

每關兩題，答對一題得 10 分，滿分 60 分。結算時可查看正確率，點選各關回顧答案與解析。

| 關卡 | 任務 |
| --- | --- |
| Chat 對話小屋 | 發想活動主題，改寫邀請文 |
| Work 風車工坊 | 整理場地報價，查核報名資料 |
| Codex 程式天文台 | 修正重複報名，檢閱程式差異與測試結果 |

- 在首頁拖曳旋轉、用滾輪縮放，點擊小星可以讓他跳起來。
- 按「開始冒險」後，小星會從起點走過木橋到 Chat。每關答完兩題，按「前往 Work」或「前往 Codex」走到下一關。
- 移動、答題、解析與結算時，全程都能看到四座島和三段木橋。題卡在地圖右側，窄螢幕則在地圖下方。
- 按地圖上的「重看路線」，可從起點重播到目前關卡。成績頁可以看完整條路線。重播不會更動答案和分數。
- 按住鍵盤 ←、→ 或畫面上的箭頭可後退、前進，放開就停。按空白鍵或「繼續走」恢復自動步行。也可以拖曳進度條指定位置。
- 途中可拉近或拉遠步行特寫、調整速度或按「跳過移動」。中途回到首頁，再按「繼續冒險」可接著走。
- 點選答案或按數字鍵 1、2、3，讀完解析按 Enter 繼續。
- 「冒險指南」中的「減少動態」預設依照裝置設定，開啟後仍會保留小星的步行。未啟用 WebGL 2 時會以平面模式呈現相同路線。
- 遊戲使用瀏覽器本機儲存保存進度、最近一次完整作答和最佳成績。請用同一個瀏覽器開啟相同檔案續玩。若瀏覽器封鎖本機儲存，進度只會保留到網頁關閉或重新整理。

## 維護

題目和解析在 [src/missions.js](./src/missions.js)。[src/game.js](./src/game.js) 控制答題流程，[src/world.js](./src/world.js) 控制場景與鏡頭。[src/trails.js](./src/trails.js) 使用同一條曲線建立橋面與行走路線，[src/walk.js](./src/walk.js) 控制移動進度和操作。

修改原始碼後，在已安裝 Node.js 的專案目錄執行下列指令，即可重建根目錄的 `index.html`。

```sh
npm install
npm run build
```

[src/board.js](./src/board.js) 定義關卡位置與地圖比例，3D 和平面模式共用相同的投影與路線。`src/wide.webp`、`src/tall.webp` 和 `src/route.webp` 是用遊戲的 3D 場景繪製的首頁與路線底圖。Three.js、Nunito 和 Noto Sans TC 的授權聲明隨檔案一併封裝。

## 設計依據

玩法參考[探索與答題的冒險遊戲](https://ucomdemo.github.io/adventure-demo-pages/)。題材參考 [OpenAI 的 ChatGPT Work 與 Codex 說明](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex)。部分版本已將 [Chat 與 Work 整合到同一段對話](https://learn.chatgpt.com/docs/whats-new/chat-and-work)，遊戲依任務情境分關，實際介面依版本而異。

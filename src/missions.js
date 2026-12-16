export const stages=[
  {name:'Chat',island:'對話小屋',color:'#0eb18b',task:'用對話找出活動主題，再改寫邀請文。'},
  {name:'Work',island:'風車工坊',color:'#2387f4',task:'把場地報價和報名資料整理成工作檔案。'},
  {name:'Codex',island:'程式天文台',color:'#9452e7',task:'修好報名網頁，驗證程式變更。'}
]
export const questions=[
  {
    prompt:'小星要辦親子觀星夜，想先在 Chat 挑選主題。怎麼問最能幫助他比較不同點子？',
    choices:[
      '幫我想一個大家都會喜歡的活動。',
      '想三個適合國小親子的觀星主題，各說明一個亮點。',
      '幫觀星夜寫一篇完整的活動公告。'
    ],
    correct:1,
    tip:'腦力激盪時，先說明對象、點子數量和比較方式。Chat 就能列出幾個方向，讓你選一個再深入討論。'
  },
  {
    prompt:'Chat 寫的邀請文有點正式。小星想保留原有資訊，再用輕鬆的語氣邀請家長，該怎麼接著說？',
    choices:[
      '保留時間、地點和報名連結，改成 80 字內的親切口吻。',
      '寫得更好一點，其他細節你決定。',
      '另開一段對話，只說「請改短剛才的邀請文」。'
    ],
    correct:0,
    tip:'在同一段對話裡追問，Chat 能沿用前文。點出要保留的資訊，再指定語氣和長度，改寫結果就更容易核對。'
  },
  {
    prompt:'小星收到三份場地報價 PDF，想交給 Work 做成能核對來源的比較表。哪個做法最完整？',
    choices:[
      '只提供場地名稱，請它估算各場租金。',
      '附上報價單，請它用一段話推薦最便宜的場地。',
      '附上三份報價，請它製作含租金、設備和來源頁碼的試算表。'
    ],
    correct:2,
    tip:'交辦多步驟工作時，提供原始檔並說清楚要交付的檔案與欄位。保留來源頁碼，方便回到各份報價確認費用和設備。'
  },
  {
    prompt:'Work 正在用報名表製作簡報。有些「是否繳費」欄位是空白，怎麼交代才能避免誤報人數？',
    choices:[
      '把空白都當成未繳費，直接統計欠費人數。',
      '把空白另列為待確認，分組統計並核對總人數。',
      '依照目前的繳費比例補齊空白，當作實際人數。'
    ],
    correct:1,
    tip:'空白只表示缺少紀錄。交辦時指定缺值處理方式，要求分組加總與原表核對，簡報就能區分已知結果與待確認資料。'
  },
  {
    prompt:'報名網頁只按一次送出，卻新增兩筆紀錄。已在 Codex 開啟專案，怎麼交辦修復最有效？',
    choices:[
      '列出重現步驟與預期結果，請它找出原因、修正並補測試。',
      '只改按鈕文字，提醒大家不要重複點擊。',
      '請它重新設計整個網站，順便換一套版型。'
    ],
    correct:0,
    tip:'讓 Codex 知道問題如何發生，以及正確行為是一次只新增一筆。用能重現問題的測試驗證修正，以後也能防止同樣的錯誤再出現。'
  },
  {
    prompt:'Codex 已完成修正。合併前，小星要怎麼確認報名功能真的修好了，也沒有改到無關的地方？',
    choices:[
      '只讀完成摘要，確認有提到重複報名。',
      '檢查網頁排版，確定按鈕看起來跟原本一樣。',
      '檢閱程式碼差異和測試結果，再跑一次原本出錯的流程。'
    ],
    correct:2,
    tip:'程式碼差異能看出改了哪些檔案。再核對測試結果，親自送出一次報名並確認只多一筆，才能同時驗收修改範圍和實際行為。'
  }
]

export function score(answers) {
  const hits=answers.map((answer,i)=>answer===questions[i].correct)
  const count=hits.filter(Boolean).length
  return {count,points:count*10,rate:Math.round(count*100/questions.length),hits}
}

export function validRun(run,complete=false) {
  return run && Array.isArray(run.answers) && Number.isInteger(run.index)
    && run.index>=0 && run.index<questions.length
    && (run.answers.length===run.index || run.answers.length===run.index+1)
    && (!complete||run.answers.length===questions.length)
    && run.answers.every((a,i)=>Number.isInteger(a)&&a>=0&&a<questions[i].choices.length)
}

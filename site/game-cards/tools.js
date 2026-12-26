// 連結資料。網址、年齡、台灣可用等資訊會變，更新時改這個檔案就好。
// logo：品牌自己公布的圖示檔，放進 brand/ 資料夾後把檔名寫在這裡；沒有就顯示品牌名稱文字。
// cn:1 是中國公司的服務，頁面會自動加上「公立學校不能用」的提醒。
const CHECKED='2026 年 12 月 26 日';
const CHATS=[
{id:'gemini',n:'Gemini',co:'Google',u:'https://gemini.google.com/',logo:'brand/gemini.png',img:'可以',age:'13 歲以上（或當地規定年齡）。家長用 Family Link 管理的帳號不能用網頁版',tw:'有列出',src:'https://support.google.com/gemini/answer/13278668'},
{id:'chatgpt',n:'ChatGPT',co:'OpenAI',u:'https://chatgpt.com/',img:'可以',age:'13 歲以上，未滿 18 歲要家長同意',tw:'官方名單頁讀不到，沒有查證到',src:'https://openai.com/policies/row-terms-of-use/'},
{id:'claude',n:'Claude',co:'Anthropic',u:'https://claude.ai/',img:'可以',age:'18 歲以上',tw:'有列出',src:'https://support.claude.com/en/articles/15171100-age-assurance-on-claude'},
{id:'grok',n:'Grok',co:'xAI',u:'https://grok.com/',img:'可上傳檔案，圖片沒有查證到',age:'13 歲以上，13–17 歲要家長同意',tw:'官方頁沒寫',src:'https://x.ai/legal/faq'},
{id:'copilot',n:'Copilot',co:'Microsoft',u:'https://copilot.microsoft.com/',img:'可上傳檔案，圖片沒有查證到',age:'13 歲以上，有些地區更高',tw:'官方頁沒寫',src:'https://support.microsoft.com/en-us/privacy/microsoft-copilot/young-people'},
{id:'perplexity',n:'Perplexity',co:'Perplexity AI',u:'https://www.perplexity.ai/',img:'可以',age:'18 歲以上',tw:'官方頁沒寫',src:'https://www.perplexity.ai/hub/legal/terms-of-service'},
{id:'deepseek',n:'DeepSeek',co:'深度求索',cn:1,u:'https://chat.deepseek.com/',img:'要先選「識圖模式」（2026 年 6 月新聞報導）',age:'主要給成人，未滿 18 歲要監護人同意',tw:'官方頁沒寫',src:'https://cdn.deepseek.com/policies/en-US/deepseek-terms-of-use.html'},
{id:'kimi',n:'Kimi',co:'月之暗面',cn:1,u:'https://www.kimi.com/',img:'沒有查證到',age:'主要給成人，未成年要監護人同意',tw:'官方頁沒寫',src:'https://platform.kimi.com/docs/agreement/userservice'},
{id:'doubao',n:'豆包',co:'字節跳動',cn:1,u:'https://www.doubao.com/',img:'可以',age:'主要給成人，未滿 18 歲要監護人同意',tw:'官方頁沒寫',src:'https://www.doubao.com/legal/terms'},
{id:'qwen',n:'Qwen Chat',co:'阿里巴巴',cn:1,u:'https://chat.qwen.ai/',img:'沒有查證到',age:'條款頁讀不到，沒有查證到',tw:'官方頁沒寫',src:'https://qwen.ai/termsservice'}
];
// g：分組。first 主要推薦、world 國外、tw 台灣、cn 中國
const TOOLS=[
{id:'pillowfort',g:'first',n:'Pillowfort',co:'Google Labs',u:'https://labs.google.com/pillowfort/',d:'貼上規格就能做 2D、3D 瀏覽器遊戲，做好可以用連結分享。',img:'可以上傳圖片和草圖，引導畫風',cost:'免費預覽，每週有用量上限',age:'18 歲以上，要用個人 Google 帳號',tw:'有列出',src:'https://labs.google.com/pillowfort/help'},
{id:'gemini-canvas',g:'world',n:'Gemini Canvas',co:'Google',u:'https://gemini.google.com/canvas',d:'在 Gemini 裡寫出能玩、能分享連結的小遊戲。',img:'Gemini 可以附圖片',cost:'有免費版',age:'13 歲以上（或當地規定年齡）',tw:'有列出',src:'https://gemini.google/overview/canvas/'},
{id:'aistudio',g:'world',n:'Google AI Studio',co:'Google',u:'https://aistudio.google.com/',d:'用說的做出網頁程式，適合想看程式碼的老師。',img:'沒有查證到',cost:'沒有查證到',age:'18 歲以上',tw:'有列出',src:'https://ai.google.dev/gemini-api/docs/troubleshoot-ai-studio'},
{id:'rosebud',g:'world',n:'Rosebud AI',co:'Rosebud AI',u:'https://rosebud.ai/',d:'專門做 2D、3D 網頁遊戲，邊聊天邊修改，可用連結分享。',img:'官網寫可以傳照片來改遊戲',cost:'有免費點數',age:'13 歲以上；更小的孩子要由學校帶領並取得家長同意',tw:'官方頁沒寫',src:'https://rosebud.ai/terms-of-service'},
{id:'spawn',g:'world',n:'Spawn',co:'Spawn',u:'https://www.spawn.co/',d:'和 AI 一起做多人連線遊戲，朋友用連結就能加入。',img:'可以把圖片放進聊天當參考',cost:'製作和遊玩都免費，每天有用量',age:'13 歲以上，未滿 18 歲要家長同意。平台上也有 18 歲以上的作品',tw:'官方頁沒寫',src:'https://www.spawn.co/terms-of-service'},
{id:'seele',g:'world',n:'SEELE',co:'SEELE AI',u:'https://www.seeles.ai/',d:'用文字或草圖做 3D 遊戲，手機和電腦都能用連結玩。',img:'可以上傳草圖、截圖',cost:'註冊送點數，部分功能要付費',age:'13 歲以上，未滿 18 歲要家長同意',tw:'官方頁沒寫',src:'https://www.seeles.ai/terms-of-service'},
{id:'astrocade',g:'world',n:'Astrocade',co:'Astrocade',u:'https://www.astrocade.com/',d:'用 AI 做休閒小遊戲，直接在它的網站上玩。',img:'沒有查證到',cost:'官網寫免費',age:'未滿 13 歲禁止使用，未成年要家長陪同',tw:'官方頁沒寫',src:'https://www.astrocade.com/terms-of-service'},
{id:'websim',g:'world',n:'Websim',co:'Websim',u:'https://websim.com/',d:'一句話做出網頁小世界和小遊戲。',img:'沒有查證到',cost:'官方頁沒寫',age:'13 歲以上，未成年要家長同意',tw:'官方頁沒寫',src:'https://websim.com/tos'},
{id:'aippy',g:'world',n:'Aippy',co:'Aippy',u:'https://aippy.ai/',d:'做互動小作品和迷你遊戲，網頁和手機 App 都有。',img:'條款寫可以上傳圖片',cost:'官方頁沒寫',age:'18 歲以上，未成年要監護人書面同意',tw:'官方頁沒寫',src:'https://aippy.ai/terms.html'},
{id:'tesana',g:'world',n:'Tesana',co:'Tesana',u:'https://tesana.com/',d:'聊天做 2D、3D 遊戲，一鍵發布成連結。',img:'可以上傳圖片設定畫風',cost:'免費規劃，製作要付費',age:'13 歲以上（部分地區 16 歲），未滿 18 歲要家長同意',tw:'官方頁沒寫',src:'https://tesana.com/terms'},
{id:'gdevelop',g:'world',n:'GDevelop',co:'GDevelop',u:'https://gdevelop.io/',d:'免費開源、不用寫程式的遊戲編輯器，有繁體中文。AI 幫忙做其中的功能，適合想自己動手的班級。',img:'沒有查證到',cost:'編輯器免費，AI 用量有限',age:'未滿 13 歲要家長或老師帶領；學生帳號的 AI 預設關閉',tw:'官方頁沒寫',src:'https://gdevelop.io/page/privacy-policy'},
{id:'jizao',g:'tw',n:'即造',co:'台灣，客脈 AI',u:'https://jizaoai.com/',d:'台灣的 AI 網站和 App 產生器，用中文說就能做網頁。官網沒有寫能不能做遊戲。',img:'可以上傳設計稿和照片',cost:'註冊送點數，正式公開每月 NT$299 起',age:'官方頁沒寫',tw:'台灣服務',src:'https://jizaoai.com/'},
{id:'gamemint',g:'tw',n:'造遊所 GameMint',co:'台灣',u:'https://gamemint.tw/',d:'台灣自製遊戲的發布站。它不會幫你做遊戲，但做好的 HTML5 遊戲可以放上去給大家玩。',img:'不適用',cost:'免費上架',age:'官方頁沒寫',tw:'台灣服務',src:'https://gamemint.tw/'},
{id:'miaoda',g:'cn',n:'秒哒',co:'百度',cn:1,u:'https://www.miaoda.cn/',d:'用聊天做網頁、App 和小遊戲。登入要中國手機號碼（第三方網站說明）。',img:'可以上傳參考圖片',cost:'有免費點數',age:'未滿 18 歲要監護人同意',tw:'要中國手機號碼',src:'https://cloud.baidu.com/doc/MIAODA/s/Vmb0jj48v'},
{id:'kimi-game',g:'cn',n:'Kimi 做遊戲',co:'月之暗面',cn:1,u:'https://www.kimi.com/capabilities/text-to-game',d:'用文字做出能線上玩、能分享的小遊戲。',img:'沒有查證到',cost:'官方頁沒寫',age:'主要給成人，未成年要監護人同意',tw:'官方頁沒寫',src:'https://www.kimi.com/capabilities/text-to-game'}
];
if(typeof module!=='undefined')module.exports={CHATS,TOOLS,CHECKED};

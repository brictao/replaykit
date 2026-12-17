'use strict';
const languages=['en','zh-CN','zh-TW','ja'];
const langPicker=document.querySelector('#language');
function initialLocale(){
 const requested=new URLSearchParams(location.search).get('lang');
 if(languages.includes(requested))return requested;
 try{const pref=localStorage.getItem('replaykit.language');if(languages.includes(pref))return pref}catch{}
 for(const s of navigator.languages||[navigator.language]){
  if(/^zh/i.test(s))return /Hant|TW|HK|MO/i.test(s)?'zh-TW':'zh-CN';
  if(/^ja/i.test(s))return 'ja';if(/^en/i.test(s))return 'en';
 }
 return 'en';
}
let locale=initialLocale();document.documentElement.lang=langPicker.value=locale;
function say(en,cn,tw,ja){return [en,cn,tw,ja][languages.indexOf(locale)]}
const words=new Map(`Language|语言|語言|言語
Steam Replay Generator |Steam 年报生成器|Steam 年度回顧產生器|Steam リプレイ作成ツール
How it works|使用说明|使用說明|使い方
Images stay on your device|图片仅在本机处理|圖片僅在本機處理|画像は端末内で処理
Source|数据来源|資料來源|データソース
Steam link|Steam 链接|Steam 連結|Steam リンク
Steam reports|Steam 年报|Steam 年度回顧|Steam リプレイ
Screenshots|截图拼图|截圖拼貼|スクショ合成
What kind of gamer are you?|你是哪种玩家？|你是哪種玩家？|あなたはどんなゲーマー？
Turn your Steam Replays into shareable stories. Find your signature game, busiest month and more.|把历年 Steam 年报做成分享卡，看看你最爱的游戏和玩得最多的月份。|把歷年 Steam 年度回顧做成分享卡，看看你最愛的遊戲和玩得最多的月份。|歴代の Steam リプレイをシェアカードに。お気に入りのゲームや一番遊んだ月を振り返ろう。
Steam profile URL, Replay URL or SteamID64|Steam 主页、年报链接或 SteamID64|Steam 個人檔案、年度回顧連結或 SteamID64|Steam プロフィール、リプレイの URL または SteamID64
Paste a Steam profile, Replay URL or SteamID64|粘贴 Steam 主页、年报链接或 SteamID64|貼上 Steam 個人檔案、回顧連結或 SteamID64|Steam の URL か SteamID64 を貼り付け
Make my cards|生成分享卡|產生分享卡|カードを作成
Find my profile ↗|查看我的主页 ↗|查看個人檔案 ↗|プロフィールを開く ↗
Only public reports are read. No Steam login needed here.|仅读取公开年报，无须在这里登录 Steam。|只讀取公開回顧，無須在此登入 Steam。|公開リプレイのみ対応。ここでのログインは不要です。
For live imports, open|要导入链接，请在 Mac 上打开|要匯入連結，請在 Mac 上開啟|リンクから読み込むには Mac で次を開いてください：
on your Mac. This file preview supports sample posters and screenshots.|。此预览支持示例海报和截图。|。此預覽支援範例海報和截圖。|。このプレビューではサンプルとスクショが使えます。
Open local app ↗|打开本地版 ↗|開啟本機版 ↗|ローカル版を開く ↗
Choose Replay HTML files|选择年报 HTML 文件|選擇年度回顧 HTML 檔|リプレイの HTML を選択
Choose up to five English Replay pages saved as HTML. Files stay on this device. Covers load from Steam.|选择保存为 HTML 的英文公开年报，最多 5 份。文件留在本机，封面从 Steam 加载。|選擇儲存為 HTML 的英文公開回顧，最多 5 份。檔案留在本機，封面從 Steam 載入。|英語の公開リプレイを HTML で保存して選択（最大 5 件）。ファイルは端末内で処理し、表紙は Steam から取得します。
Open Steam Replay ↗|打开 Steam 年报 ↗|開啟 Steam 年度回顧 ↗|Steam リプレイを開く ↗
Import by link on desktop ↗|电脑端用链接导入 ↗|電腦版用連結匯入 ↗|PC でリンクから読み込む ↗
My Steam stories|我的 Steam 故事|我的 Steam 故事|私の Steam ストーリー
Sample|示例|範例|サンプル
Enlarge poster|放大海报|放大海報|ポスターを拡大
Story|主题|主題|テーマ
Gaming DNA|游戏人格|遊戲人格|ゲームタイプ
Peak month|巅峰月份|巔峰月份|最多プレイ月
Evolution|生涯变化|生涯變化|時間の推移
Cover wall|封面墙|封面牆|カバー集
Yearbook|游戏年鉴|遊戲年鑑|ゲーム年鑑
Make it yours|自定义海报|自訂海報|カスタマイズ
Template|模板|範本|テンプレート
Arcade|街机|街機|アーケード
Neon|霓虹|霓虹|ネオン
Paper|纸张|紙張|ペーパー
Image size|图片尺寸|圖片尺寸|画像サイズ
Post · 4:5|帖子 · 4:5|貼文 · 4:5|投稿 · 4:5
Story · 9:16|动态 · 9:16|限時動態 · 9:16|ストーリー · 9:16
Years on poster|展示年份|顯示年份|表示する年
Show avatar & name|显示头像和昵称|顯示頭像與暱稱|アバターと名前を表示
Game covers|游戏封面|遊戲封面|ゲームの表紙
Show playtime bars|显示时长进度条|顯示遊玩時間長條|プレイ時間のバーを表示
Download PNG|下载 PNG|下載 PNG|PNG を保存
Copy image|复制图片|複製圖片|画像をコピー
Share|分享|分享|共有
Copy caption|复制文案|複製文案|文章をコピー
Use screenshots instead|改用截图拼图|改用截圖拼貼|スクショを使う
Poster preview|海报预览|海報預覽|ポスターのプレビュー
Close|关闭|關閉|閉じる
Enlarged Steam Replay poster|放大的 Steam 海报|放大的 Steam 海報|拡大した Steam ポスター
Make your poster|制作海报|製作海報|ポスターの作り方
Open your Steam profile in a browser. Copy the full address after it opens, or use a shared Replay link with a numeric ID.|在浏览器打开 Steam 主页，复制完整网址，也可以用含数字 ID 的年报分享链接。|在瀏覽器開啟 Steam 個人檔案並複製完整網址，或使用含數字 ID 的回顧分享連結。|Steam プロフィールの完全な URL または数字 ID 付きのリプレイ共有 URL をコピーします。
ReplayKit sends your profile name or ID to its lookup service to check public Steam reports from 2022 to 2026. No Steam cookies are sent.|ReplayKit 将主页名称或 ID 发给查询服务，读取 2022 至 2026 年的公开年报，不会发送 Steam 登录凭据。|ReplayKit 將個人檔案名稱或 ID 傳給查詢服務，讀取 2022 至 2026 年的公開回顧，不會傳送 Steam 登入資訊。|ReplayKit の検索サービスにプロフィール名か ID を送信し、2022 年から 2026 年までの公開リプレイを確認します。Steam の Cookie は送信しません。
Import saved reports instead|改用已保存的年报文件|改用已儲存的回顧檔案|保存したリプレイを使う
Open a public Steam Replay in English for each year you want.|打开每一年的公开 Steam 年报，页面语言选英语。|開啟每一年的公開 Steam 回顧，網頁語言選英文。|各年の公開 Steam リプレイを英語で開きます。
Save each page with Ctrl+S or ⌘S as HTML only. Choose those files together here.|按 Ctrl+S 或 ⌘S，选择“仅 HTML”保存网页。回到这里，一次选中这些文件。|按 Ctrl+S 或 ⌘S，選「僅 HTML」儲存網頁。回到這裡一次選取這些檔案。|Ctrl+S または ⌘S で「HTML のみ」として保存し、ここでまとめて選びます。
Choose years and a template. Uncheck Show avatar & name to hide your public identity in the PNG. Game artwork is fetched from Steam when available.|选择年份和模板。取消显示头像和昵称即可匿名导出。可用封面由 Steam 提供。|選擇年份和範本。取消顯示頭像與暱稱即可匿名匯出。封面由 Steam 提供。|年とテンプレートを選びます。匿名にするにはアバターと名前の表示をオフにします。表紙は Steam から取得します。
Choose your years, theme and language. Download the PNG or copy the caption.|选择年份、模板和语言，再下载 PNG 或复制文案。|選擇年份、範本和語言，再下載 PNG 或複製文案。|年、テンプレート、言語を選び、PNG を保存するか文章をコピーします。
Only publicly visible Replay pages work. Your profile and each Replay have separate visibility settings. To keep reports private, use Screenshots.|仅支持公开年报。主页和各年年报的可见性分别设置。私密年报可使用截图拼图。|只支援公開回顧。個人檔案與各年回顧分別設定公開範圍。私人回顧可使用截圖拼貼。|公開リプレイのみ対応。プロフィールと各年の公開設定は別です。非公開の場合はスクショを使えます。
Steam Replay Collage Maker|Steam 年报拼图|Steam 年度回顧拼貼|Steam リプレイコラージュ
Turn your yearly Steam highlights into one shareable image.|把历年 Steam 高光时刻拼成一张图。|把歷年 Steam 精彩時刻拼成一張圖。|各年のハイライトを一枚の画像に。
Your replays|我的年报|我的回顧|リプレイ一覧
Clear all|清空|清除全部|すべて削除
Choose or drop images|选择或拖入图片|選擇或拖入圖片|画像を選択・ドロップ
PNG, JPG, WebP · Up to 5 files|PNG、JPG、WebP · 最多 5 张|PNG、JPG、WebP · 最多 5 張|PNG、JPG、WebP · 最大 5 枚
Drag to reorder|拖动排序|拖曳排序|ドラッグで並べ替え
Sort by year|按年份排序|依年份排序|年順に並べる
Preview|预览|預覽|プレビュー
Enlarge preview|放大预览|放大預覽|拡大表示
Add at least two images to make a collage.|至少添加两张图片。|請至少加入兩張圖片。|画像を 2 枚以上追加してください。
Try the sample|试用示例|試用範例|サンプルを試す
Choose images|选择图片|選擇圖片|画像を選択
Layout|布局|版面|配置
Format|比例|比例|比率
Original|原始比例|原始比例|元の比率
16:9 Wide|16:9 横版|16:9 橫式|16:9 横長
1:1 Square|1:1 方形|1:1 方形|1:1 正方形
4:5 Portrait|4:5 竖版|4:5 直式|4:5 縦長
9:16 Story|9:16 动态|9:16 限時動態|9:16 ストーリー
Image fit|图片适配|圖片縮放|表示方法
Fit|完整显示|完整顯示|全体を表示
Fill & crop|填充裁剪|填滿裁切|切り抜き
Gap|间距|間距|間隔
Background|背景|背景|背景
Labels|标签|標籤|ラベル
Years|年份|年份|年
ReplayKit is an independent tool, unaffiliated with Valve or Steam.|ReplayKit 是独立工具，与 Valve 和 Steam 无关联。|ReplayKit 是獨立工具，與 Valve 和 Steam 無關。|ReplayKit は Valve や Steam とは提携していない独立ツールです。
Reset layout|重置布局|重設版面|配置をリセット
Save your Steam Replay images or take screenshots. Use the same shape for each year for the cleanest result.|下载 Steam 年报图片或截图。建议每年使用相同比例。|下載 Steam 回顧圖片或截圖。建議每年使用相同比例。|リプレイ画像を保存するかスクショを撮ります。各年の比率を揃えるときれいです。
Choose or drop 2 to 5 files. Your first import replaces the sample. Years are guessed from filenames. Click a year to edit it, then sort or drag the rows.|选择或拖入 2 至 5 张图片替换示例。年份根据文件名推断，点击可编辑，拖动可排序。|選擇或拖入 2 至 5 張圖片取代範例。年份依檔名推測，點選可編輯，拖曳可排序。|画像を 2～5 枚選ぶとサンプルが置き換わります。ファイル名から推定された年は編集でき、ドラッグで並べ替えられます。
Choose a layout and format. Fit keeps everything visible. Fill crops from the center. Turn on Years to add captions below your screenshots.|选择布局和比例。完整显示会保留整张图，填充会居中裁剪。开启年份可在图下添加标签。|選擇版面和比例。完整顯示保留整張圖，填滿會置中裁切。開啟年份可在圖下加入標籤。|配置と比率を選びます。全体表示か中央で切り抜くかを選べます。年をオンにすると下に年が入ります。
Download your PNG. The preview uses the same placement as the full-size file.|下载 PNG，导出布局与预览一致。|下載 PNG，匯出版面與預覽一致。|プレビューと同じ配置で PNG を保存します。
All processing happens in this tab. Nothing is uploaded or saved after you close it. Sample artwork and stats are illustrative.|拼图仅在本页处理，关闭后不保留图片。示例插画和数据仅供演示。|拼貼僅在本頁處理，關閉後不保留圖片。範例插畫和資料僅供示範。|合成はこのタブ内で完結し、閉じると画像は残りません。サンプルは架空のものです。
Enlarged collage|放大的拼图|放大的拼貼|拡大したコラージュ
Automatic|自动|自動|自動
Side by side|并排|並排|横並び
Stacked|上下排列|上下排列|縦並び
Balanced grid|均衡网格|均衡網格|グリッド
Midnight|午夜蓝|午夜藍|ミッドナイト
White|白色|白色|白
Violet|紫色|紫色|紫
Teal|青色|青色|青緑
Illustrative year|示例年份|範例年份|サンプルの年
Edit year|编辑年份|編輯年份|年を編集
Move up|上移|上移|上へ
Move down|下移|下移|下へ
Remove|删除|移除|削除
Replace all images|替换全部图片|取代全部圖片|すべての画像を置き換え
Replace all|全部替换|全部取代|すべて置換
Collage of|拼图：|拼貼：|コラージュ：
Only five images fit. Extra files were skipped.|最多 5 张，已跳过多余文件。|最多 5 張，已略過多餘檔案。|最大 5 枚です。残りはスキップしました。
Some files could not be opened.|部分文件无法打开。|部分檔案無法開啟。|開けないファイルがあります。
Add one more image to enable download.|再加一张图片即可下载。|再加一張圖片即可下載。|もう 1 枚追加すると保存できます。
Check the estimated years in your image list.|请核对自动推断的年份。|請核對自動推測的年份。|推定された年を確認してください。
Choose valid PNG, JPG or WebP images up to 32 MB and 50 MP each.|请选择 PNG、JPG 或 WebP，单张不超过 32 MB 和 5000 万像素。|請選擇 PNG、JPG 或 WebP，單張不超過 32 MB 和 5000 萬畫素。|PNG、JPG、WebP を選択（各 32 MB、5000 万画素以下）。
Could not save this image. Try a smaller file.|保存失败，请缩小图片。|儲存失敗，請縮小圖片。|保存できません。小さい画像を試してください。
Could not create the PNG.|生成 PNG 失败。|產生 PNG 失敗。|PNG を作成できません。
GAMES PLAYED|玩过的游戏|玩過的遊戲|プレイしたゲーム
Games|游戏数|遊戲數|ゲーム数
Achievements|成就|成就|実績
Rare achievements|稀有成就|稀有成就|レア実績
New games|新游戏|新遊戲|新規ゲーム
MOST PLAYED|最常玩的游戏|最常玩的遊戲|よく遊んだゲーム
Steam player|Steam 玩家|Steam 玩家|Steam プレイヤー
MY REPLAY|我的回顾|我的回顧|私のリプレイ
MY GAMING TYPE|我的游戏人格|我的遊戲人格|私のゲームタイプ
ONE-TRACK MIND|一心一意|一心一意|一途なゲーマー
THE SPECIALIST|专精玩家|專精玩家|スペシャリスト
THE LOYALIST|长情玩家|長情玩家|常連プレイヤー
THE EXPLORER|探索家|探索家|冒険家
THE REGULAR|再来一局|再來一局|もう一戦派
My Steam library is a launcher for one game.|我的 Steam 库就是这一款游戏的启动器。|我的 Steam 收藏庫就是這款遊戲的啟動器。|私の Steam はこのゲーム専用ランチャー。
Other games had to share the leftovers.|剩下的时间，其他游戏分着用吧。|剩下的時間，其他遊戲分著用吧。|ほかのゲームは残り時間で。
Too many worlds to stay in just one.|世界这么多，怎么能只逛一个？|世界這麼多，怎麼能只逛一個？|ひとつの世界じゃ物足りない。
There’s always time for one more round.|再忙也能再来一局。|再忙也能再來一局。|もう一戦する時間ならある。
STEADY PLAY|稳定发挥|穩定發揮|変わらないペース
LEVELING UP|渐入佳境|漸入佳境|レベルアップ
THROWBACK|回到那一年|回到那一年|あの頃をもう一度
MY PEAK YEAR|我的巅峰之年|我的巔峰之年|一番遊んだ年
IN ROTATION|我的常玩清单|我的常玩清單|お気に入りのゲーム
Checking|查询中|查詢中|確認中
No selection|未选择|未選擇|未選択
Illustrative stats|示例数据|範例資料|サンプルデータ
Public reports only|仅公开年报|僅公開回顧|公開リプレイのみ
Select an available year to export.|请选择年份后导出。|請選擇年份後匯出。|年を選んで保存してください。
Looking up public Steam reports…|正在读取公开年报…|正在讀取公開回顧…|公開リプレイを読み込み中…
Select at least one year.|请至少选择一年。|請至少選擇一年。|年を 1 つ以上選んでください。
No poster yet. Try another link or use screenshots.|暂无海报，请更换链接或使用截图。|尚無海報，請更換連結或使用截圖。|別の URL またはスクショをお試しください。
No cover available for this card.|此卡暂无可用封面。|此卡暫無可用封面。|利用可能な表紙がありません。
Retrying…|正在重试…|正在重試…|再試行中…
Retry covers|重试加载封面|重新載入封面|表紙を再取得
Retry failed.|重试失败。|重試失敗。|再試行に失敗しました。
Not public / missing|未公开或缺失|未公開或缺少|非公開・未作成
Unreadable|无法解析|無法解析|解析不可
Connection error|连接失败|連線失敗|接続エラー
Try later|稍后再试|稍後再試|後で再試行
Unavailable|不可用|無法使用|利用不可
Caption copied.|文案已复制。|文案已複製。|文章をコピーしました。
Image copied.|图片已复制。|圖片已複製。|画像をコピーしました。
Clipboard unavailable. Download the PNG instead.|剪贴板不可用，请下载 PNG。|剪貼簿無法使用，請下載 PNG。|コピーできません。PNG を保存してください。
Sharing unavailable. Download the PNG instead.|分享不可用，请下载 PNG。|無法分享，請下載 PNG。|共有できません。PNG を保存してください。
Select two or more years with playtime|请选择至少两个有时长的年份|請選擇至少兩個有時數的年份|プレイ時間のある年を 2 つ以上選択
Monthly totals required for each year|每年都需要月度时长|每年都需要每月時數|各年の月別時間が必要です
Game rankings required|需要游戏排名|需要遊戲排名|ランキングが必要です
Top game share required|需要第一名的时长占比|需要第一名的時數占比|首位のゲームの時間比率が必要です
Select a year|选择年份|選擇年份|年を選択
Checking…|正在查询…|查詢中…|確認中…
Checking public reports from 2022 to 2026…|正在查询 2022 至 2026 年的公开年报…|正在查詢 2022 至 2026 年的公開回顧…|2022～2026 年の公開リプレイを確認中…
Paste the full Steam profile or Replay link, or a 17-digit SteamID64. Links with /my/ need to be opened in Steam first.|请粘贴完整主页、年报链接或 17 位 SteamID64。含 /my/ 的链接请先在 Steam 打开。|請貼上完整個人檔案、回顧連結或 17 位 SteamID64。含 /my/ 的連結請先在 Steam 開啟。|完全な URL か 17 桁の SteamID64 を入力してください。/my/ は先に Steam で開いてください。
Could not resolve this profile. Try its numeric SteamID64 or a shared Replay URL.|主页解析失败，请用数字 ID 或年报链接。|個人檔案解析失敗，請用數字 ID 或回顧連結。|数字 ID またはリプレイ URL を試してください。
Steam could not be reached. Check the connection and retry.|无法连接 Steam，请检查网络后重试。|無法連線 Steam，請檢查網路後重試。|Steam に接続できません。接続を確認してください。
Steam is limiting requests. Please try again later.|Steam 限制了请求频率，请稍后重试。|Steam 限制了請求頻率，請稍後重試。|Steam の制限により後で再試行してください。
Another import is running. Please wait a moment.|已有导入任务，请稍候。|正在匯入，請稍候。|ほかの読み込みが終わるまでお待ちください。
This profile is unavailable. Try a numeric SteamID64.|主页不可用，请用数字 ID。|個人檔案無法使用，請用數字 ID。|プロフィールを利用できません。数字 ID を試してください。
The local service did not respond. Start ReplayKit again and retry.|本地服务无响应，请重启 ReplayKit。|本機服務沒有回應，請重新啟動 ReplayKit。|ローカル版を再起動してください。
Open the local app to import your Steam link.|请打开本地版导入链接。|請開啟本機版匯入連結。|リンクはローカル版で読み込めます。`.split('\n').map(line=>{const [key,...values]=line.split('|');return [key.trim(),values]}));
function tr(key){return words.get(key)?.[languages.indexOf(locale)-1]??key}
function localizeRow(row,n){
 const names=[say(`Year for image ${n}`,`图片 ${n} 的年份`,`圖片 ${n} 的年份`,`画像 ${n} の年`),...['Move up','Move down','Remove'].map(key=>tr(key)+' '+n)];
 row.querySelectorAll('input,button').forEach((el,i)=>{el.title=tr(el.title);el.setAttribute('aria-label',names[i])});
}
// 只绑定界面常量，玩家名称、游戏标题与上传文件不参与翻译。
function bindLanguage(redraw){
 const bindings=[];
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode,key=node.data.trim();
  if(!words.has(key)||node.parentElement.closest('#list,#pick,#years,#msg,#kind,#shareStatus,#legend,#blank,#saved input,script'))continue;
  const raw=node.data;bindings.push(()=>node.data=raw.replace(key,()=>tr(key)));
 }
 document.querySelectorAll('[title],[aria-label],[placeholder],[alt]').forEach(el=>{
  for(const attr of ['title','aria-label','placeholder','alt']){const key=el.getAttribute(attr);if(words.has(key))bindings.push(()=>el.setAttribute(attr,tr(key)))}
 });
 function apply(){
  document.documentElement.lang=locale;document.title=tr('Steam Replay Generator')+' | ReplayKit';
  bindings.forEach(fn=>fn());document.querySelector('#notice').hidden=true;
  redraw();
 }
 langPicker.onchange=()=>{
  locale=langPicker.value;try{localStorage.setItem('replaykit.language',locale)}catch{}
  const url=new URL(location.href);if(url.searchParams.has('lang')){url.searchParams.set('lang',locale);try{history.replaceState(null,'',url)}catch{}}
  refreshSamples();apply();
 };
 apply();
}

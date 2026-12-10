export const newHabitats=['蕨影坡','朽木廊','季節水塘'];
const rows=[
 ['mantis','中華大刀螳','Tenodera sinensis','三角形頭部左右張望，帶刺的捕捉足在胸前收折。'],
 ['stick','越南竹節蟲','Medauroidea extradentata','六條細長的腿橫跨枝條，身體隨草莖般的節奏緩緩擺動。'],
 ['lacewing','普通草蛉','Chrysoperla carnea','看金色眼睛與屋脊狀的透明翅；細密的綠色翅脈在光下特別清楚。'],
 ['hoverfly','長尾管蚜蠅','Eristalis tenax','只有一對主要飛翼。牠先定點懸停，再突然橫移到下一朵花旁。'],
 ['hawkmoth','紅天蛾','Deilephila elpenor','狹長的橄欖色翅上帶粉色斜紋，訪花時快速振翼。'],
 ['earwig','歐洲蠼螋','Forficula auricularia','注意尾端成對的彎鉗；牠繞過潮濕木屑時會把鉗子微微抬起。'],
 ['stag','歐洲深山鍬形蟲','Lucanus cervus','雄蟲的大顎像一對鹿角。沿腐木前行時，大顎會向兩側張開。'],
 ['rhinoBeetle','獨角仙','Trypoxylus dichotomus','分叉頭角從圓厚的鞘翅前伸出。牠抬起前身，在樹皮邊緣探路。'],
 ['shield','南方綠椿象','Nezara viridula','綠色盾形背部中央有一塊三角盾片，觸鬚交替探向前方。'],
 ['firefly','端黑螢','Aquatica ficta','留意腹部末端：柔黃的光隨時間逐漸變亮，再漸漸熄下。'],
 ['centipede','少棘蜈蚣','Scolopendra mutilans','扁長的體節每側伸出一列腳，跨步波從頭端一路傳向尾端。'],
 ['damselfly','青紋細蟌','Ischnura senegalensis','細長青色腹部伸過水岸；停棲時兩對狹翅向背上收合。'],
 ['treefrog','日本樹蛙','Dryophytes japonicus','腳趾末端的小吸盤貼住岸邊，淡色喉部隨呼吸鼓起。'],
 ['newt','東方蠑螈','Hypselotriton orientalis','四條短腿貼著池岸，側扁的尾巴像波浪一樣彎向兩側。'],
 ['shrew','亞洲家鼩','Suncus murinus','尖長的吻與鬍鬚探過泥面，細尾巴跟著快速穿梭的身體擺動。']
];
export const meadowSites=rows.map(([id,short,latin,note],i)=>({id,name:short,short,latin,note,x:(i%2?-1:1)*(id==='damselfly'?3.3:2.25),z:-36.7-i*3.05,span:id==='centipede'||id==='shrew'?2.7:1.95,region:newHabitats[Math.floor(i/5)]}));
export const meadowPools=[{x:5.35,z:-74.5,rx:3.15,rz:5.2},{x:-6.3,z:-72,rx:2.7,rz:3.2}];

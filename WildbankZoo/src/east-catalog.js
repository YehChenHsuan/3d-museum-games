export const regions=['山林溪谷','旱地與桉林','熱帶林緣','河口濕地','岩岸與島嶼','高山與極地'];
const species=[
 ['bison','美洲野牛','Bison bison','肩峰高聳，低頭時前半身的深色長毛跟著晃動。'],
 ['moose','駝鹿','Alces alces','掌狀角隨頭轉動，長腿跨過林地的淺草。'],
 ['redpanda','小貓熊','Ailurus fulgens','看蓬鬆環紋尾巴如何在移動時保持平衡。'],
 ['panda','大貓熊','Ailuropoda melanoleuca','在竹叢旁坐起，以黑色前掌把竹枝送到嘴邊。'],
 ['oryx','阿拉伯大羚羊','Oryx leucoryx','修長雙角從頭頂伸出，牠在乾草間停步覓食。'],
 ['camel','雙峰駱駝','Camelus bactrianus','兩座駝峰與彎曲長頸在緩步時一起搖動。'],
 ['kangaroo','赤大袋鼠','Osphranter rufus','後腿一起蹬地，粗長的尾巴在落地時向後伸。'],
 ['koala','無尾熊','Phascolarctos cinereus','抱住桉樹枝幹，抬起圓耳朵和黑鼻子嗅聞葉片。'],
 ['tapir','馬來貘','Tapirus indicus','黑白鞍形斑紋十分醒目，短鼻會伸向地面。'],
 ['okapi','㺢㹢狓','Okapia johnstoni','注意後腿白色橫紋，牠用較長的脖子探向樹葉。'],
 ['anteater','大食蟻獸','Myrmecophaga tridactyla','尖細的長吻貼近土丘，後方是幾乎拖地的巨大毛尾。'],
 ['lemur','環尾狐猴','Lemur catta','直立的黑白長尾在枝石之間擺動。'],
 ['capybara','水豚','Hydrochoerus hydrochaeris','短腿撐起桶形身體，在水邊以鈍圓口鼻啃草。'],
 ['otter','亞洲小爪水獺','Aonyx cinereus','流線形軀幹與長尾貼著淺水轉向。'],
 ['peafowl','藍孔雀','Pavo cristatus','藍色長頸後方展開帶眼狀斑的扇形羽屏。'],
 ['pelican','卷羽鵜鶘','Pelecanus crispus','大喙下的囊袋隨著俯身探水一起上下移動。'],
 ['penguin','非洲企鵝','Spheniscus demersus','黑背白腹的企鵝直立搖步，兩旁的鰭狀翼向外張開。'],
 ['seal','港海豹','Phoca vitulina','橢圓軀幹貼著水面，成對後鰭隨身體擺動。'],
 ['tortoise','加拉巴哥象龜','Chelonoidis niger','沉重的圓拱甲殼下，粗壯的腳緩緩換步。'],
 ['croc','尼羅鱷','Crocodylus niloticus','長吻與背部骨板露出水面，粗尾在身後左右彎動。'],
 ['reindeer','馴鹿','Rangifer tarandus','公母都長角，頸部垂著奶白色長毛，寬大的蹄能踩雪。'],
 ['alpaca','羊駝','Vicugna pacos','蓬鬆的毛一路長到脖子，香蕉形的耳朵常常豎起。'],
 ['polarbear','北極熊','Ursus maritimus','厚實白毛下其實是黑色皮膚，巨大的前掌像船槳。'],
 ['snowleopard','雪豹','Panthera uncia','灰白毛上的玫瑰斑是偽裝，粗長的尾巴幾乎和身體一樣長。'],
 ['arcticfox','北極狐','Vulpes lagopus','短耳短吻減少散熱，冬毛雪白蓬鬆。'],
 ['puffin','北極海鸚','Fratercula arctica','黑白相間的身體配上三色大喙，站立時像穿著燕尾服。']
];
export const eastSites=species.map(([id,name,latin,description],i)=>({id,name,latin,description,east:true,count:1,region:regions[Math.min(5,Math.floor(i/4))],habitat:regions[Math.min(5,Math.floor(i/4))]+'・'+name,center:56+Math.floor(i/2)*11.5,bank:i%2?1:-1,action:description}));
export const eastBounds={gate:49.5,end:201.5,zMin:7.65,zMax:11.8};

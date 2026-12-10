const observations=[
 ['spider','斑馬跳蛛','Salticus scenicus',2.2,13.5,1.25,'前排兩隻大眼朝向前方。跳蛛先伏低身體，再短跳一段並重新站穩。'],
 ['dragonfly','杜松蜻蜓','Orthetrum sabina',4.80,11.35,3.1,'積水上方有四片狹長透明翅。牠短暫懸停，再橫移到另一處水面。'],
 ['bee','西方蜜蜂','Apis mellifera',2.75,6.75,1.55,'循白花尋找帶條紋的腹部。蜜蜂會在花旁振翅盤旋，再降到花心附近。'],
 ['butterfly','柑橘鳳蝶','Papilio xuthus',-2.55,3.85,2.75,'淡黃與黑色的翅面一張一合，後翅拖著兩枚短尾。牠在花頂輕輕起落。'],
 ['hopper','中華劍角蝗','Acrida cinerea',-2.30,-.65,2.2,'綠色身軀細長，頭部像草尖。粗壯的後腿折起，再蹬地向前跳。'],
 ['cricket','雙斑蟋蟀','Gryllus bimaculatus',2.45,-3.65,1.75,'兩條長觸鬚在落葉間探動。深褐色前翅略微抬起，彼此快速摩擦。'],
 ['woodlouse','普通球鼠婦','Armadillidium vulgare',2.05,-8.45,1.35,'橢圓背部披著一道道灰色甲片。牠在潮濕的葉屑邊爬行，觸鬚不時掃地。'],
 ['slug','灰庭蛞蝓','Deroceras reticulatum',-1.85,-11.35,2.0,'找找沒有外殼的軟身動物。背上的外套膜像小鞍，腹足以細微波動向前滑。'],
 ['millipede','紅褐圓馬陸','Trigoniulus corallinus',-1.45,-16.45,2.7,'長長的圓筒形身體繞著根旁轉彎。體側兩排短腳以波浪般的順序擺動。'],
 ['springtail','帶紋跳蟲','Orchesella cincta',-1.65,-25.55,.93,'留意土粒旁的微小斑紋。牠以腹面彈器迅速彈起，落地後收回彈器。'],
 ['groundbeetle','粒步行蟲','Carabus granulatus',2.0,-30.85,1.74,'青銅色鞘翅有縱向隆脊。步行蟲沿出口的土面疾走，停下再轉向。']
];
export const neighbors=observations.map(([id,short,latin,x,z,span,note])=>({id,name:short,short,latin,x,z,span,note}));

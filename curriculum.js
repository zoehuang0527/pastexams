'use strict'

// The chapter lists follow the 114 school-year editions. Topics index the existing exam questions.
window.textbookCurriculum = {
  refinements: {
    rational: {
      fraction: ['分數運算', /分數|分母|分子|通分|約分|帶分數/],
      decimal: ['小數運算', /小數|小數點|循環小數/],
    },
    stat: {
      'stat-display': ['統計表與統計圖', /^(?!.*累積).*(長條圖|折線圖|圓形圖|次數分配|直方圖|圖例|統計表|列聯表)/],
      'stat-cumulative': ['累積次數與相對次數', /累積次數|累積相對|累積百分比/],
      'stat-center': ['平均數、中位數與眾數', /平均數|中位數|眾數|加權|算術平均/],
      'stat-spread': ['四分位數、全距與盒狀圖', /四分位|四分位距|全距|盒狀圖|箱型圖/],
    },
    solid: {
      views: ['立體圖形的三視圖', /三視圖|俯視|前視|上視|側視|左視|右視|正視/],
      'solid-measure': ['立體圖形的表面積與體積', /表面積|體積|柱體|錐體|立方/],
    },
    linear: {
      'linear-solve': ['移項與等量公理', /移項|等量公理|兩邊同|方程式的解/],
      'linear-model': ['一元一次方程式的列式與應用', /設.{0,12}為|依題意|列式|列方程式|單價|年齡/],
    },
    sys: {
      'sys-solve': ['代入消去法與加減消去法', /代入法|代入|加減法|消去|兩式相[加減]/],
      'sys-model': ['聯立方程式的列式與應用', /設.{0,12}為|列式|聯立|依題意|總價/],
    },
    inequality: {
      'inequality-solve': ['解不等式與不等號方向', /不等號|翻轉|方向|移項|兩邊/],
      'inequality-model': ['範圍、整數解與應用', /範圍|整數|至少|至多|不超過|介於/],
    },
    quad: {
      'quad-factor': ['因式分解解二次方程式', /因式分解|十字交乘|乘積為/],
      'quad-formula': ['配方法、公式解與判別式', /配方|公式解|求根公式|判別式/],
      'quad-model': ['二次方程式的應用', /設.{0,12}為|以.{0,10}表示|不合題意|負根|列式/],
    },
    seq: {
      'seq-arithmetic': ['等差數列與公差', /等差|公差/],
      'seq-ratio': ['等比數列與公比', /等比|公比|倍增/],
      'seq-sum': ['級數與總和', /級數|前.{1,5}項的和|前.{1,5}項和|首項.{0,9}末項/],
    },
    circle: {
      'circle-angle': ['圓心角、圓周角與弧', /圓心角|圓周角|圓內接|對弧/],
      'circle-tangent': ['切線、切點與半徑', /切線|切點|公切線|相切/],
      'circle-arc': ['弧長、圓周長與扇形面積', /弧長|周長|扇形|弓形|圓面積/],
    },
    parab: {
      'parab-graph': ['拋物線、頂點與對稱軸', /拋物線|頂點|對稱軸|開口方向/],
      'parab-extreme': ['二次函數的最大值與最小值', /最[大小]值|最大面積|最大.*最小|最高點|最低點/],
    },
    prob: {
      'prob-outcomes': ['等可能結果與樣本空間', /等可能|可能結果|總情形|樣本空間/],
      'prob-counting': ['計數與事件機率', /組合|排列|擲|骰|抽|樹狀圖|有利/],
    },
  },
  editions: {
    hanlin: { name: "翰林版", books: [
      [
        ["第1章 數與數線", ["number", "integer", "exp", "sci"]],
        ["第2章 標準分解式與分數運算", ["factor", "rational", "fraction", "decimal", "exp", "sci"]],
        ["第3章 一元一次方程式", ["linear", "linear-solve", "linear-model"]]
      ],
      [
        ["第1章 二元一次聯立方程式", ["sys", "sys-solve", "sys-model"]],
        ["第2章 直角坐標與二元一次方程式的圖形", ["coord", "line"]],
        ["第3章 比例", ["ratio"]],
        ["第4章 一元一次不等式", ["inequality", "inequality-solve", "inequality-model"]],
        ["第5章 統計圖表與統計數據", ["stat", "stat-display", "stat-center"]],
        ["第6章 線對稱與三視圖", ["angle", "polygon", "symmetry", "views"]]
      ],
      [
        ["第1章 乘法公式與多項式", ["ident", "poly"]],
        ["第2章 平方根與畢氏定理", ["rad", "pyth"]],
        ["第3章 因式分解", ["factoring"]],
        ["第4章 一元二次方程式", ["quad", "quad-factor", "quad-formula", "quad-model"]],
        ["第5章 統計資料處理", ["stat", "stat-cumulative", "stat-center"]]
      ],
      [
        ["第1章 數列與級數", ["seq", "seq-arithmetic", "seq-ratio", "seq-sum"]],
        ["第2章 線型函數與其圖形", ["litfunc", "line"]],
        ["第3章 三角形的基本性質", ["angle", "congr", "construction", "symmetry", "pyth"]],
        ["第4章 平行與四邊形", ["angle", "polygon", "quadshape", "area"]]
      ],
      [
        ["第1章 相似形與三角比", ["similar", "ratio", "area"]],
        ["第2章 圓形", ["circle", "circle-angle", "circle-tangent", "circle-arc"]],
        ["第3章 推理證明與三角形的心", ["center", "construction", "congr", "angle", "quadshape"]]
      ],
      [
        ["第1章 二次函數", ["parab", "parab-graph", "parab-extreme"]],
        ["第2章 統計與機率", ["prob", "prob-outcomes", "prob-counting", "stat", "stat-spread"]],
        ["第3章 立體圖形", ["solid", "solid-measure", "views"]]
      ]
    ] },
    knsh: { name: "康軒版", books: [
      [
        ["第1章 整數的運算", ["number", "integer", "exp", "sci"]],
        ["第2章 分數的運算", ["factor", "rational", "fraction", "decimal", "exp", "sci"]],
        ["第3章 一元一次方程式", ["linear", "linear-solve", "linear-model"]]
      ],
      [
        ["第1章 二元一次聯立方程式", ["sys", "sys-solve", "sys-model"]],
        ["第2章 直角坐標與二元一次方程式的圖形", ["coord", "line"]],
        ["第3章 比與比例式", ["ratio"]],
        ["第4章 一元一次不等式", ["inequality", "inequality-solve", "inequality-model"]],
        ["第5章 統計", ["stat", "stat-display", "stat-center"]],
        ["第6章 生活中的幾何", ["angle", "polygon", "symmetry", "views"]]
      ],
      [
        ["第1章 乘法公式與多項式", ["ident", "poly"]],
        ["第2章 平方根與畢氏定理", ["rad", "pyth"]],
        ["第3章 因式分解", ["factoring"]],
        ["第4章 一元二次方程式", ["quad", "quad-factor", "quad-formula", "quad-model"]],
        ["第5章 統計資料處理", ["stat", "stat-cumulative", "stat-center"]]
      ],
      [
        ["第1章 數列與級數", ["seq", "seq-arithmetic", "seq-ratio", "seq-sum"]],
        ["第2章 函數", ["litfunc", "line"]],
        ["第3章 三角形的基本性質", ["angle", "congr", "construction", "symmetry", "pyth"]],
        ["第4章 平行與四邊形", ["angle", "polygon", "quadshape", "area"]]
      ],
      [
        ["第1章 相似形", ["similar", "ratio", "area"]],
        ["第2章 圓", ["circle", "circle-angle", "circle-tangent", "circle-arc"]],
        ["第3章 幾何與證明", ["center", "construction", "congr", "angle", "quadshape"]]
      ],
      [
        ["第1章 二次函數", ["parab", "parab-graph", "parab-extreme"]],
        ["第2章 統計與機率", ["prob", "prob-outcomes", "prob-counting", "stat", "stat-spread"]],
        ["第3章 生活中的立體圖形", ["solid", "solid-measure", "views"]]
      ]
    ] },
    nani: { name: "南一版", books: [
      [
        ["第1章 整數運算與科學記號", ["number", "integer", "exp", "sci"]],
        ["第2章 因數分解與分數運算", ["factor", "rational", "fraction", "decimal", "exp", "sci"]],
        ["第3章 一元一次方程式", ["linear", "linear-solve", "linear-model"]]
      ],
      [
        ["第1章 二元一次聯立方程式", ["sys", "sys-solve", "sys-model"]],
        ["第2章 平面直角坐標系", ["coord", "line"]],
        ["第3章 比例", ["ratio"]],
        ["第4章 一元一次不等式", ["inequality", "inequality-solve", "inequality-model"]],
        ["第5章 統計圖表與資料分析", ["stat", "stat-display", "stat-center"]],
        ["第6章 生活中的幾何圖形", ["angle", "polygon", "symmetry", "views"]]
      ],
      [
        ["第1章 乘法公式與多項式", ["ident", "poly"]],
        ["第2章 平方根與畢氏定理", ["rad", "pyth"]],
        ["第3章 因式分解", ["factoring"]],
        ["第4章 一元二次方程式", ["quad", "quad-factor", "quad-formula", "quad-model"]],
        ["第5章 統計資料處理與圖表", ["stat", "stat-cumulative", "stat-center"]]
      ],
      [
        ["第1章 數列與等差級數", ["seq", "seq-arithmetic", "seq-ratio", "seq-sum"]],
        ["第2章 函數及其圖形", ["litfunc", "line"]],
        ["第3章 三角形的性質與尺規作圖", ["angle", "congr", "construction", "symmetry", "pyth"]],
        ["第4章 平行與四邊形", ["angle", "polygon", "quadshape", "area"]]
      ],
      [
        ["第1章 比例線段與相似形", ["similar", "ratio", "area"]],
        ["第2章 圓的性質", ["circle", "circle-angle", "circle-tangent", "circle-arc"]],
        ["第3章 推理證明與三角形的心", ["center", "construction", "congr", "angle", "quadshape"]]
      ],
      [
        ["第1章 二次函數", ["parab", "parab-graph", "parab-extreme"]],
        ["第2章 統計與機率", ["prob", "prob-outcomes", "prob-counting", "stat", "stat-spread"]],
        ["第3章 立體幾何圖形", ["solid", "solid-measure", "views"]]
      ]
    ] }
  }
}

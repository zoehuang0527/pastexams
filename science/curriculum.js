'use strict'

// A chapter can teach more than one concept, and an exam question can belong to several chapters.
window.textbookCurriculum = {
  refinements: {
    cell: {
      microscope: ['顯微鏡的構造與操作', /目鏡|物鏡|顯微鏡|視野|放大倍率/],
      membrane: ['物質進出細胞', /細胞膜|滲透|擴散|濃度差/],
    },
    plant: {
      photosynthesis: ['光合作用、植物養分與呼吸', /光合作用|葉綠|光照|固碳|澱粉|氣孔|呼吸作用/],
      'plant-transport': ['植物的構造與運輸', /木質部|韌皮部|導管|篩管|維管束|蒸散|根毛|蒸騰/],
      'plant-response': ['植物的感應', /向光|向地|背地|向觸|屈性|向性|薄壁細胞.*重力|含羞草|感應/],
    },
    human: {
      nutrition: ['人體消化、養分與酵素', /消化|消化道|胃液|胰液|唾液|酵素|小腸|養分吸收/],
      circulation: ['循環、免疫與防禦', /血球|抗體|抗原|免疫|血液|血漿|心臟|血管|淋巴|血型/],
      control: ['神經、感官與內分泌', /神經|反射|受器|大腦|脊髓|小腦|腦幹|激素|內分泌|荷爾蒙|突觸|刺激/],
      homeostasis: ['呼吸、排泄與恆定', /氣體交換|橫膈|肺泡|呼吸|排泄|尿液|腎|恆定|體溫|血糖|汗/],
    },
    evolution: {
      'natural-selection': ['化石、演化與天擇', /化石|天擇|演化|自然選擇|適者生存|族群.*比例|抗藥性|共同祖先/],
      taxonomy: ['生物分類與親緣關係', /物種|同屬|同科|同目|分類|二名法|學名|親緣|植物界|動物界|被子|裸子|脊椎|真菌|藻類|蕨類/],
    },
    ecology: {
      biodiversity: ['生物多樣性與保育', /多樣性|保育|外來種|入侵種|滅絕|原生種|棲地破碎|永續/],
    },
    matter: {
      atoms: ['原子、分子與週期表', /質子|中子|電子|分子|原子|週期表|化學式|元素符號/],
      mixtures: ['純物質、混合物與物質性質', /純物質|混合物|物理性質|化學性質|水與空氣|氣體成分|元素與化合物/],
    },
    solution: {
      solubility: ['溶解度、濃度與分離', /溶解度|飽和|溶質|溶劑|濃度|過濾|層析|結晶|萃取|蒸餾/],
    },
    reaction: {
      stoichiometry: ['化學反應式、質量守恆與化學計量', /質量守恆|化學式|係數|莫耳|反應式|原子數|反應物|生成物/],
      rate: ['反應速率與催化', /速率|反應快慢|催化|接觸面積|反應時間|反應速度|初始速率/],
      equilibrium: ['可逆反應與平衡', /可逆|平衡|正反應|逆反應/],
    },
    redox: {
      oxidation: ['氧化還原與金屬活性', /活性|氧化|還原|鏽|得氧|失氧|燃燒|冶煉/],
      electrochem: ['電池與電流的化學效應', /電池|電解|陽極|陰極|電鍍|伏打|半反應/],
    },
    'acid-base': {
      ions: ['離子、電解質與導電', /離子|電解質|導電|解離/],
      acidity: ['酸鹼指示劑與 pH', /指示劑|石蕊|廣用試紙|酸性|鹼性|pH|酚酞/],
      neutralization: ['酸鹼中和與鹽類', /中和|鹽類|滴定|酸.*鹼.*水/],
    },
    thermal: {
      heat: ['溫度、熱量、比熱與熱傳', /比熱|熱量|熱傳|熱平衡|熱輻射|溫度計|熱對流|熱傳導/],
      phase: ['物質三態與物態變化', /三態|熔化|凝固|沸騰|蒸發|昇華|凝結|液化|氣化/],
    },
    mechanics: {
      motion: ['位置、速度與加速度', /位移|路徑長|速率|速度|加速度|直線運動|自由落體|運動圖/],
      forces: ['力、摩擦與力的平衡', /摩擦力|拉力|彈力|張力|正向力|合力|平衡/],
      newton: ['牛頓運動定律與萬有引力', /牛頓|慣性|作用力|反作用力|重力|萬有引力|圓周運動/],
      torque: ['力矩與槓桿平衡', /力臂|力矩|槓桿|支點|轉動效應/],
    },
    pressure: {
      buoyancy: ['浮力與浮沉', /浮力|浮沉|浮在|排開的液體|阿基米德|沉底|浮起/],
    },
    energy: {
      work: ['功與功率', /功率|做功|作功|焦耳|有效力|功＝|功等於/],
      'energy-change': ['動能、位能與能量守恆', /動能|位能|力學能|能量守恆|能量轉換|重力位能/],
      machines: ['簡單機械與機械利益', /簡單機械|滑輪|輪軸|省力|機械利益|槓桿|齒輪/],
    },
    wave: {
      'wave-properties': ['波速、波長與頻率', /波速|波長|振幅|週期|頻率|橫波|縱波/],
      sound: ['聲音的傳播、反射與音色', /聲音|聲波|音色|音調|回聲|超音波|分貝/],
    },
    optics: {
      mirrors: ['光的直進、反射與面鏡', /直進|反射|面鏡|平面鏡|鏡面|入射角|影子/],
      lenses: ['光的折射與透鏡成像', /折射|透鏡|焦距|焦點|近視|遠視|成像/],
      color: ['色光、色散與顏色', /色光|色散|顏色|濾色|三原色/],
    },
    electric: {
      static: ['靜電與電荷', /靜電|電荷|摩擦起電|感應起電|驗電器/],
      circuits: ['電流、電壓、電阻與電路', /歐姆|電阻|電流|電壓|串聯|並聯|電路/],
      'electric-power': ['電功率、用電安全與熱效應', /電功率|瓦特|千瓦|電費|保險絲|用電安全|熱效應|短路/],
    },
    geology: {
      weathering: ['風化、侵蝕、搬運與沉積', /風化|侵蝕|搬運|沉積|堆積|沖刷|地貌/],
    },
    tectonics: {
      earthquakes: ['地震、地震波與震度', /地震|震度|震央|震波|震源/],
      plates: ['板塊構造、山脈與火山', /板塊|火山|隱沒|造山|聚合|張裂/],
    },
    weather: {
      fronts: ['氣團、鋒面與天氣圖', /氣團|鋒面|等壓線|颱風|天氣圖|高氣壓|低氣壓/],
      atmosphere: ['大氣、雲雨與氣候', /大氣|溼度|濕度|降雨|凝結|雲雨|對流|季風|氣候/],
    },
    ocean: {
      tides: ['月球與潮汐', /潮汐|漲潮|退潮|滿潮|乾潮|大潮|小潮/],
      currents: ['洋流與海洋環境', /洋流|黑潮|海流|聖嬰|反聖嬰|海岸/],
    },
    astronomy: {
      moon: ['月相、日食與月食', /月相|日食|月食|月球|農曆|上弦|下弦|朔|望月/],
      sky: ['恆星、行星與宇宙', /行星|恆星|星系|星座|宇宙|彗星|望遠鏡/],
      seasons: ['晝夜、四季與太陽視運動', /晝夜|四季|日出|日落|竿影|自轉|公轉|太陽仰角/],
    },
    environment: {
      'earth-impact': ['環境變遷、防災與資源', /天然災害|污染|暖化|溫室|能源|資源|砂石|塑膠|防災|環境變遷/],
    },
    reproduction: {
      'reproduction-division': ['細胞分裂、減數分裂與染色體', /細胞分裂|減數分裂|染色體數|有絲分裂/],
      'reproduction-asexual': ['無性生殖與營養繁殖', /無性生殖|營養繁殖|出芽|扦插|分裂生殖/],
      'reproduction-sexual': ['有性生殖、受精與發育', /有性生殖|受精|配子|胚胎|授粉|精子|卵子/],
    },
    genetics: {
      'genetics-traits': ['顯性、隱性與遺傳法則', /顯性|隱性|基因型|表現型|孟德爾|遺傳機率/],
      'genetics-chromosomes': ['染色體、性別與人類遺傳', /染色體|伴性|性別|家族|身高|血型|親代/],
      'genetics-mutation': ['突變與生物科技', /突變|DNA|核酸|基因轉殖|生物科技/],
    },
    organic: {
      'organic-hydrocarbon': ['烴類與燃燒', /烴|烷|烯|丙炔|燃燒/],
      'organic-functional': ['醇、酸與酯', /醇|乙酸|醋酸|酯/],
      'organic-polymers': ['聚合物、塑膠與清潔劑', /聚合|塑膠|纖維|界面活性劑|清潔劑|肥皂/],
    },
    magnetic: {
      'magnetic-field': ['磁鐵、磁場與磁力線', /磁力線|磁極|指南針|磁針|地磁/],
      'magnetic-current': ['電流的磁效應與馬達', /通電|電流|線圈|電磁鐵|馬達|右手/],
      'magnetic-induction': ['電磁感應與發電機', /電磁感應|感應電流|發電機|感應電壓|磁通量/],
    },
  },
  editions: {
    hanlin: { name: "翰林版", books: [
      [
        ["第1章 生命世界與科學方法", ["bio-experiment", "experiment"]],
        ["第2章 生物體的組成", ["cell", "microscope", "membrane", "bio-experiment"]],
        ["跨科主題 微觀與巨觀", ["bio-experiment", "microscope", "cell", "measurement"]],
        ["第3章 生物體的營養", ["nutrition", "photosynthesis", "bio-experiment", "plant"]],
        ["第4章 生物體的運輸作用", ["circulation", "plant-transport", "bio-experiment"]],
        ["第5章 生物體的協調作用", ["control", "plant-response", "bio-experiment"]],
        ["第6章 生物體的恆定", ["human", "homeostasis", "bio-experiment"]]
      ],
      [
        ["第1章 生殖", ["reproduction", "reproduction-division", "reproduction-asexual", "reproduction-sexual"]],
        ["第2章 遺傳", ["genetics", "genetics-traits", "genetics-chromosomes", "genetics-mutation"]],
        ["第3章 生物的演化與分類", ["evolution", "natural-selection", "taxonomy", "geology"]],
        ["第4章 生物與環境", ["ecology", "biodiversity"]],
        ["第5章 環境保護與生態平衡", ["ecology", "biodiversity", "environment", "earth-impact"]],
        ["跨科主題 地球的過去、現在與未來", ["ecology", "biodiversity", "environment", "earth-impact"]]
      ],
      [
        ["第1章 基本測量", ["measurement", "experiment"]],
        ["第2章 物質的世界", ["matter", "mixtures", "solution", "solubility"]],
        ["第3章 波動與聲音", ["wave", "wave-properties", "sound"]],
        ["第4章 光、影像與顏色", ["optics", "mirrors", "lenses", "color"]],
        ["第5章 溫度與熱", ["thermal", "heat", "phase"]],
        ["第6章 物質的基本結構", ["matter", "atoms", "mixtures"]],
        ["跨科主題 太陽—地球的生命之光", ["optics", "mirrors", "lenses", "color"]]
      ],
      [
        ["第1章 化學反應", ["reaction", "stoichiometry"]],
        ["第2章 氧化還原反應", ["redox", "oxidation"]],
        ["第3章 電解質與酸鹼鹽", ["acid-base", "ions", "acidity", "neutralization", "solution"]],
        ["第4章 反應速率與平衡", ["reaction", "rate", "equilibrium"]],
        ["第5章 有機化合物", ["organic", "organic-hydrocarbon", "organic-functional", "organic-polymers"]],
        ["第6章 力與壓力", ["pressure", "buoyancy", "mechanics", "forces"]],
        ["跨科主題 永續──人類與環境的平衡", ["organic", "organic-hydrocarbon", "organic-functional", "organic-polymers", "environment", "earth-impact"]]
      ],
      [
        ["第1章 直線運動", ["motion"]],
        ["第2章 力與運動", ["mechanics", "forces", "newton", "motion"]],
        ["第3章 功與能", ["energy", "work", "energy-change", "torque", "machines"]],
        ["第4章 電流、電壓與歐姆定律", ["electric", "static", "circuits"]],
        ["跨科主題 能量與能源", ["energy", "energy-change", "environment", "earth-impact"]],
        ["第5章 地球的環境", ["geology", "weathering", "ocean", "currents"]],
        ["第6章 板塊運動與岩層的祕密", ["tectonics", "geology", "earthquakes", "plates"]],
        ["第7章 浩瀚的宇宙", ["astronomy", "moon", "sky", "seasons", "ocean", "tides"]]
      ],
      [
        ["第1章 電與生活", ["electric", "electric-power", "electrochem", "redox", "circuits"]],
        ["第2章 電與磁", ["magnetic", "magnetic-field", "magnetic-current", "magnetic-induction"]],
        ["第3章 變化莫測的天氣", ["weather", "fronts", "atmosphere"]],
        ["第4章 永續的地球", ["environment", "weather", "ocean", "currents", "atmosphere", "earth-impact"]],
        ["跨科主題 氣候變遷與調適", ["environment", "weather", "ocean", "currents", "atmosphere", "earth-impact"]]
      ]
    ] },
    knsh: { name: "康軒版", books: [
      [
        ["緒論 科學方法、進入實驗室", ["bio-experiment", "experiment"]],
        ["第1章 生命的特性", ["cell", "microscope", "membrane", "bio-experiment"]],
        ["跨科主題 世界的各種大小樣貌", ["bio-experiment", "microscope", "cell", "measurement"]],
        ["第2章 養分", ["nutrition", "photosynthesis", "bio-experiment", "plant"]],
        ["第3章 生物的運輸與防禦", ["circulation", "plant-transport", "bio-experiment"]],
        ["第4章 生物的協調作用", ["control", "plant-response", "bio-experiment"]],
        ["第5章 生物的恆定性", ["human", "homeostasis", "bio-experiment"]]
      ],
      [
        ["第1章 生殖", ["reproduction", "reproduction-division", "reproduction-asexual", "reproduction-sexual"]],
        ["第2章 遺傳", ["genetics", "genetics-traits", "genetics-chromosomes", "genetics-mutation"]],
        ["第3章 地球上的生物", ["taxonomy", "evolution", "natural-selection"]],
        ["第4章 生態系", ["ecology", "biodiversity"]],
        ["第5章 人類與環境", ["ecology", "biodiversity", "environment", "earth-impact"]],
        ["跨科主題 人、植物與環境的共存關係", ["ecology", "biodiversity", "environment", "earth-impact"]]
      ],
      [
        ["進入實驗室", ["experiment", "measurement"]],
        ["第1章 基本測量", ["measurement", "experiment"]],
        ["第2章 物質的世界", ["matter", "mixtures", "solution", "solubility"]],
        ["跨科主題 物質的分離", ["solution", "solubility", "experiment"]],
        ["第3章 波動與聲音", ["wave", "wave-properties", "sound"]],
        ["第4章 光", ["optics", "mirrors", "lenses", "color"]],
        ["第5章 溫度與熱", ["thermal", "heat", "phase"]],
        ["第6章 探索物質組成", ["matter", "atoms", "mixtures"]]
      ],
      [
        ["第1章 化學反應", ["reaction", "stoichiometry"]],
        ["第2章 氧化與還原", ["redox", "oxidation"]],
        ["第3章 電解質及酸鹼反應", ["acid-base", "ions", "acidity", "neutralization", "solution"]],
        ["第4章 反應速率與平衡", ["reaction", "rate", "equilibrium"]],
        ["第5章 有機化合物", ["organic", "organic-hydrocarbon", "organic-functional", "organic-polymers"]],
        ["跨科主題 低碳減塑護地球", ["organic", "organic-hydrocarbon", "organic-functional", "organic-polymers", "environment", "earth-impact"]],
        ["第6章 力與壓力", ["pressure", "buoyancy", "mechanics", "forces"]]
      ],
      [
        ["第1章 直線運動", ["motion"]],
        ["第2章 力與運動", ["mechanics", "forces", "newton", "motion"]],
        ["第3章 功與能", ["energy", "work", "energy-change", "torque", "machines"]],
        ["第4章 基本的靜電現象與電路", ["electric", "static", "circuits"]],
        ["跨科主題 能源", ["energy", "energy-change", "environment"]],
        ["第5章 水與陸地", ["geology", "weathering", "ocean", "currents"]],
        ["第6章 板塊運動與地球歷史", ["tectonics", "geology", "earthquakes", "plates"]],
        ["第7章 運動中的天體", ["astronomy", "moon", "sky", "seasons", "ocean", "tides"]]
      ],
      [
        ["第1章 電的應用", ["electric", "electric-power", "electrochem", "redox", "circuits"]],
        ["第2章 電流與磁現象", ["magnetic", "magnetic-field", "magnetic-current", "magnetic-induction"]],
        ["第3章 千變萬化的天氣", ["weather", "fronts", "atmosphere"]],
        ["第4章 全球氣候變遷與因應", ["environment", "weather", "ocean", "currents", "atmosphere", "earth-impact"]]
      ]
    ] },
    nani: { name: "南一版", books: [
      [
        ["第1章 生命的發現", ["cell", "microscope", "membrane", "bio-experiment"]],
        ["跨科主題 尺度的認識與運用", ["bio-experiment", "microscope", "cell", "measurement"]],
        ["第2章 生物體的營養", ["nutrition", "photosynthesis", "bio-experiment", "plant"]],
        ["第3章 生物體內的運輸", ["circulation", "plant-transport", "bio-experiment"]],
        ["第4章 生物體的協調作用", ["control", "plant-response", "bio-experiment"]],
        ["第5章 生物體內的恆定", ["human", "homeostasis", "bio-experiment"]]
      ],
      [
        ["第1章 新生命的誕生", ["reproduction", "reproduction-division", "reproduction-asexual", "reproduction-sexual"]],
        ["第2章 遺傳", ["genetics", "genetics-traits", "genetics-chromosomes", "genetics-mutation"]],
        ["第3章 形形色色的生物", ["taxonomy", "evolution", "natural-selection"]],
        ["第4章 生物與環境的交互作用", ["ecology", "biodiversity"]],
        ["第5章 生物多樣性與生態保育", ["ecology", "biodiversity", "environment", "earth-impact"]],
        ["跨科主題 全球暖化對生物多樣性的影響", ["biodiversity", "environment", "earth-impact"]]
      ],
      [
        ["第1章 基本測量", ["measurement", "experiment"]],
        ["第2章 認識物質的世界", ["matter", "mixtures", "solution", "solubility"]],
        ["第3章 波動與聲音的世界", ["wave", "wave-properties", "sound"]],
        ["跨科主題 生活中的波", ["wave", "wave-properties", "sound"]],
        ["第4章 光與色的世界", ["optics", "mirrors", "lenses", "color"]],
        ["第5章 冷暖天地", ["thermal", "heat", "phase"]],
        ["第6章 元素與化合物", ["matter", "atoms", "mixtures"]]
      ],
      [
        ["第1章 化學反應", ["reaction", "stoichiometry"]],
        ["第2章 氧化還原", ["redox", "oxidation"]],
        ["第3章 酸、鹼、鹽", ["acid-base", "ions", "acidity", "neutralization", "solution"]],
        ["跨科主題 天空的眼淚—酸雨", ["acid-base", "acidity", "environment", "earth-impact"]],
        ["第4章 反應速率與平衡", ["reaction", "rate", "equilibrium"]],
        ["第5章 有機化合物", ["organic", "organic-hydrocarbon", "organic-functional", "organic-polymers"]],
        ["第6章 力與壓力", ["pressure", "buoyancy", "mechanics", "forces"]]
      ],
      [
        ["第1章 直線運動", ["motion"]],
        ["第2章 力與運動", ["mechanics", "forces", "newton", "motion"]],
        ["第3章 功與機械應用", ["energy", "work", "energy-change", "torque", "machines"]],
        ["跨科主題 能量與能源", ["energy", "energy-change", "environment", "earth-impact"]],
        ["第4章 探索電的世界", ["electric", "static", "circuits"]],
        ["第5章 我們身邊的大地", ["geology", "weathering", "ocean", "currents"]],
        ["第6章 地球內部的變動與地史", ["tectonics", "geology", "earthquakes", "plates"]],
        ["第7章 太空和地球", ["astronomy", "moon", "sky", "seasons", "ocean", "tides"]]
      ],
      [
        ["第1章 電流與生活", ["electric", "electric-power", "electrochem", "redox", "circuits"]],
        ["第2章 生活中的電與磁", ["magnetic", "magnetic-field", "magnetic-current", "magnetic-induction"]],
        ["第3章 複雜多變的天氣", ["weather", "fronts", "atmosphere"]],
        ["第4章 全球氣候與環境變遷", ["environment", "weather", "ocean", "currents", "atmosphere", "earth-impact"]],
        ["跨科主題 全球氣候變遷與調適", ["environment", "weather", "ocean", "currents", "atmosphere", "earth-impact"]]
      ]
    ] }
  }
}

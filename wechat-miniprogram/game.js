// 海龟汤推理游戏 - 完整版
console.log('游戏开始启动')

// 游戏变量
var canvas, ctx, gameState = 'menu'
var currentMode = null
var currentSoup = null
var players = []
var friends = []
var guesses = []
var messages = []
var scrollOffset = 0
var maxScrollOffset = 0
var lastTouchY = 0
var isScrolling = false
var inputQuestion = '' // 输入的问题
var isInputFocused = false // 输入框是否聚焦
var inputElement = null // 输入框元素
var isInputCreated = false // 输入框是否已创建

// 性能优化变量
var objectPool = {
  bubbles: [],
  particles: [],
  buttons: []
}
var offscreenCanvas = null
var offscreenCtx = null
var lastFrameTime = 0
var frameCount = 0
var fps = 60
var maxMessages = 50 // 限制消息数量，防止内存泄漏

// 音效系统变量
var audioManager = {
  backgroundMusic: null,
  soundEffects: {},
  isMusicPlaying: false,
  isSoundEnabled: true,
  musicVolume: 0.5,
  soundVolume: 0.7
}

// 房间系统变量
var roomId = null
var roomPlayers = []
var 煲汤人 = null
var 喝汤人 = []
var currentQuestion = ''
var gamePhase = 'waiting' // waiting, selecting, playing, ended

// 网络连接变量
var ws = null
var playerId = null
var isConnected = false
var serverUrl = 'ws://localhost:8080' // WebSocket服务器地址

// 难度系统变量
var currentDifficulty = 'medium' // easy, medium, hard
var playerLevel = 1
var playerExp = 0
var expToNextLevel = 100
var completedSoups = [] // 已完成的题目ID
var soupRatings = {} // 题目评分 {soupId: rating}

// 成就系统变量
var achievements = {
  firstGame: false,
  推理大师: false,
  speedStar: false,
  perfect: false,
  easyMaster: false,
  mediumMaster: false,
  hardMaster: false
}

// 成就描述
var achievementDescriptions = {
  firstGame: '初出茅庐 - 完成第一个游戏',
  推理大师: '推理大师 - 连续10次正确推理',
  speedStar: '速度之星 - 在5分钟内完成推理',
  perfect: '完美主义者 - 获得3星评价',
  easyMaster: '简单大师 - 完成10个简单题目',
  mediumMaster: '普通大师 - 完成10个普通题目',
  hardMaster: '困难大师 - 完成10个困难题目'
}

// 游戏统计
var gameStats = {
  totalGames: 0,
  correctGuesses: 0,
  consecutiveCorrect: 0,
  fastCompletions: 0,
  easyCompleted: 0,
  mediumCompleted: 0,
  hardCompleted: 0,
  perfectRatings: 0
}

// 海龟汤题目数据
var soupData = [
  {
    title: '神秘的敲门声',
    story: '一个人住在山顶的小屋里，半夜听到敲门声，他打开门却没有人，过了一会儿又有敲门声，他打开门还是没有人，第二天早上发现山下有一具尸体。',
    answer: '小屋建在悬崖边，门是向外开的。当有人敲门时，他一开门就把敲门的人推下了悬崖，第二次敲门的是同一个人爬上来后，又被推下去，最终摔死了。',
    difficulty: 'easy'
  },
  {
    title: '红色连衣裙',
    story: '一个女孩在生日派对上收到了一条红色连衣裙，她很高兴地穿上了它，但是当她照镜子时，却尖叫着跑开了。',
    answer: '女孩是色盲，她一直以为自己穿的是绿色连衣裙，当她照镜子时，发现其实是红色的，这让她想起了童年的可怕经历。',
    difficulty: 'medium'
  },
  {
    title: '午夜电话',
    story: '一个人在午夜接到了一个电话，对方说"不要回头"，然后挂断了。他回头一看，什么都没有，但第二天早上发现自己的房子里多了一样东西。',
    answer: '打电话的是他的孪生兄弟，他们在玩一个恶作剧，兄弟藏在了他的房子里，所以他回头时没看到人，但兄弟确实在房子里。',
    difficulty: 'easy'
  },
  {
    title: '消失的钥匙',
    story: '一个人把钥匙放在桌子上，去了一趟厕所，回来后钥匙不见了，但房间里只有他一个人。',
    answer: '他是在船上，钥匙从桌子上掉下去了，所以房间里只有他一个人，但钥匙确实不见了。',
    difficulty: 'medium'
  },
  {
    title: '神秘的死亡',
    story: '一个人在沙漠中发现了一具尸体，尸体旁边有一个背包，但没有任何外伤。',
    answer: '这个人是从飞机上掉下来的，背包是降落伞，但降落伞没有打开。',
    difficulty: 'easy'
  },
  {
    title: '空房间',
    story: '一个人走进一个房间，看到里面有一个人坐在椅子上，他走过去拍了拍那个人的肩膀，那个人倒在了地上。',
    answer: '房间里的人已经死了，是被人摆成坐在椅子上的姿势。主角拍的是一具尸体。',
    difficulty: 'easy'
  },
  {
    title: '雨夜',
    story: '一个下雨的夜晚，一个人在街上走，他看到前面有一个人，就追了上去，但追到那个人时，发现那个人已经死了。',
    answer: '主角是在追自己的影子，因为下雨天路灯照在地上的影子看起来像人。当他追到"那个人"时，其实是追到了自己的影子位置，而那里确实有一具尸体，只是巧合。',
    difficulty: 'hard'
  },
  {
    title: '电梯',
    story: '一个人在电梯里，电梯停了，门开了，外面没有人，他按了关门键，但门关不上，他按了其他楼层，电梯也不动。',
    answer: '电梯坏了，停在两层楼之间。门开的时候对着的是墙，所以外面没有人。他按任何键都没用，因为电梯卡住了。',
    difficulty: 'medium'
  },
  {
    title: '镜子',
    story: '一个人照镜子，看到镜子里的人和自己不一样，他很害怕，跑出了房间。',
    answer: '他照的是哈哈镜，镜子里的人是扭曲的，但他当时没意识到，以为镜子里的人真的和自己不一样。',
    difficulty: 'easy'
  },
  {
    title: '火车',
    story: '一个人在火车上，他看到窗外有一个人在跟着火车跑，那个人跑得很快，但火车开得更快，那个人最终还是追上了火车。',
    answer: '那个人是在火车顶上跑，所以能追上火车。主角从窗户看到的是火车顶上的人。',
    difficulty: 'hard'
  },
  {
    title: '图书馆',
    story: '一个人在图书馆看书，他看到对面有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是书架上的镜子反射出来的自己。当他走过去时，角度变了，就看不到反射了。',
    difficulty: 'medium'
  },
  {
    title: '海边',
    story: '一个人在海边散步，他看到海里有一个人在向他招手，他走过去，那个人不见了。',
    answer: '他看到的是海市蜃楼，因为光线折射看起来像人在招手。当他走过去时，角度变了，就看不到海市蜃楼了。',
    difficulty: 'hard'
  },
  {
    title: '医院',
    story: '一个人在医院，他看到走廊尽头有一个人，他走过去，那个人不见了。',
    answer: '他看到的是自己的影子，因为走廊的灯光从后面照过来。当他走过去时，影子就消失了。',
    difficulty: 'easy'
  },
  {
    title: '电影院',
    story: '一个人在电影院看电影，他看到旁边有一个人在看他，他转头，那个人不见了。',
    answer: '他看到的是电影屏幕上的人，因为电影里的人在看他。当他转头时，就看不到电影屏幕了。',
    difficulty: 'easy'
  },
  {
    title: '餐厅',
    story: '一个人在餐厅吃饭，他看到对面有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是窗户里反射出来的自己。当他走过去时，角度变了，就看不到反射了。',
    difficulty: 'medium'
  },
  {
    title: '公园',
    story: '一个人在公园散步，他看到长椅上有一个人坐着，他走过去，那个人不见了。',
    answer: '长椅上的是一尊雕像，他误以为是真人。当他走过去时，发现是雕像。',
    difficulty: 'easy'
  },
  {
    title: '地铁站',
    story: '一个人在地铁站等车，他看到对面有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是广告牌上的人，因为广告牌上的人在看他。当他走过去时，就看不到广告牌了。',
    difficulty: 'easy'
  },
  {
    title: '商场',
    story: '一个人在商场购物，他看到电梯里有一个人，他走过去，电梯门关了。',
    answer: '电梯里的人是电梯里的镜子反射出来的自己。当他走过去时，电梯门关了，就看不到反射了。',
    difficulty: 'medium'
  },
  {
    title: '办公室',
    story: '一个人在办公室工作，他看到窗外有一个人在看他，他转头，那个人不见了。',
    answer: '他看到的是对面楼里的人，因为对面楼里的人在看他。当他转头时，就看不到对面楼了。',
    difficulty: 'easy'
  },
  {
    title: '酒店',
    story: '一个人在酒店住，他看到走廊有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是走廊里的镜子反射出来的自己。当他走过去时，角度变了，就看不到反射了。',
    difficulty: 'medium'
  },
  {
    title: '机场',
    story: '一个人在机场等飞机，他看到广播屏上有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是广播屏上的人，因为广播屏上的人在看他。当他走过去时，就看不到广播屏了。',
    difficulty: 'easy'
  },
  {
    title: '火车站',
    story: '一个人在火车站等车，他看到对面有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是对面站台的人，因为对面站台的人在看他。当他走过去时，就看不到对面站台了。',
    difficulty: 'easy'
  },
  {
    title: '公交车',
    story: '一个人在公交车上，他看到窗外有一个人在看他，他转头，那个人不见了。',
    answer: '他看到的是路边的人，因为路边的人在看他。当他转头时，公交车开走了，就看不到路边的人了。',
    difficulty: 'easy'
  },
  {
    title: '出租车',
    story: '一个人在出租车里，他看到后视镜有一个人在看他，他转头，那个人不见了。',
    answer: '他看到的是后视镜里反射出来的自己。当他转头时，就看不到后视镜了。',
    difficulty: 'easy'
  },
  {
    title: '餐厅2',
    story: '一个人在餐厅吃饭，他看到服务员在看他，他叫服务员，服务员不理他。',
    answer: '服务员是在看他后面的客人，不是看他。他误会了。',
    difficulty: 'easy'
  },
  {
    title: '咖啡店',
    story: '一个人在咖啡店喝咖啡，他看到窗外有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是窗户里反射出来的自己。当他走过去时，角度变了，就看不到反射了。',
    difficulty: 'medium'
  },
  {
    title: '书店',
    story: '一个人在书店看书，他看到对面有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是书架上的镜子反射出来的自己。当他走过去时，角度变了，就看不到反射了。',
    difficulty: 'medium'
  },
  {
    title: '健身房',
    story: '一个人在健身房锻炼，他看到镜子里有一个人在看他，他转头，那个人不见了。',
    answer: '他看到的是镜子里的自己，因为镜子在看他。当他转头时，就看不到镜子了。',
    difficulty: 'easy'
  },
  {
    title: '游泳池',
    story: '一个人在游泳池游泳，他看到水里有一个人在看他，他游过去，那个人不见了。',
    answer: '他看到的是水里的倒影，因为倒影在看他。当他游过去时，水波动了，就看不到倒影了。',
    difficulty: 'medium'
  },
  {
    title: '滑雪场',
    story: '一个人在滑雪场滑雪，他看到前面有一个人在滑，他追上去，那个人不见了。',
    answer: '他看到的是自己的影子，因为阳光照在雪地上。当他追上去时，角度变了，就看不到影子了。',
    difficulty: 'hard'
  },
  {
    title: '游乐园',
    story: '一个人在游乐园玩，他看到摩天轮上有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是摩天轮上的人，因为摩天轮上的人在看他。当他走过去时，摩天轮转了，那个人就不见了。',
    difficulty: 'medium'
  },
  {
    title: '动物园',
    story: '一个人在动物园看动物，他看到笼子里有一个人在看他，他走过去，那个人不见了。',
    answer: '他看到的是笼子里的镜子反射出来的自己。当他走过去时，角度变了，就看不到反射了。',
    difficulty: 'medium'
  }
]

// 初始化函数
function init() {
  try {
    console.log('初始化画布')
    // 创建画布
    canvas = wx.createCanvas()
    ctx = canvas.getContext('2d')
    
    // 设置画布尺寸
    var systemInfo = wx.getSystemInfoSync()
    canvas.width = systemInfo.windowWidth
    canvas.height = systemInfo.windowHeight
    
    console.log('画布尺寸: ' + canvas.width + 'x' + canvas.height)
    
    // 创建离屏Canvas用于缓存静态元素
    try {
      offscreenCanvas = wx.createOffscreenCanvas(canvas.width, canvas.height)
      offscreenCtx = offscreenCanvas.getContext('2d')
      console.log('离屏Canvas创建成功')
    } catch (e) {
      console.log('离屏Canvas创建失败，将使用主Canvas:', e)
    }
    
    // 初始化对象池
    initObjectPool()
    
    // 初始化音效系统
    initAudio()
    
    // 绑定触摸事件
    console.log('绑定触摸事件')
    wx.onTouchStart(function(e) {
      console.log('触摸事件触发，当前状态: ' + gameState)
      var touch = e.touches[0]
      lastTouchY = touch.clientY
      isScrolling = false
      handleTouch(e)
    })
    
    wx.onTouchMove(function(e) {
      var touch = e.touches[0]
      var deltaY = touch.clientY - lastTouchY
      
      // 检查是否在内容区域内
      var contentHeight = 200
      var contentStartY = (canvas.height - contentHeight) / 2
      var answerContentStartY = 70
      var answerContentHeight = canvas.height - 130
      var gameplayContentStartY = 250
      var gameplayContentHeight = 180
      
      if ((gameState === 'playing' && 
          touch.clientY > contentStartY && touch.clientY < contentStartY + contentHeight) ||
          (gameState === 'answer' && 
           touch.clientY > answerContentStartY && touch.clientY < answerContentStartY + answerContentHeight) ||
          (gameState === 'gameplay' && 
           touch.clientY > gameplayContentStartY && touch.clientY < gameplayContentStartY + gameplayContentHeight)) {
        isScrolling = true
        scrollOffset -= deltaY
        scrollOffset = Math.max(0, Math.min(scrollOffset, maxScrollOffset))
      }
      
      lastTouchY = touch.clientY
    })
    
    wx.onTouchEnd(function(e) {
      isScrolling = false
    })
    
    console.log('开始游戏循环')
    gameLoop()
    console.log('游戏初始化完成')
  } catch (error) {
    console.error('初始化错误:', error)
  }
}

// 初始化对象池
function initObjectPool() {
  console.log('初始化对象池')
  // 预创建一些气泡对象
  for (var i = 0; i < 20; i++) {
    objectPool.bubbles.push({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      text: '',
      color: '',
      active: false
    })
  }
  
  // 预创建一些粒子对象
  for (var i = 0; i < 50; i++) {
    objectPool.particles.push({
      x: 0,
      y: 0,
      size: 0,
      speedX: 0,
      speedY: 0,
      life: 0,
      active: false
    })
  }
  
  console.log('对象池初始化完成')
}

// 从对象池获取气泡
function getBubbleFromPool() {
  for (var i = 0; i < objectPool.bubbles.length; i++) {
    if (!objectPool.bubbles[i].active) {
      objectPool.bubbles[i].active = true
      return objectPool.bubbles[i]
    }
  }
  // 如果池中没有可用对象，创建新的
  var bubble = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    text: '',
    color: '',
    active: true
  }
  objectPool.bubbles.push(bubble)
  return bubble
}

// 释放气泡到对象池
function releaseBubble(bubble) {
  bubble.active = false
}

// 从对象池获取粒子
function getParticleFromPool() {
  for (var i = 0; i < objectPool.particles.length; i++) {
    if (!objectPool.particles[i].active) {
      objectPool.particles[i].active = true
      return objectPool.particles[i]
    }
  }
  // 如果池中没有可用对象，创建新的
  var particle = {
    x: 0,
    y: 0,
    size: 0,
    speedX: 0,
    speedY: 0,
    life: 0,
    active: true
  }
  objectPool.particles.push(particle)
  return particle
}

// 释放粒子到对象池
function releaseParticle(particle) {
  particle.active = false
}

// 限制消息数量，防止内存泄漏
function limitMessages() {
  if (messages.length > maxMessages) {
    messages = messages.slice(-maxMessages)
    console.log('消息数量已限制为:', messages.length)
  }
}

// 性能监控
function monitorPerformance() {
  var currentTime = Date.now()
  var deltaTime = currentTime - lastFrameTime
  
  if (deltaTime > 0) {
    fps = Math.round(1000 / deltaTime)
  }
  
  lastFrameTime = currentTime
  frameCount++
  
  // 每60帧输出一次性能信息
  if (frameCount % 60 === 0) {
    console.log('FPS:', fps, '消息数量:', messages.length, '对象池大小:', objectPool.bubbles.length + objectPool.particles.length)
    
    // 检查内存使用情况
    if (typeof performance !== 'undefined' && performance.memory) {
      console.log('内存使用:', Math.round(performance.memory.usedJSHeapSize / 1024 / 1024), 'MB')
    }
  }
}

// 清理未使用的对象
function cleanupObjects() {
  // 定期清理对象池
  if (frameCount % 300 === 0) {
    // 清理气泡池
    objectPool.bubbles = objectPool.bubbles.filter(function(bubble) {
      return bubble.active
    })
    
    // 清理粒子池
    objectPool.particles = objectPool.particles.filter(function(particle) {
      return particle.active
    })
    
    console.log('对象池清理完成')
  }
}

// 初始化音效系统
function initAudio() {
  console.log('初始化音效系统')
  try {
    // 预加载音效
    preloadSounds()
    
    // 初始化背景音乐
    initBackgroundMusic()
    
    console.log('音效系统初始化完成')
  } catch (e) {
    console.log('音效系统初始化失败:', e)
  }
}

// 预加载音效
function preloadSounds() {
  console.log('预加载音效')
  
  // 定义音效列表
  var soundList = [
    'click',
    'correct',
    'error',
    'win',
    'achievement'
  ]
  
  // 预加载每个音效
  for (var i = 0; i < soundList.length; i++) {
    var soundName = soundList[i]
    try {
      var audio = wx.createInnerAudioContext()
      audio.src = `sounds/${soundName}.mp3`
      audio.volume = audioManager.soundVolume
      audioManager.soundEffects[soundName] = audio
      console.log('预加载音效:', soundName)
      
      // 监听错误事件
      audio.onError(function(res) {
        console.log('音效加载失败:', res.errMsg)
      })
    } catch (e) {
      console.log('加载音效失败:', soundName, e)
    }
  }
}

// 初始化背景音乐
function initBackgroundMusic() {
  console.log('初始化背景音乐')
  try {
    var bgm = wx.createInnerAudioContext()
    bgm.src = 'sounds/bgm.mp3'
    bgm.volume = audioManager.musicVolume
    bgm.loop = true
    audioManager.backgroundMusic = bgm
    console.log('背景音乐初始化完成')
    
    // 监听错误事件
    bgm.onError(function(res) {
      console.log('背景音乐加载失败:', res.errMsg)
    })
  } catch (e) {
    console.log('加载背景音乐失败:', e)
  }
}

// 播放音效
function playSound(soundName) {
  if (!audioManager.isSoundEnabled) return
  
  var sound = audioManager.soundEffects[soundName]
  if (sound) {
    try {
      sound.stop()
      sound.play()
      console.log('播放音效:', soundName)
    } catch (e) {
      console.log('播放音效失败:', soundName, e)
    }
  } else {
    console.log('音效未加载:', soundName)
  }
}

// 播放背景音乐
function playBackgroundMusic() {
  if (!audioManager.isSoundEnabled || audioManager.isMusicPlaying) return
  
  if (audioManager.backgroundMusic) {
    try {
      audioManager.backgroundMusic.play()
      audioManager.isMusicPlaying = true
      console.log('播放背景音乐')
    } catch (e) {
      console.log('播放背景音乐失败:', e)
    }
  } else {
    console.log('背景音乐未加载')
  }
}

// 停止背景音乐
function stopBackgroundMusic() {
  if (audioManager.backgroundMusic) {
    try {
      audioManager.backgroundMusic.stop()
      audioManager.isMusicPlaying = false
      console.log('停止背景音乐')
    } catch (e) {
      console.log('停止背景音乐失败:', e)
    }
  }
}

// 切换音效开关
function toggleSound() {
  audioManager.isSoundEnabled = !audioManager.isSoundEnabled
  
  if (!audioManager.isSoundEnabled) {
    stopBackgroundMusic()
  } else {
    playBackgroundMusic()
  }
  
  console.log('音效开关:', audioManager.isSoundEnabled)
  return audioManager.isSoundEnabled
}

// 调整音量
function setVolume(type, value) {
  if (type === 'music') {
    audioManager.musicVolume = value
    if (audioManager.backgroundMusic) {
      audioManager.backgroundMusic.volume = value
    }
  } else if (type === 'sound') {
    audioManager.soundVolume = value
    for (var key in audioManager.soundEffects) {
      if (audioManager.soundEffects[key]) {
        audioManager.soundEffects[key].volume = value
      }
    }
  }
  console.log('设置音量:', type, value)
}

// 触摸事件处理
function handleTouch(e) {
  var touch = e.touches[0]
  var x = touch.clientX
  var y = touch.clientY
  
  console.log('触摸位置: ' + x + ', ' + y)
  
  switch (gameState) {
    case 'menu':
      handleMenuTouch(x, y)
      break
    case 'modeSelect':
      handleModeSelectTouch(x, y)
      break
    case 'playing':
      handlePlayingTouch(x, y)
      break
    case 'answer':
      handleAnswerTouch(x, y)
      break
    case 'friends':
      handleFriendsTouch(x, y)
      break
    case 'room':
      handleRoomTouch(x, y)
      break
    case 'selectSoup':
      handleSelectSoupTouch(x, y)
      break
    case 'gameplay':
      handleGameplayTouch(x, y)
      break
    case 'achievements':
      handleAchievementsTouch(x, y)
      break
  }
}

// 处理菜单触摸
function handleMenuTouch(x, y) {
  // 开始游戏按钮
  if (x > canvas.width/2 - 120 && x < canvas.width/2 + 120 && 
      y > canvas.height/2 - 10 && y < canvas.height/2 + 40) {
    playSound('click')
    gameState = 'modeSelect'
    console.log('进入模式选择')
  }
  
  // 好友按钮
  if (x > canvas.width/2 - 120 && x < canvas.width/2 + 120 && 
      y > canvas.height/2 + 60 && y < canvas.height/2 + 100) {
    playSound('click')
    gameState = 'friends'
    console.log('进入好友界面')
  }
  
  // 成就按钮
  if (x > canvas.width/2 - 120 && x < canvas.width/2 + 120 && 
      y > canvas.height/2 + 120 && y < canvas.height/2 + 160) {
    playSound('click')
    gameState = 'achievements'
    console.log('进入成就界面')
  }
}

// 处理模式选择触摸
function handleModeSelectTouch(x, y) {
  // 简单模式
  if (x > canvas.width/2 - 120 && x < canvas.width/2 - 50 && 
      y > canvas.height/2 - 60 && y < canvas.height/2 - 20) {
    playSound('click')
    currentDifficulty = 'easy'
    console.log('选择简单模式')
  }
  
  // 普通模式
  if (x > canvas.width/2 - 25 && x < canvas.width/2 + 45 && 
      y > canvas.height/2 - 60 && y < canvas.height/2 - 20) {
    playSound('click')
    currentDifficulty = 'medium'
    console.log('选择普通模式')
  }
  
  // 困难模式
  if (x > canvas.width/2 + 70 && x < canvas.width/2 + 140 && 
      y > canvas.height/2 - 60 && y < canvas.height/2 - 20) {
    playSound('click')
    currentDifficulty = 'hard'
    console.log('选择困难模式')
  }
  
  // 单人模式
  if (x > canvas.width/2 - 120 && x < canvas.width/2 + 120 && 
      y > canvas.height/2 + 20 && y < canvas.height/2 + 65) {
    playSound('click')
    startSinglePlayer()
  }
  
  // 多人模式
  if (x > canvas.width/2 - 120 && x < canvas.width/2 + 120 && 
      y > canvas.height/2 + 80 && y < canvas.height/2 + 125) {
    playSound('click')
    startMultiPlayer()
  }
  
  // 返回按钮
  if (x > 50 && x < 150 && y > 50 && y < 85) {
    playSound('click')
    gameState = 'menu'
    console.log('返回菜单')
  }
}

// 处理游戏中触摸
function handlePlayingTouch(x, y) {
  // 检查是否在内容区域内（支持滚动）
  var contentHeight = 250
  var contentStartY = (canvas.height - contentHeight) / 2
  
  if (y > contentStartY && y < contentStartY + contentHeight) {
    // 在内容区域内，不处理按钮点击
    return
  }
  
  // 输入框点击
  var inputY = canvas.height - 160
  if (x > canvas.width/2 - 125 && x < canvas.width/2 + 125 && 
      y > inputY && y < inputY + 40) {
    isInputFocused = true
    console.log('输入框聚焦 - 打开键盘输入')
    
    // 使用键盘输入
    try {
      wx.showKeyboard({
        defaultText: inputQuestion,
        maxLength: 50,
        confirmType: 'done',
        success: function(res) {
          console.log('键盘显示成功')
        },
        fail: function(res) {
          console.log('键盘显示失败:', res)
        }
      })
      
      // 监听键盘输入
      wx.onKeyboardInput(function(res) {
        inputQuestion = res.value
        console.log('键盘输入:', inputQuestion)
      })
      
      // 监听键盘确认
      wx.onKeyboardConfirm(function(res) {
        var question = res.value
        if (question && question.trim()) {
          messages.push('喝汤人: ' + question)
          var answer = getCorrectAnswer(question, currentSoup)
          messages.push('系统: ' + answer)
          console.log('提出问题:', question)
          console.log('系统回答:', answer)
          inputQuestion = ''
          wx.hideKeyboard()
          
          // 播放音效
          playSound('click')
        }
      })
      
      // 监听键盘关闭
      wx.onKeyboardComplete(function(res) {
        isInputFocused = false
        console.log('键盘关闭')
      })
      
    } catch (e) {
      console.log('键盘输入失败:', e)
      // 尝试使用输入框组件
      tryCreateInput(inputY)
    }
  }
  
  // 发送问题按钮
  if (x > canvas.width/2 - 100 && x < canvas.width/2 + 100 && 
      y > canvas.height - 60 && y < canvas.height - 20) {
    if (inputQuestion && inputQuestion.trim()) {
      messages.push('喝汤人: ' + inputQuestion)
      
      // 根据问题和故事内容给出正确回答
      var answer = getCorrectAnswer(inputQuestion, currentSoup)
      messages.push('系统: ' + answer)
      console.log('提出问题:', inputQuestion)
      console.log('系统回答:', answer)
      
      // 清空输入
      inputQuestion = ''
      isInputFocused = false
      wx.hideKeyboard()
      
      // 播放音效
      playSound('click')
    } else {
      console.log('请输入问题')
      // 提示用户输入
      wx.showToast({
        title: '请输入问题',
        icon: 'none'
      })
    }
  }
  
  // 查看答案按钮
  if (x > canvas.width/2 + 20 && x < canvas.width/2 + 120 && 
      y > canvas.height - 60 && y < canvas.height - 20) {
    scrollOffset = 0
    gameState = 'answer'
    console.log('显示答案')
    
    // 播放音效
    playSound('click')
  }
}

// 处理答案界面触摸
function handleAnswerTouch(x, y) {
  // 检查是否在内容区域内（支持滚动）
  var contentStartY = 70
  var contentHeight = canvas.height - 130
  
  if (y > contentStartY && y < contentStartY + contentHeight) {
    // 在内容区域内，不处理按钮点击
    return
  }
  
  // 返回菜单按钮
  if (x > canvas.width/2 - 80 && x < canvas.width/2 + 80 && 
      y > canvas.height - 40 && y < canvas.height - 4) {
    scrollOffset = 0
    backToMenu()
  }
}

// 处理好友界面触摸
function handleFriendsTouch(x, y) {
  // 返回按钮
  if (x > 50 && x < 150 && y > 50 && y < 80) {
    gameState = 'menu'
    console.log('返回菜单')
  }
}

// 处理房间触摸
function handleRoomTouch(x, y) {
  // 返回按钮
  if (x > 50 && x < 150 && y > 50 && y < 80) {
    backToMenu()
    return
  }
  
  // 邀请好友按钮
  if (x > canvas.width/2 - 100 && x < canvas.width/2 + 100 && 
      y > canvas.height - 150 && y < canvas.height - 110) {
    console.log('邀请好友')
    // 模拟邀请好友
    joinRoom()
    return
  }
  
  // 开始游戏按钮
  var canStart = (currentMode === 'dual' && roomPlayers.length >= 2) || 
                 (currentMode === 'multi' && roomPlayers.length >= 5)
  
  if (canStart && x > canvas.width/2 - 100 && x < canvas.width/2 + 100 && 
      y > canvas.height - 80 && y < canvas.height - 40) {
    startRoomGame()
    return
  }
}

// 开始房间游戏
function startRoomGame() {
  console.log('开始房间游戏')
  // 选择煲汤人和喝汤人
  煲汤人 = roomPlayers[0] // 房主作为煲汤人
  喝汤人 = roomPlayers.slice(1) // 其他4位玩家作为喝汤人
  
  gameState = 'selectSoup'
  gamePhase = 'selecting'
  console.log('煲汤人:', 煲汤人)
  console.log('喝汤人:', 喝汤人)
  console.log('游戏配置: 1人煲汤，4人喝汤')
}

// 开始单人模式
function startSinglePlayer() {
  console.log('开始单人模式')
  currentMode = 'single'
  players = ['玩家']
  playBackgroundMusic()
  startGame()
}

// 开始多人模式
function startMultiPlayer() {
  console.log('开始多人模式')
  currentMode = 'multi'
  startAutoMatch()
}

// 开始自动匹配
function startAutoMatch() {
  console.log('开始自动匹配')
  roomId = 'Room_' + Date.now()
  roomPlayers = []
  
  // 添加当前玩家
  var currentPlayer = '玩家1'
  roomPlayers.push(currentPlayer)
  
  gameState = 'matching'
  console.log('开始匹配，当前玩家:', currentPlayer)
  
  // 模拟匹配过程
  simulateMatching()
}

// 模拟自动匹配过程
function simulateMatching() {
  console.log('模拟匹配中... 当前玩家数:', roomPlayers.length)
  
  // 如果已经有5人，开始游戏
  if (roomPlayers.length >= 5) {
    console.log('匹配完成，开始游戏')
    gameState = 'room'
    return
  }
  
  // 模拟匹配间隔
  setTimeout(function() {
    // 随机匹配一个玩家
    var newPlayer = '玩家' + (roomPlayers.length + 1)
    roomPlayers.push(newPlayer)
    console.log('匹配到新玩家:', newPlayer)
    console.log('当前玩家数:', roomPlayers.length)
    
    // 继续匹配
    simulateMatching()
  }, 1000) // 每1秒匹配一个玩家
}

// 绘制匹配中状态
function drawMatching() {
  // 标题
  ctx.font = '32px "华文琥珀", "FZKATONG", Arial'
  ctx.fillStyle = 'white'
  ctx.textAlign = 'center'
  ctx.fillText('自动匹配中', canvas.width/2, canvas.height/2 - 100)
  
  // 匹配进度
  var progress = roomPlayers.length / 5
  var progressWidth = canvas.width - 100
  var progressHeight = 20
  
  // 进度条背景
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(50, canvas.height/2 - 30, progressWidth, progressHeight)
  
  // 进度条填充
  ctx.fillStyle = 'rgba(78, 205, 196, 0.8)'
  ctx.fillRect(50, canvas.height/2 - 30, progressWidth * progress, progressHeight)
  
  // 进度文字
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillStyle = 'white'
  ctx.fillText('匹配进度: ' + roomPlayers.length + '/5', canvas.width/2, canvas.height/2 + 10)
  
  // 匹配中的玩家
  ctx.font = '14px Arial'
  ctx.fillText('当前玩家:', canvas.width/2, canvas.height/2 + 50)
  
  for (var i = 0; i < roomPlayers.length; i++) {
    ctx.fillText(roomPlayers[i], canvas.width/2, canvas.height/2 + 75 + i * 20)
  }
  
  // 提示信息
  ctx.font = '12px Arial'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.fillText('系统正在为您匹配其他玩家...', canvas.width/2, canvas.height/2 + 150)
  ctx.fillText('参考王者荣耀匹配机制，需要5人才能开始游戏', canvas.width/2, canvas.height/2 + 170)
  ctx.fillText('1人将成为煲汤人，4人将成为喝汤人', canvas.width/2, canvas.height/2 + 190)
}

// 创建房间
function createRoom() {
  console.log('创建房间')
  roomId = 'Room_' + Date.now()
  roomPlayers = []
  
  // 添加当前玩家
  var currentPlayer = '房主'
  roomPlayers.push(currentPlayer)
  
  gameState = 'room'
  console.log('房间创建成功，ID:', roomId)
  console.log('当前玩家:', roomPlayers)
}

// 加入房间（模拟）
function joinRoom() {
  console.log('加入房间')
  if (roomPlayers.length < 4) {
    roomPlayers.push('玩家' + (roomPlayers.length + 1))
  }
  console.log('房间玩家:', roomPlayers)
}

// 开始游戏
function startGame() {
  console.log('开始新游戏')
  // 根据难度筛选题目
  var filteredSoups = soupData.filter(function(soup) {
    return soup.difficulty === currentDifficulty
  })
  
  // 如果没有符合难度的题目，使用所有题目
  if (filteredSoups.length === 0) {
    filteredSoups = soupData
  }
  
  // 随机选择一个海龟汤题目
  var randomIndex = Math.floor(Math.random() * filteredSoups.length)
  currentSoup = filteredSoups[randomIndex]
  guesses = []
  messages = []
  gameState = 'playing'
  console.log('选择难度: ' + currentDifficulty)
  console.log('选择题目: ' + currentSoup.title)
  console.log('游戏模式: ' + currentMode)
  console.log('玩家: ' + players.join(', '))
}

// 返回菜单
function backToMenu() {
  console.log('返回菜单')
  currentSoup = null
  currentMode = null
  players = []
  guesses = []
  messages = []
  roomId = null
  roomPlayers = []
 煲汤人 = null
 喝汤人 = []
  currentQuestion = ''
  gamePhase = 'waiting'
  gameState = 'menu'
}

// 检查成就
function checkAchievements() {
  var newAchievements = []
  
  // 检查第一个游戏
  if (!achievements.firstGame && gameStats.totalGames >= 1) {
    achievements.firstGame = true
    newAchievements.push('firstGame')
  }
  
  // 检查推理大师
  if (!achievements.推理大师 && gameStats.consecutiveCorrect >= 10) {
    achievements.推理大师 = true
    newAchievements.push('推理大师')
  }
  
  // 检查速度之星
  if (!achievements.speedStar && gameStats.fastCompletions >= 1) {
    achievements.speedStar = true
    newAchievements.push('speedStar')
  }
  
  // 检查完美主义者
  if (!achievements.perfect && gameStats.perfectRatings >= 1) {
    achievements.perfect = true
    newAchievements.push('perfect')
  }
  
  // 检查简单大师
  if (!achievements.easyMaster && gameStats.easyCompleted >= 10) {
    achievements.easyMaster = true
    newAchievements.push('easyMaster')
  }
  
  // 检查普通大师
  if (!achievements.mediumMaster && gameStats.mediumCompleted >= 10) {
    achievements.mediumMaster = true
    newAchievements.push('mediumMaster')
  }
  
  // 检查困难大师
  if (!achievements.hardMaster && gameStats.hardCompleted >= 10) {
    achievements.hardMaster = true
    newAchievements.push('hardMaster')
  }
  
  // 显示新成就
  if (newAchievements.length > 0) {
    showAchievementNotification(newAchievements)
  }
}

// 显示成就通知
function showAchievementNotification(newAchievements) {
  console.log('获得新成就:', newAchievements)
  
  // 显示成就通知
  wx.showToast({
    title: '获得新成就！',
    icon: 'success',
    duration: 2000
  })
  
  // 可以添加更复杂的成就显示效果
  newAchievements.forEach(function(achievementId) {
    console.log('成就解锁:', achievementDescriptions[achievementId])
  })
}

// 更新游戏统计
function updateGameStats(isCorrect, completionTime, rating) {
  gameStats.totalGames++
  
  if (isCorrect) {
    gameStats.correctGuesses++
    gameStats.consecutiveCorrect++
  } else {
    gameStats.consecutiveCorrect = 0
  }
  
  if (completionTime <= 300) { // 5分钟 = 300秒
    gameStats.fastCompletions++
  }
  
  if (rating === 3) {
    gameStats.perfectRatings++
  }
  
  // 根据难度更新统计
  if (currentDifficulty === 'easy') {
    gameStats.easyCompleted++
  } else if (currentDifficulty === 'medium') {
    gameStats.mediumCompleted++
  } else if (currentDifficulty === 'hard') {
    gameStats.hardCompleted++
  }
  
  // 增加经验值
  var expGain = calculateExpGain(isCorrect, completionTime, rating)
  playerExp += expGain
  
  // 检查是否升级
  while (playerExp >= expToNextLevel) {
    playerExp -= expToNextLevel
    playerLevel++
    expToNextLevel = Math.floor(expToNextLevel * 1.5)
    showLevelUpNotification()
  }
  
  // 检查成就
  checkAchievements()
}

// 计算经验值获得
function calculateExpGain(isCorrect, completionTime, rating) {
  var baseExp = 10
  
  if (isCorrect) {
    baseExp += 20
  }
  
  if (completionTime <= 300) {
    baseExp += 15
  }
  
  if (rating === 3) {
    baseExp += 10
  }
  
  // 难度加成
  if (currentDifficulty === 'easy') {
    baseExp *= 1.0
  } else if (currentDifficulty === 'medium') {
    baseExp *= 1.5
  } else if (currentDifficulty === 'hard') {
    baseExp *= 2.0
  }
  
  return Math.floor(baseExp)
}

// 显示升级通知
function showLevelUpNotification() {
  console.log('升级！当前等级:', playerLevel)
  wx.showToast({
    title: '升级！等级 ' + playerLevel,
    icon: 'success',
    duration: 2000
  })
}

// 处理题目选择触摸
function handleSelectSoupTouch(x, y) {
  // 返回按钮
  if (x > 50 && x < 150 && y > 50 && y < 80) {
    gameState = 'room'
    return
  }
  
  // 选择题目
  var startY = 120
  var lineHeight = 80
  
  for (var i = 0; i < soupData.length; i++) {
    var y1 = startY + i * lineHeight
    var y2 = y1 + 60
    
    if (x > 50 && x < canvas.width - 50 && y > y1 && y < y2) {
      currentSoup = soupData[i]
      gameState = 'gameplay'
      gamePhase = 'playing'
      console.log('选择题目:', currentSoup.title)
      return
    }
  }
}

// 处理游戏玩法触摸
function handleGameplayTouch(x, y) {
  // 返回按钮
  if (x > 50 && x < 150 && y > 60 && y < 90) {
    gameState = 'room'
    return
  }
  
  // 检查是否在内容区域内（支持滚动）
  var contentStartY = 250
  var contentHeight = 180
  
  if (y > contentStartY && y < contentStartY + contentHeight) {
    // 在内容区域内，不处理按钮点击
    return
  }
  
  // 煲汤人操作区
  if (gamePhase === 'playing' &&煲汤人 === roomPlayers[0]) {
    // 是按钮
    if (x > canvas.width/2 - 120 && x < canvas.width/2 - 20 && 
        y > canvas.height - 120 && y < canvas.height - 80) {
      messages.push('煲汤人: 是')
      return
    }
    
    // 不是按钮
    if (x > canvas.width/2 - 20 && x < canvas.width/2 + 80 && 
        y > canvas.height - 120 && y < canvas.height - 80) {
      messages.push('煲汤人: 不是')
      return
    }
    
    // 无关按钮
    if (x > canvas.width/2 + 80 && x < canvas.width/2 + 180 && 
        y > canvas.height - 120 && y < canvas.height - 80) {
      messages.push('煲汤人: 无关')
      return
    }
  }
  
  // 喝汤人操作区
  if (gamePhase === 'playing' &&喝汤人.includes(roomPlayers[0])) {
    // 输入框点击
    var inputY = canvas.height - 180
    if (x > canvas.width/2 - 120 && x < canvas.width/2 + 120 && 
        y > inputY && y < inputY + 30) {
      isInputFocused = true
      console.log('输入框聚焦 - 打开键盘输入')
      
      // 使用键盘输入
      try {
        wx.showKeyboard({
          defaultText: inputQuestion,
          maxLength: 50,
          confirmType: 'done',
          success: function(res) {
            console.log('键盘显示成功')
          }
        })
        
        wx.onKeyboardInput(function(res) {
          inputQuestion = res.value
          console.log('键盘输入:', inputQuestion)
        })
        
        wx.onKeyboardConfirm(function(res) {
          var question = res.value
          if (question && question.trim()) {
            currentQuestion = question
            messages.push('喝汤人: ' + currentQuestion)
            console.log('提出问题:', currentQuestion)
            inputQuestion = ''
            wx.hideKeyboard()
          }
        })
        
      } catch (e) {
        console.log('键盘输入失败:', e)
        tryCreateInput(inputY)
      }
      return
    }
    
    // 发送问题按钮
    if (x > canvas.width/2 - 100 && x < canvas.width/2 + 100 && 
        y > canvas.height - 130 && y < canvas.height - 90) {
      if (inputQuestion && inputQuestion.trim()) {
        currentQuestion = inputQuestion
        messages.push('喝汤人: ' + currentQuestion)
        console.log('提出问题:', currentQuestion)
        
        // 清空输入框
        inputQuestion = ''
        isInputFocused = false
        wx.hideKeyboard()
      } else {
        wx.showToast({
          title: '请输入问题',
          icon: 'none'
        })
      }
      return
    }
  }
}

// 游戏循环
function gameLoop() {
  try {
    // 性能监控
    monitorPerformance()
    
    // 清理未使用的对象
    cleanupObjects()
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // 绘制神秘海龟汤主题渐变背景
    var gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, '#1a1a2e')
    gradient.addColorStop(0.5, '#16213e')
    gradient.addColorStop(1, '#0f3460')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // 添加微妙的图案效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)'
    for (var i = 0; i < 50; i++) {
      var x = Math.random() * canvas.width
      var y = Math.random() * canvas.height
      var size = Math.random() * 5 + 1
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fill()
    }
    
    // 绘制海龟汤主题装饰元素
    ctx.fillStyle = 'rgba(100, 149, 237, 0.1)'
    ctx.font = '200px "华文琥珀", "FZKATONG", Arial'
    ctx.textAlign = 'center'
    ctx.fillText('🐢', canvas.width/2, canvas.height/2 + 50)
    ctx.textAlign = 'center'
    
    // 绘制内容
    ctx.fillStyle = 'white'
    ctx.textAlign = 'center'
    
    switch (gameState) {
      case 'menu':
        drawMenu()
        break
      case 'modeSelect':
        drawModeSelect()
        break
      case 'matching':
        drawMatching()
        break
      case 'playing':
        drawPlaying()
        break
      case 'answer':
        drawAnswer()
        break
      case 'friends':
        drawFriends()
        break
      case 'room':
        drawRoom()
        break
      case 'selectSoup':
        drawSelectSoup()
        break
      case 'gameplay':
        drawGameplay()
        break
      case 'achievements':
        drawAchievements()
        break
    }
    
    // 限制消息数量
    limitMessages()
    
    // 下一帧
    requestAnimationFrame(gameLoop)
  } catch (error) {
    console.error('游戏循环错误:', error)
  }
}

// 绘制菜单
function drawMenu() {
  // 标题 - 精美的渐变文字
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 150, 0, canvas.width/2 + 150, 0)
  titleGradient.addColorStop(0, '#ff6b6b')
  titleGradient.addColorStop(0.5, '#4ecdc4')
  titleGradient.addColorStop(1, '#45b7d1')
  ctx.fillStyle = titleGradient
  ctx.font = '42px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillText('海龟汤推理游戏', canvas.width/2, canvas.height/2 - 120)
  ctx.shadowColor = 'transparent'
  
  // 副标题
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('神秘推理 • 烧脑挑战', canvas.width/2, canvas.height/2 - 80)
  
  // 玩家信息显示
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('等级: ' + playerLevel + '  |  经验: ' + playerExp + '/' + expToNextLevel, canvas.width/2, canvas.height/2 - 50)
  
  // 开始游戏按钮 - 精美按钮
  drawButton(canvas.width/2 - 120, canvas.height/2 - 10, 240, 50, '#ff6b6b', '#ffffff', '开始游戏')
  
  // 好友按钮
  drawButton(canvas.width/2 - 120, canvas.height/2 + 60, 240, 40, '#4ecdc4', '#ffffff', '好友系统')
  
  // 成就按钮
  drawButton(canvas.width/2 - 120, canvas.height/2 + 120, 240, 40, '#FFC107', '#ffffff', '成就系统')
  
  // 说明文字
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('海龟汤是一种情境推理游戏', canvas.width/2, canvas.height/2 + 190)
  ctx.fillText('通过提问来推理出完整的故事', canvas.width/2, canvas.height/2 + 215)
  
  // 装饰元素
  drawDecorativeElements()
}

// 绘制精美按钮
function drawButton(x, y, width, height, bgColor, textColor, text) {
  // 按钮背景 - 使用标准Canvas路径绘制圆角矩形
  ctx.fillStyle = bgColor
  ctx.beginPath()
  var radius = 10
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.fill()
  
  // 按钮阴影
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.fillRect(x, y + height - 3, width, 3)
  
  // 按钮文字
  ctx.fillStyle = textColor
  ctx.font = '18px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + width/2, y + height/2)
}

// 绘制装饰元素
function drawDecorativeElements() {
  // 装饰线条
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.lineWidth = 1
  
  // 水平线条
  for (var i = 0; i < 5; i++) {
    var y = 50 + i * 100
    ctx.beginPath()
    ctx.moveTo(50, y)
    ctx.lineTo(canvas.width - 50, y)
    ctx.stroke()
  }
  
  // 垂直线条
  for (var i = 0; i < 3; i++) {
    var x = 50 + i * 200
    ctx.beginPath()
    ctx.moveTo(x, 50)
    ctx.lineTo(x, canvas.height - 50)
    ctx.stroke()
  }
  
  // 装饰圆点
  ctx.fillStyle = 'rgba(100, 149, 237, 0.3)'
  for (var i = 0; i < 20; i++) {
    var x = Math.random() * canvas.width
    var y = Math.random() * canvas.height
    var size = Math.random() * 3 + 1
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }
}

// 绘制模式选择
function drawModeSelect() {
  // 标题
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 100, 0, canvas.width/2 + 100, 0)
  titleGradient.addColorStop(0, '#4ecdc4')
  titleGradient.addColorStop(1, '#45b7d1')
  ctx.fillStyle = titleGradient
  ctx.font = '32px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillText('选择游戏模式', canvas.width/2, canvas.height/2 - 130)
  ctx.shadowColor = 'transparent'
  
  // 难度选择
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.font = '18px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('选择难度', canvas.width/2, canvas.height/2 - 90)
  
  // 简单模式
  var easyColor = currentDifficulty === 'easy' ? '#4CAF50' : 'rgba(255, 255, 255, 0.3)'
  drawButton(canvas.width/2 - 120, canvas.height/2 - 60, 70, 40, easyColor, '#ffffff', '简单')
  
  // 普通模式
  var mediumColor = currentDifficulty === 'medium' ? '#FFC107' : 'rgba(255, 255, 255, 0.3)'
  drawButton(canvas.width/2 - 25, canvas.height/2 - 60, 70, 40, mediumColor, '#ffffff', '普通')
  
  // 困难模式
  var hardColor = currentDifficulty === 'hard' ? '#F44336' : 'rgba(255, 255, 255, 0.3)'
  drawButton(canvas.width/2 + 70, canvas.height/2 - 60, 70, 40, hardColor, '#ffffff', '困难')
  
  // 玩家信息显示
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('等级: ' + playerLevel + '  |  经验: ' + playerExp + '/' + expToNextLevel, canvas.width/2, canvas.height/2 - 10)
  
  // 单人模式
  drawButton(canvas.width/2 - 120, canvas.height/2 + 20, 240, 45, '#ff6b6b', '#ffffff', '单人模式')
  
  // 多人模式
  drawButton(canvas.width/2 - 120, canvas.height/2 + 80, 240, 45, '#4ecdc4', '#ffffff', '多人模式')
  
  // 返回按钮
  drawButton(50, 50, 100, 35, 'rgba(255, 255, 255, 0.2)', '#ffffff', '返回')
  
  // 装饰元素
  drawDecorativeElements()
}

// 绘制游戏进行中
function drawPlaying() {
  if (!currentSoup) return
  
  // 顶部信息区域
  var headerGradient = ctx.createLinearGradient(0, 0, canvas.width, 0)
  headerGradient.addColorStop(0, 'rgba(255, 107, 107, 0.1)')
  headerGradient.addColorStop(1, 'rgba(69, 183, 209, 0.1)')
  ctx.fillStyle = headerGradient
  ctx.fillRect(0, 0, canvas.width, 100)
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.fillText(currentMode === 'single' ? '单人模式' : 
               currentMode === 'dual' ? '双人模式' : '多人模式', 
               canvas.width/2, 60)
  
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.fillText('玩家: ' + players.join(', '), canvas.width/2, 85)
  
  // 题目
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 150, 0, canvas.width/2 + 150, 0)
  titleGradient.addColorStop(0, '#ff6b6b')
  titleGradient.addColorStop(1, '#45b7d1')
  ctx.fillStyle = titleGradient
  ctx.font = '20px "华文琥珀", "FZKATONG", Arial'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 5
  ctx.fillText('题目: ' + currentSoup.title, canvas.width/2, 120)
  ctx.shadowColor = 'transparent'
  
  // 计算内容区域（设置到中央）
  var contentHeight = 250 // 增加内容区域高度
  var contentStartY = 140
  var lineHeight = 22
  
  // 故事内容（优化显示位置）
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  var storyLines = wrapTextChinese(currentSoup.story, canvas.width - 80, 14)
  
  // 计算最大滚动偏移
  var totalContentHeight = storyLines.length * lineHeight
  maxScrollOffset = Math.max(0, totalContentHeight - contentHeight + 40) // 增加滚动空间
  
  // 限制滚动偏移
  scrollOffset = Math.min(scrollOffset, maxScrollOffset)
  
  // 绘制故事内容区域 - 精美边框
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.beginPath()
  var radius = 10
  ctx.moveTo(40 + radius, contentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, contentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY, canvas.width - 40, contentStartY + radius)
  ctx.lineTo(canvas.width - 40, contentStartY + contentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY + contentHeight, canvas.width - 40 - radius, contentStartY + contentHeight)
  ctx.lineTo(40 + radius, contentStartY + contentHeight)
  ctx.quadraticCurveTo(40, contentStartY + contentHeight, 40, contentStartY + contentHeight - radius)
  ctx.lineTo(40, contentStartY + radius)
  ctx.quadraticCurveTo(40, contentStartY, 40 + radius, contentStartY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(40 + radius, contentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, contentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY, canvas.width - 40, contentStartY + radius)
  ctx.lineTo(canvas.width - 40, contentStartY + contentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY + contentHeight, canvas.width - 40 - radius, contentStartY + contentHeight)
  ctx.lineTo(40 + radius, contentStartY + contentHeight)
  ctx.quadraticCurveTo(40, contentStartY + contentHeight, 40, contentStartY + contentHeight - radius)
  ctx.lineTo(40, contentStartY + radius)
  ctx.quadraticCurveTo(40, contentStartY, 40 + radius, contentStartY)
  ctx.stroke()
  
  // 绘制故事内容（支持滚动）
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(40 + radius, contentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, contentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY, canvas.width - 40, contentStartY + radius)
  ctx.lineTo(canvas.width - 40, contentStartY + contentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY + contentHeight, canvas.width - 40 - radius, contentStartY + contentHeight)
  ctx.lineTo(40 + radius, contentStartY + contentHeight)
  ctx.quadraticCurveTo(40, contentStartY + contentHeight, 40, contentStartY + contentHeight - radius)
  ctx.lineTo(40, contentStartY + radius)
  ctx.quadraticCurveTo(40, contentStartY, 40 + radius, contentStartY)
  ctx.clip()
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  storyLines.forEach(function(line, index) {
    var y = contentStartY + 25 + index * lineHeight - scrollOffset // 增加顶部边距
    if (y > contentStartY - lineHeight && y < contentStartY + contentHeight) {
      ctx.fillText(line, canvas.width/2, y)
    }
  })
  ctx.restore()
  
  // 绘制滚动指示器
  if (maxScrollOffset > 0) {
    var indicatorWidth = 4
    var indicatorHeight = (contentHeight / (contentHeight + maxScrollOffset)) * contentHeight
    var indicatorX = canvas.width - 30
    var indicatorY = contentStartY + (scrollOffset / maxScrollOffset) * (contentHeight - indicatorHeight)
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.fillRect(indicatorX, indicatorY, indicatorWidth, indicatorHeight)
    ctx.fillStyle = 'white'
  }
  
  // 消息区域
  var messageStartY = contentStartY + contentHeight + 30
  var messageGradient = ctx.createLinearGradient(0, messageStartY, 0, messageStartY + 30)
  messageGradient.addColorStop(0, 'rgba(255, 107, 107, 0.1)')
  messageGradient.addColorStop(1, 'rgba(78, 205, 196, 0.1)')
  ctx.fillStyle = messageGradient
  ctx.beginPath()
  var headerRadius = 15
  ctx.moveTo(40 + headerRadius, messageStartY)
  ctx.lineTo((canvas.width - 80) - headerRadius + 40, messageStartY)
  ctx.quadraticCurveTo(canvas.width - 40, messageStartY, canvas.width - 40, messageStartY + headerRadius)
  ctx.lineTo(canvas.width - 40, messageStartY + 30 - headerRadius)
  ctx.quadraticCurveTo(canvas.width - 40, messageStartY + 30, canvas.width - 40 - headerRadius, messageStartY + 30)
  ctx.lineTo(40 + headerRadius, messageStartY + 30)
  ctx.quadraticCurveTo(40, messageStartY + 30, 40, messageStartY + 30 - headerRadius)
  ctx.lineTo(40, messageStartY + headerRadius)
  ctx.quadraticCurveTo(40, messageStartY, 40 + headerRadius, messageStartY)
  ctx.fill()
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 3
  ctx.fillText('游戏对话', canvas.width/2, messageStartY + 20)
  ctx.shadowColor = 'transparent'
  
  // 消息内容区域
  var messageContentStartY = messageStartY + 40
  var messageContentHeight = 120
  
  // 绘制消息背景
  var messageBgGradient = ctx.createLinearGradient(0, messageContentStartY, 0, messageContentStartY + messageContentHeight)
  messageBgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)')
  messageBgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.02)')
  ctx.fillStyle = messageBgGradient
  ctx.beginPath()
  var contentRadius = 12
  ctx.moveTo(40 + contentRadius, messageContentStartY)
  ctx.lineTo((canvas.width - 80) - contentRadius + 40, messageContentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY, canvas.width - 40, messageContentStartY + contentRadius)
  ctx.lineTo(canvas.width - 40, messageContentStartY + messageContentHeight - contentRadius)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY + messageContentHeight, canvas.width - 40 - contentRadius, messageContentStartY + messageContentHeight)
  ctx.lineTo(40 + contentRadius, messageContentStartY + messageContentHeight)
  ctx.quadraticCurveTo(40, messageContentStartY + messageContentHeight, 40, messageContentStartY + messageContentHeight - contentRadius)
  ctx.lineTo(40, messageContentStartY + contentRadius)
  ctx.quadraticCurveTo(40, messageContentStartY, 40 + contentRadius, messageContentStartY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(40 + contentRadius, messageContentStartY)
  ctx.lineTo((canvas.width - 80) - contentRadius + 40, messageContentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY, canvas.width - 40, messageContentStartY + contentRadius)
  ctx.lineTo(canvas.width - 40, messageContentStartY + messageContentHeight - contentRadius)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY + messageContentHeight, canvas.width - 40 - contentRadius, messageContentStartY + messageContentHeight)
  ctx.lineTo(40 + contentRadius, messageContentStartY + messageContentHeight)
  ctx.quadraticCurveTo(40, messageContentStartY + messageContentHeight, 40, messageContentStartY + messageContentHeight - contentRadius)
  ctx.lineTo(40, messageContentStartY + contentRadius)
  ctx.quadraticCurveTo(40, messageContentStartY, 40 + contentRadius, messageContentStartY)
  ctx.stroke()
  
  // 显示消息
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  var messageY = messageContentStartY + 25
  var lineHeight = 24
  var maxWidth = (canvas.width - 160) / 2 // 每条消息的最大宽度
  
  messages.slice(-5).forEach(function(message, index) {
    // 解析消息格式：角色: 内容
    var parts = message.split(': ')
    if (parts.length >= 2) {
      var sender = parts[0]
      var content = parts.slice(1).join(': ')
      
      // 计算消息文本的实际宽度
      var textWidth = ctx.measureText(content).width
      var bubbleWidth = Math.min(textWidth + 24, maxWidth)
      
      if (sender === '喝汤人') {
        // 自己的消息 - 右侧
        var bubbleX = canvas.width - 60 - bubbleWidth
        
        // 绘制气泡背景 - 渐变色
        var bubbleGradient = ctx.createLinearGradient(bubbleX, messageY, bubbleX + bubbleWidth, messageY)
        bubbleGradient.addColorStop(0, 'rgba(78, 205, 196, 0.9)')
        bubbleGradient.addColorStop(1, 'rgba(69, 183, 209, 0.9)')
        ctx.fillStyle = bubbleGradient
        
        // 绘制气泡形状（带小尾巴）
        ctx.beginPath()
        var radius = 16
        // 主体气泡
        ctx.moveTo(bubbleX + radius, messageY)
        ctx.lineTo(bubbleX + bubbleWidth - radius, messageY)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY, bubbleX + bubbleWidth, messageY + radius)
        ctx.lineTo(bubbleX + bubbleWidth, messageY + lineHeight - radius)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY + lineHeight, bubbleX + bubbleWidth - radius, messageY + lineHeight)
        ctx.lineTo(bubbleX + 20, messageY + lineHeight)
        // 小尾巴
        ctx.lineTo(bubbleX + 12, messageY + lineHeight + 6)
        ctx.lineTo(bubbleX + 20, messageY + lineHeight)
        ctx.lineTo(bubbleX + radius, messageY + lineHeight)
        ctx.quadraticCurveTo(bubbleX, messageY + lineHeight, bubbleX, messageY + lineHeight - radius)
        ctx.lineTo(bubbleX, messageY + radius)
        ctx.quadraticCurveTo(bubbleX, messageY, bubbleX + radius, messageY)
        ctx.fill()
        
        // 绘制气泡边框
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
        ctx.lineWidth = 1
        ctx.stroke()
        
        // 绘制消息内容
        ctx.fillStyle = 'white'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
        ctx.fillText(content, bubbleX + bubbleWidth/2, messageY + lineHeight/2)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        
      } else {
        // 其他人的消息 - 左侧
        var bubbleX = 60
        
        // 绘制气泡背景 - 渐变色
        var bubbleGradient = ctx.createLinearGradient(bubbleX, messageY, bubbleX + bubbleWidth, messageY)
        bubbleGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
        bubbleGradient.addColorStop(1, 'rgba(240, 240, 240, 0.95)')
        ctx.fillStyle = bubbleGradient
        
        // 绘制气泡形状（带小尾巴）
        ctx.beginPath()
        var radius = 16
        // 主体气泡
        ctx.moveTo(bubbleX + radius, messageY)
        ctx.lineTo(bubbleX + bubbleWidth - radius, messageY)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY, bubbleX + bubbleWidth, messageY + radius)
        ctx.lineTo(bubbleX + bubbleWidth, messageY + lineHeight - radius)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY + lineHeight, bubbleX + bubbleWidth - radius, messageY + lineHeight)
        ctx.lineTo(bubbleX + radius, messageY + lineHeight)
        ctx.quadraticCurveTo(bubbleX, messageY + lineHeight, bubbleX, messageY + lineHeight - radius)
        ctx.lineTo(bubbleX, messageY + radius)
        ctx.quadraticCurveTo(bubbleX, messageY, bubbleX + radius, messageY)
        // 小尾巴
        ctx.moveTo(bubbleX + 20, messageY + lineHeight)
        ctx.lineTo(bubbleX + 12, messageY + lineHeight + 6)
        ctx.lineTo(bubbleX + 20, messageY + lineHeight)
        ctx.fill()
        
        // 绘制气泡边框
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'
        ctx.lineWidth = 1
        ctx.stroke()
        
        // 绘制消息内容
        ctx.fillStyle = '#333333'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
        ctx.fillText(content, bubbleX + bubbleWidth/2, messageY + lineHeight/2)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
      }
      
      // 绘制发送者名称
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
      ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
      if (sender === '喝汤人') {
        ctx.textAlign = 'right'
        ctx.fillText(sender, canvas.width - 60, messageY - 8)
      } else {
        ctx.textAlign = 'left'
        ctx.fillText(sender, 60, messageY - 8)
      }
      ctx.textAlign = 'center'
      
      // 移动到下一条消息的位置
      messageY += lineHeight + 15
      
    } else {
      // 处理格式不正确的消息
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
      ctx.fillText(message, canvas.width/2, messageY)
      messageY += 25
    }
  })
  
  // 输入框
  var inputY = canvas.height - 160
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('输入问题:', canvas.width/2 - 100, inputY - 10)
  
  // 绘制输入框
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.beginPath()
  var radius = 8
  var inputX = canvas.width/2 - 125
  ctx.moveTo(inputX + radius, inputY)
  ctx.lineTo(inputX + 250 - radius, inputY)
  ctx.quadraticCurveTo(inputX + 250, inputY, inputX + 250, inputY + radius)
  ctx.lineTo(inputX + 250, inputY + 40 - radius)
  ctx.quadraticCurveTo(inputX + 250, inputY + 40, inputX + 250 - radius, inputY + 40)
  ctx.lineTo(inputX + radius, inputY + 40)
  ctx.quadraticCurveTo(inputX, inputY + 40, inputX, inputY + 40 - radius)
  ctx.lineTo(inputX, inputY + radius)
  ctx.quadraticCurveTo(inputX, inputY, inputX + radius, inputY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(inputX + radius, inputY)
  ctx.lineTo(inputX + 250 - radius, inputY)
  ctx.quadraticCurveTo(inputX + 250, inputY, inputX + 250, inputY + radius)
  ctx.lineTo(inputX + 250, inputY + 40 - radius)
  ctx.quadraticCurveTo(inputX + 250, inputY + 40, inputX + 250 - radius, inputY + 40)
  ctx.lineTo(inputX + radius, inputY + 40)
  ctx.quadraticCurveTo(inputX, inputY + 40, inputX, inputY + 40 - radius)
  ctx.lineTo(inputX, inputY + radius)
  ctx.quadraticCurveTo(inputX, inputY, inputX + radius, inputY)
  ctx.stroke()
  
  // 显示输入的问题
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText(inputQuestion || '请输入你的问题...', canvas.width/2, inputY + 25)
  
  // 提示文字
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('上下滑动查看完整内容', canvas.width/2, canvas.height - 110)
  
  // 玩法提示
  ctx.fillText('作为喝汤人，你可以提出问题推理故事', canvas.width/2, canvas.height - 85)
  
  // 提出问题按钮
  drawButton(canvas.width/2 - 120, canvas.height - 60, 100, 40, '#ff6b6b', '#ffffff', '发送问题')
  
  // 查看答案按钮
  drawButton(canvas.width/2 + 20, canvas.height - 60, 100, 40, '#4ecdc4', '#ffffff', '查看答案')
  
  // 装饰元素
  drawDecorativeElements()
}

// 绘制答案
function drawAnswer() {
  if (!currentSoup) return
  
  // 顶部信息区域
  var headerGradient = ctx.createLinearGradient(0, 0, canvas.width, 0)
  headerGradient.addColorStop(0, 'rgba(78, 205, 196, 0.1)')
  headerGradient.addColorStop(1, 'rgba(69, 183, 209, 0.1)')
  ctx.fillStyle = headerGradient
  ctx.fillRect(0, 0, canvas.width, 100)
  
  // 标题
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 80, 0, canvas.width/2 + 80, 0)
  titleGradient.addColorStop(0, '#4ecdc4')
  titleGradient.addColorStop(1, '#45b7d1')
  ctx.fillStyle = titleGradient
  ctx.font = '24px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillText('答案', canvas.width/2, 60)
  ctx.shadowColor = 'transparent'
  
  // 计算内容区域（设置到中央）
  var contentHeight = 250 // 增加内容区域高度
  var contentStartY = 120
  var lineHeight = 22
  
  // 答案内容（优化显示位置）
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  var answerLines = wrapTextChinese(currentSoup.answer, canvas.width - 80, 14)
  
  // 计算最大滚动偏移
  var totalContentHeight = answerLines.length * lineHeight
  maxScrollOffset = Math.max(0, totalContentHeight - contentHeight + 40) // 增加滚动空间
  
  // 限制滚动偏移
  scrollOffset = Math.min(scrollOffset, maxScrollOffset)
  
  // 绘制答案内容区域 - 精美边框
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.beginPath()
  var radius = 10
  ctx.moveTo(40 + radius, contentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, contentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY, canvas.width - 40, contentStartY + radius)
  ctx.lineTo(canvas.width - 40, contentStartY + contentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY + contentHeight, canvas.width - 40 - radius, contentStartY + contentHeight)
  ctx.lineTo(40 + radius, contentStartY + contentHeight)
  ctx.quadraticCurveTo(40, contentStartY + contentHeight, 40, contentStartY + contentHeight - radius)
  ctx.lineTo(40, contentStartY + radius)
  ctx.quadraticCurveTo(40, contentStartY, 40 + radius, contentStartY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(40 + radius, contentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, contentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY, canvas.width - 40, contentStartY + radius)
  ctx.lineTo(canvas.width - 40, contentStartY + contentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY + contentHeight, canvas.width - 40 - radius, contentStartY + contentHeight)
  ctx.lineTo(40 + radius, contentStartY + contentHeight)
  ctx.quadraticCurveTo(40, contentStartY + contentHeight, 40, contentStartY + contentHeight - radius)
  ctx.lineTo(40, contentStartY + radius)
  ctx.quadraticCurveTo(40, contentStartY, 40 + radius, contentStartY)
  ctx.stroke()
  
  // 绘制答案内容（支持滚动）
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(40 + radius, contentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, contentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY, canvas.width - 40, contentStartY + radius)
  ctx.lineTo(canvas.width - 40, contentStartY + contentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, contentStartY + contentHeight, canvas.width - 40 - radius, contentStartY + contentHeight)
  ctx.lineTo(40 + radius, contentStartY + contentHeight)
  ctx.quadraticCurveTo(40, contentStartY + contentHeight, 40, contentStartY + contentHeight - radius)
  ctx.lineTo(40, contentStartY + radius)
  ctx.quadraticCurveTo(40, contentStartY, 40 + radius, contentStartY)
  ctx.clip()
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  answerLines.forEach(function(line, index) {
    var y = contentStartY + 25 + index * lineHeight - scrollOffset // 增加顶部边距
    if (y > contentStartY - lineHeight && y < contentStartY + contentHeight) {
      ctx.fillText(line, canvas.width/2, y)
    }
  })
  ctx.restore()
  
  // 绘制滚动指示器
  if (maxScrollOffset > 0) {
    var indicatorWidth = 4
    var indicatorHeight = (contentHeight / (contentHeight + maxScrollOffset)) * contentHeight
    var indicatorX = canvas.width - 30
    var indicatorY = contentStartY + (scrollOffset / maxScrollOffset) * (contentHeight - indicatorHeight)
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.fillRect(indicatorX, indicatorY, indicatorWidth, indicatorHeight)
    ctx.fillStyle = 'white'
  }
  
  // 提示文字
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('上下滑动查看完整内容', canvas.width/2, canvas.height - 70)
  
  // 返回菜单按钮
  drawButton(canvas.width/2 - 80, canvas.height - 50, 160, 40, '#45b7d1', '#ffffff', '返回菜单')
  
  // 装饰元素
  drawDecorativeElements()
}

// 绘制好友界面
function drawFriends() {
  // 顶部信息区域
  var headerGradient = ctx.createLinearGradient(0, 0, canvas.width, 0)
  headerGradient.addColorStop(0, 'rgba(255, 107, 107, 0.1)')
  headerGradient.addColorStop(1, 'rgba(78, 205, 196, 0.1)')
  ctx.fillStyle = headerGradient
  ctx.fillRect(0, 0, canvas.width, 100)
  
  // 标题
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 100, 0, canvas.width/2 + 100, 0)
  titleGradient.addColorStop(0, '#ff6b6b')
  titleGradient.addColorStop(1, '#4ecdc4')
  ctx.fillStyle = titleGradient
  ctx.font = '28px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillText('好友系统', canvas.width/2, 60)
  ctx.shadowColor = 'transparent'
  
  // 好友列表标题
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = '18px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('好友列表', canvas.width/2, 110)
  
  // 好友列表区域
  var listStartY = 130
  var listHeight = 300
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.beginPath()
  var radius = 10
  ctx.moveTo(40 + radius, listStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, listStartY)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY, canvas.width - 40, listStartY + radius)
  ctx.lineTo(canvas.width - 40, listStartY + listHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY + listHeight, canvas.width - 40 - radius, listStartY + listHeight)
  ctx.lineTo(40 + radius, listStartY + listHeight)
  ctx.quadraticCurveTo(40, listStartY + listHeight, 40, listStartY + listHeight - radius)
  ctx.lineTo(40, listStartY + radius)
  ctx.quadraticCurveTo(40, listStartY, 40 + radius, listStartY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(40 + radius, listStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, listStartY)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY, canvas.width - 40, listStartY + radius)
  ctx.lineTo(canvas.width - 40, listStartY + listHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY + listHeight, canvas.width - 40 - radius, listStartY + listHeight)
  ctx.lineTo(40 + radius, listStartY + listHeight)
  ctx.quadraticCurveTo(40, listStartY + listHeight, 40, listStartY + listHeight - radius)
  ctx.lineTo(40, listStartY + radius)
  ctx.quadraticCurveTo(40, listStartY, 40 + radius, listStartY)
  ctx.stroke()
  
  // 模拟好友数据
  var friendList = ['小明', '小红', '小李', '小张']
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  friendList.forEach(function(friend, index) {
    var y = listStartY + 30 + index * 40
    if (y < listStartY + listHeight - 20) {
      // 好友项背景
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
      ctx.beginPath()
      var itemRadius = 15
      ctx.moveTo(60 + itemRadius, y - 15)
      ctx.lineTo((canvas.width - 120) - itemRadius + 60, y - 15)
      ctx.quadraticCurveTo(canvas.width - 60, y - 15, canvas.width - 60, y - 15 + itemRadius)
      ctx.lineTo(canvas.width - 60, y - 15 + 30 - itemRadius)
      ctx.quadraticCurveTo(canvas.width - 60, y - 15 + 30, canvas.width - 60 - itemRadius, y - 15 + 30)
      ctx.lineTo(60 + itemRadius, y - 15 + 30)
      ctx.quadraticCurveTo(60, y - 15 + 30, 60, y - 15 + 30 - itemRadius)
      ctx.lineTo(60, y - 15 + itemRadius)
      ctx.quadraticCurveTo(60, y - 15, 60 + itemRadius, y - 15)
      ctx.fill()
      
      // 好友名称
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.fillText(friend, canvas.width/2, y + 5)
    }
  })
  
  // 功能按钮
  drawButton(canvas.width/2 - 100, canvas.height - 120, 200, 40, '#4ecdc4', '#ffffff', '邀请好友')
  
  // 返回按钮
  drawButton(50, 50, 100, 35, 'rgba(255, 255, 255, 0.2)', '#ffffff', '返回')
  
  // 装饰元素
  drawDecorativeElements()
}

// 绘制房间界面
function drawRoom() {
  // 顶部信息区域
  var headerGradient = ctx.createLinearGradient(0, 0, canvas.width, 0)
  headerGradient.addColorStop(0, 'rgba(255, 107, 107, 0.1)')
  headerGradient.addColorStop(1, 'rgba(45, 183, 209, 0.1)')
  ctx.fillStyle = headerGradient
  ctx.fillRect(0, 0, canvas.width, 100)
  
  // 标题
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 100, 0, canvas.width/2 + 100, 0)
  titleGradient.addColorStop(0, '#ff6b6b')
  titleGradient.addColorStop(1, '#45b7d1')
  ctx.fillStyle = titleGradient
  ctx.font = '28px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillText('游戏房间', canvas.width/2, 60)
  ctx.shadowColor = 'transparent'
  
  // 房间ID
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('房间ID: ' + roomId, canvas.width/2, 110)
  
  // 玩家列表标题
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.font = '18px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('玩家列表', canvas.width/2, 160)
  
  // 玩家列表区域
  var listStartY = 180
  var listHeight = 150
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.beginPath()
  var radius = 10
  ctx.moveTo(40 + radius, listStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, listStartY)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY, canvas.width - 40, listStartY + radius)
  ctx.lineTo(canvas.width - 40, listStartY + listHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY + listHeight, canvas.width - 40 - radius, listStartY + listHeight)
  ctx.lineTo(40 + radius, listStartY + listHeight)
  ctx.quadraticCurveTo(40, listStartY + listHeight, 40, listStartY + listHeight - radius)
  ctx.lineTo(40, listStartY + radius)
  ctx.quadraticCurveTo(40, listStartY, 40 + radius, listStartY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(40 + radius, listStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, listStartY)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY, canvas.width - 40, listStartY + radius)
  ctx.lineTo(canvas.width - 40, listStartY + listHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, listStartY + listHeight, canvas.width - 40 - radius, listStartY + listHeight)
  ctx.lineTo(40 + radius, listStartY + listHeight)
  ctx.quadraticCurveTo(40, listStartY + listHeight, 40, listStartY + listHeight - radius)
  ctx.lineTo(40, listStartY + radius)
  ctx.quadraticCurveTo(40, listStartY, 40 + radius, listStartY)
  ctx.stroke()
  
  // 显示玩家列表
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  roomPlayers.forEach(function(player, index) {
    var role = index === 0 ? '(房主)' : ''
    var y = listStartY + 30 + index * 40
    if (y < listStartY + listHeight - 20) {
      // 玩家项背景
      ctx.fillStyle = index === 0 ? 'rgba(255, 107, 107, 0.2)' : 'rgba(255, 255, 255, 0.05)'
      ctx.beginPath()
      var itemRadius = 15
      ctx.moveTo(60 + itemRadius, y - 15)
      ctx.lineTo((canvas.width - 120) - itemRadius + 60, y - 15)
      ctx.quadraticCurveTo(canvas.width - 60, y - 15, canvas.width - 60, y - 15 + itemRadius)
      ctx.lineTo(canvas.width - 60, y - 15 + 30 - itemRadius)
      ctx.quadraticCurveTo(canvas.width - 60, y - 15 + 30, canvas.width - 60 - itemRadius, y - 15 + 30)
      ctx.lineTo(60 + itemRadius, y - 15 + 30)
      ctx.quadraticCurveTo(60, y - 15 + 30, 60, y - 15 + 30 - itemRadius)
      ctx.lineTo(60, y - 15 + itemRadius)
      ctx.quadraticCurveTo(60, y - 15, 60 + itemRadius, y - 15)
      ctx.fill()
      
      // 玩家名称
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.fillText(player + role, canvas.width/2, y + 5)
    }
  })
  
  // 模式信息
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('模式: 多人模式', canvas.width/2, 350)
  
  // 邀请好友按钮
  drawButton(canvas.width/2 - 100, canvas.height - 150, 200, 40, '#4ecdc4', '#ffffff', '邀请好友')
  
  // 开始游戏按钮
  var canStart = roomPlayers.length >= 2
  if (canStart) {
    drawButton(canvas.width/2 - 100, canvas.height - 80, 200, 40, '#ff6b6b', '#ffffff', '开始游戏')
  } else {
    // 等待提示
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
    ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
    ctx.fillText('等待玩家加入...', canvas.width/2, canvas.height - 55)
  }
  
  // 返回按钮
  drawButton(50, 50, 100, 35, 'rgba(255, 255, 255, 0.2)', '#ffffff', '返回')
  
  // 装饰元素
  drawDecorativeElements()
}

// 绘制题目选择界面
function drawSelectSoup() {
  // 标题
  ctx.font = '28px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('选择题目', canvas.width/2, 80)
  
  // 煲汤人提示
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('煲汤人: ' + 煲汤人, canvas.width/2, 130)
  
  // 题目列表
  var startY = 170
  var lineHeight = 80
  
  for (var i = 0; i < soupData.length; i++) {
    var soup = soupData[i]
    var y = startY + i * lineHeight
    
    // 题目卡片
    ctx.fillRect(50, y, canvas.width - 100, 60)
    ctx.fillStyle = '#4CAF50'
    ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
    ctx.fillText(soup.title, canvas.width/2, y + 20)
    ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
    ctx.fillText('点击选择', canvas.width/2, y + 45)
    ctx.fillStyle = 'white'
  }
  
  // 返回按钮
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillRect(50, 50, 100, 30)
  ctx.fillStyle = '#4CAF50'
  ctx.fillText('返回', 100, 70)
  ctx.fillStyle = 'white'
}

// 绘制游戏玩法界面
function drawGameplay() {
  if (!currentSoup) return
  
  // 顶部信息
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('模式: 多人模式', canvas.width/2, 60)
  ctx.fillText('煲汤人: ' + 煲汤人, canvas.width/2, 85)
  ctx.fillText('喝汤人: ' + 喝汤人.join(', '), canvas.width/2, 110)
  
  // 题目
  ctx.font = '18px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('题目: ' + currentSoup.title, canvas.width/2, 140)
  
  // 计算内容区域（设置到中央）
  var contentHeight = 250 // 增加内容区域高度
  var contentStartY = (canvas.height - contentHeight) / 2
  var lineHeight = 22
  
  // 故事内容（支持滚动）
  ctx.font = '14px Arial'
  var storyLines = wrapTextChinese(currentSoup.story, canvas.width - 60, 14)
  
  // 计算最大滚动偏移
  var totalContentHeight = storyLines.length * lineHeight
  maxScrollOffset = Math.max(0, totalContentHeight - contentHeight + 40) // 增加滚动空间
  
  // 限制滚动偏移
  scrollOffset = Math.min(scrollOffset, maxScrollOffset)
  
  // 绘制故事内容
  ctx.save()
  ctx.beginPath()
  ctx.rect(30, contentStartY, canvas.width - 60, contentHeight)
  ctx.clip()
  
  storyLines.forEach(function(line, index) {
    var y = contentStartY + 20 + index * lineHeight - scrollOffset // 增加顶部边距
    if (y > contentStartY - lineHeight && y < contentStartY + contentHeight) {
      ctx.fillText(line, canvas.width/2, y)
    }
  })
  ctx.restore()
  
  // 绘制滚动指示器
  if (maxScrollOffset > 0) {
    var indicatorWidth = 4
    var indicatorHeight = (contentHeight / (contentHeight + maxScrollOffset)) * contentHeight
    var indicatorX = canvas.width - 20
    var indicatorY = contentStartY + (scrollOffset / maxScrollOffset) * (contentHeight - indicatorHeight)
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.fillRect(indicatorX, indicatorY, indicatorWidth, indicatorHeight)
    ctx.fillStyle = 'white'
  }
  
  // 消息区域
  var messageStartY = contentStartY + contentHeight + 20
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  ctx.fillText('游戏对话', canvas.width/2, messageStartY)
  
  // 消息内容区域
  var messageContentStartY = messageStartY + 30
  var messageContentHeight = 120
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
  ctx.beginPath()
  var radius = 8
  ctx.moveTo(40 + radius, messageContentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, messageContentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY, canvas.width - 40, messageContentStartY + radius)
  ctx.lineTo(canvas.width - 40, messageContentStartY + messageContentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY + messageContentHeight, canvas.width - 40 - radius, messageContentStartY + messageContentHeight)
  ctx.lineTo(40 + radius, messageContentStartY + messageContentHeight)
  ctx.quadraticCurveTo(40, messageContentStartY + messageContentHeight, 40, messageContentStartY + messageContentHeight - radius)
  ctx.lineTo(40, messageContentStartY + radius)
  ctx.quadraticCurveTo(40, messageContentStartY, 40 + radius, messageContentStartY)
  ctx.fill()
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(40 + radius, messageContentStartY)
  ctx.lineTo((canvas.width - 80) - radius + 40, messageContentStartY)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY, canvas.width - 40, messageContentStartY + radius)
  ctx.lineTo(canvas.width - 40, messageContentStartY + messageContentHeight - radius)
  ctx.quadraticCurveTo(canvas.width - 40, messageContentStartY + messageContentHeight, canvas.width - 40 - radius, messageContentStartY + messageContentHeight)
  ctx.lineTo(40 + radius, messageContentStartY + messageContentHeight)
  ctx.quadraticCurveTo(40, messageContentStartY + messageContentHeight, 40, messageContentStartY + messageContentHeight - radius)
  ctx.lineTo(40, messageContentStartY + radius)
  ctx.quadraticCurveTo(40, messageContentStartY, 40 + radius, messageContentStartY)
  ctx.stroke()
  
  // 显示消息 - 微信聊天风格
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  var messageY = messageContentStartY + 20
  var lineHeight = 22
  var maxWidth = (canvas.width - 160) / 2 // 每条消息的最大宽度
  
  messages.slice(-5).forEach(function(message, index) {
    // 解析消息格式：角色: 内容
    var parts = message.split(': ')
    if (parts.length >= 2) {
      var sender = parts[0]
      var content = parts.slice(1).join(': ')
      
      // 计算消息文本的实际宽度
      var textWidth = ctx.measureText(content).width
      var bubbleWidth = Math.min(textWidth + 20, maxWidth)
      
      if (sender === '喝汤人') {
        // 自己的消息 - 右侧
        var bubbleX = canvas.width - 60 - bubbleWidth
        
        // 绘制气泡背景
        ctx.fillStyle = 'rgba(78, 205, 196, 0.8)'
        ctx.beginPath()
        var bubbleRadius = 12
        ctx.moveTo(bubbleX + bubbleRadius, messageY)
        ctx.lineTo(bubbleX + bubbleWidth - bubbleRadius, messageY)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY, bubbleX + bubbleWidth, messageY + bubbleRadius)
        ctx.lineTo(bubbleX + bubbleWidth, messageY + lineHeight - bubbleRadius)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY + lineHeight, bubbleX + bubbleWidth - bubbleRadius, messageY + lineHeight)
        ctx.lineTo(bubbleX + bubbleRadius, messageY + lineHeight)
        ctx.quadraticCurveTo(bubbleX, messageY + lineHeight, bubbleX, messageY + lineHeight - bubbleRadius)
        ctx.lineTo(bubbleX, messageY + bubbleRadius)
        ctx.quadraticCurveTo(bubbleX, messageY, bubbleX + bubbleRadius, messageY)
        ctx.fill()
        
        // 绘制消息内容
        ctx.fillStyle = 'white'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(content, bubbleX + bubbleWidth/2, messageY + lineHeight/2)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
        
      } else {
        // 其他人的消息 - 左侧
        var bubbleX = 60
        
        // 绘制气泡背景
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
        ctx.beginPath()
        var bubbleRadius = 12
        ctx.moveTo(bubbleX + bubbleRadius, messageY)
        ctx.lineTo(bubbleX + bubbleWidth - bubbleRadius, messageY)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY, bubbleX + bubbleWidth, messageY + bubbleRadius)
        ctx.lineTo(bubbleX + bubbleWidth, messageY + lineHeight - bubbleRadius)
        ctx.quadraticCurveTo(bubbleX + bubbleWidth, messageY + lineHeight, bubbleX + bubbleWidth - bubbleRadius, messageY + lineHeight)
        ctx.lineTo(bubbleX + bubbleRadius, messageY + lineHeight)
        ctx.quadraticCurveTo(bubbleX, messageY + lineHeight, bubbleX, messageY + lineHeight - bubbleRadius)
        ctx.lineTo(bubbleX, messageY + bubbleRadius)
        ctx.quadraticCurveTo(bubbleX, messageY, bubbleX + bubbleRadius, messageY)
        ctx.fill()
        
        // 绘制消息内容
        ctx.fillStyle = '#333333'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(content, bubbleX + bubbleWidth/2, messageY + lineHeight/2)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'alphabetic'
      }
      
      // 绘制发送者名称
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
      ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
      if (sender === '喝汤人') {
        ctx.textAlign = 'right'
        ctx.fillText(sender, canvas.width - 60, messageY - 5)
      } else {
        ctx.textAlign = 'left'
        ctx.fillText(sender, 60, messageY - 5)
      }
      ctx.textAlign = 'center'
      
      // 移动到下一条消息的位置
      messageY += lineHeight + 10
      
    } else {
      // 处理格式不正确的消息
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
      ctx.fillText(message, canvas.width/2, messageY)
      messageY += 20
    }
  })
  
  // 输入框（喝汤人使用）
  if (喝汤人.includes(roomPlayers[0])) {
    var inputY = canvas.height - 180
    ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
    ctx.fillText('输入问题:', canvas.width/2 - 100, inputY - 10)
    
    // 绘制输入框
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 2
    ctx.strokeRect(canvas.width/2 - 120, inputY, 240, 30)
    
    // 显示输入的问题
    ctx.fillText(inputQuestion || '请输入你的问题...', canvas.width/2, inputY + 20)
  }
  
  // 操作按钮
  var buttonY = canvas.height - 130
  if (煲汤人 === roomPlayers[0]) {
    // 煲汤人操作
    ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
    ctx.fillRect(canvas.width/2 - 120, buttonY, 100, 40)
    ctx.fillStyle = '#4CAF50'
    ctx.fillText('是', canvas.width/2 - 70, buttonY + 25)
    ctx.fillStyle = 'white'
    
    ctx.fillRect(canvas.width/2 - 20, buttonY, 100, 40)
    ctx.fillStyle = '#4CAF50'
    ctx.fillText('不是', canvas.width/2 + 30, buttonY + 25)
    ctx.fillStyle = 'white'
    
    ctx.fillRect(canvas.width/2 + 80, buttonY, 100, 40)
    ctx.fillStyle = '#4CAF50'
    ctx.fillText('无关', canvas.width/2 + 130, buttonY + 25)
    ctx.fillStyle = 'white'
  } else if (喝汤人.includes(roomPlayers[0])) {
    // 喝汤人操作
    ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
    ctx.fillRect(canvas.width/2 - 100, buttonY, 200, 40)
    ctx.fillStyle = '#4CAF50'
    ctx.fillText('发送问题', canvas.width/2, buttonY + 25)
    ctx.fillStyle = 'white'
  }
  
  // 提示文字
  ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('上下滑动查看完整内容', canvas.width/2, buttonY - 20)
  
  // 玩法提示
  ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('煲汤人: 回答"是""不是""无关"', canvas.width/2, buttonY - 45)
  ctx.fillText('喝汤人: 提出问题推理故事', canvas.width/2, buttonY - 65)
  
  // 返回按钮
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillRect(50, 60, 100, 30)
  ctx.fillStyle = '#4CAF50'
  ctx.fillText('返回', 100, 80)
  ctx.fillStyle = 'white'
}

// 根据问题和故事内容给出正确回答
function getCorrectAnswer(question, soup) {
  var story = soup.story.toLowerCase()
  var answer = soup.answer.toLowerCase()
  var q = question.toLowerCase()
  
  // 智能分析系统 - 精确匹配策略
  
  // 第一层：直接关键词匹配（高优先级，精确匹配）
  var directMatches = [
    { keywords: ['死亡', '死人', '尸体', '摔死', '死掉', '去世'], check: function() { return story.includes('尸体') || answer.includes('摔死') || answer.includes('死') } },
    { keywords: ['晚上', '半夜', '夜晚', '深夜'], check: function() { return story.includes('半夜') || story.includes('晚上') } },
    { keywords: ['悬崖', '掉下去', '摔下去', '跳崖'], check: function() { return answer.includes('悬崖') || answer.includes('掉下') } },
    { keywords: ['向外开', '门向外'], check: function() { return answer.includes('向外开') } },
    { keywords: ['向内开', '门向内'], check: function() { return !answer.includes('向外开') } },
    { keywords: ['山顶', '山上', '高处'], check: function() { return story.includes('山顶') || story.includes('山上') } },
    { keywords: ['小屋', '房子', '屋子'], check: function() { return story.includes('小屋') || story.includes('房子') } },
    { keywords: ['敲门', '敲'], check: function() { return story.includes('敲门') } },
    { keywords: ['第二天', '早上', '第二天早上'], check: function() { return story.includes('第二天') || story.includes('早上') } },
    { keywords: ['山下', '山脚'], check: function() { return story.includes('山下') } },
    // 添加更多关键词覆盖
    { keywords: ['飞机', '飞机'], check: function() { return false } },
    { keywords: ['汽车', '车', '汽车'], check: function() { return false } },
    { keywords: ['电话', '手机'], check: function() { return false } },
    { keywords: ['钥匙', '锁'], check: function() { return false } },
    { keywords: ['包', '背包', '书包'], check: function() { return false } },
    { keywords: ['女孩', '女人', '女性'], check: function() { return false } },
    { keywords: ['兄弟', '姐妹', '兄弟'], check: function() { return false } }
  ]
  
  for (var i = 0; i < directMatches.length; i++) {
    var match = directMatches[i]
    for (var j = 0; j < match.keywords.length; j++) {
      if (q.includes(match.keywords[j])) {
        return match.check() ? '是' : '不是'
      }
    }
  }
  
  // 第二层：精确的语义理解
  var semanticResult = analyzeSemanticPrecise(q, story, answer)
  if (semanticResult !== '无关') {
    return semanticResult
  }
  
  // 默认返回无关
  return '无关'
}

// 精确的语义分析 - 统一版本
function analyzeSemanticPrecise(question, story, answer) {
  var combinedText = story + ' ' + answer
  
  // 明确的无关主题词
  var irrelevantTopics = ['天气', '音乐', '电影', '书籍', '购物', '运动', '工作', '学习', '学校', '医院', '银行', '商店']
  for (var i = 0; i < irrelevantTopics.length; i++) {
    if (question.includes(irrelevantTopics[i]) && !combinedText.includes(irrelevantTopics[i])) {
      return '无关'
    }
  }
  
  // 检查"有没有"模式
  if (question.includes('有没有')) {
    var target = question.replace(/.*有没有/, '').replace(/？.*/, '').trim()
    if (target && target.length > 0) {
      if (combinedText.includes(target)) {
        return '是'
      } else {
        return '不是'
      }
    }
  }
  
  // 检查"有...吗"模式
  if (question.includes('有') && question.includes('吗')) {
    var target = question.replace(/.*有/, '').replace(/吗.*/, '').trim()
    if (target && target.length > 0) {
      if (combinedText.includes(target)) {
        return '是'
      } else {
        return '不是'
      }
    }
  }
  
  // 检查"为什么"模式
  if (question.includes('为什么') || question.includes('为何')) {
    if (combinedText.includes('因为') || combinedText.includes('所以') || combinedText.includes('推') || combinedText.includes('摔')) {
      return '是'
    }
    return '无关'
  }
  
  // 检查"怎么"模式
  if (question.includes('怎么') || question.includes('如何')) {
    if (question.includes('死') && (answer.includes('摔死') || answer.includes('推下'))) {
      return '是'
    }
    if (combinedText.includes('推') || combinedText.includes('摔') || combinedText.includes('开')) {
      return '是'
    }
    return '无关'
  }
  
  // 检查"谁"模式
  if (question.includes('谁')) {
    if (combinedText.includes('人') || combinedText.includes('他') || combinedText.includes('敲门')) {
      return '是'
    }
    return '无关'
  }
  
  // 检查"关于...的故事"模式
  if (question.includes('关于') && question.includes('故事')) {
    var topic = question.replace(/.*关于/, '').replace(/的故事.*/, '').trim()
    if (topic && topic.length > 0) {
      if (combinedText.includes(topic)) {
        return '是'
      } else {
        return '不是'
      }
    }
  }
  
  // 检查"是...吗"模式
  if (question.includes('是') && question.includes('吗')) {
    var content = question.replace(/.*是/, '').replace(/吗.*/, '').trim()
    if (content && content.length > 0) {
      if (combinedText.includes(content)) {
        return '是'
      } else {
        return '不是'
      }
    }
  }
  
  // 默认返回无关
  return '无关'
}

// 文本换行函数（中文优化版）
function wrapTextChinese(text, maxWidth, fontSize) {
  var lines = []
  var currentLine = ''
  
  for (var i = 0; i < text.length; i++) {
    var char = text[i]
    var testLine = currentLine + char
    var metrics = ctx.measureText(testLine)
    var testWidth = metrics.width
    
    if (testWidth > maxWidth && currentLine.length > 0) {
      lines.push(currentLine)
      currentLine = char
    } else {
      currentLine = testLine
    }
  }
  
  if (currentLine.length > 0) {
    lines.push(currentLine)
  }
  
  return lines
}

// 文本换行函数（英文版，保留用于兼容性）
function wrapText(text, maxWidth, fontSize) {
  var lines = []
  var currentLine = ''
  var words = text.split(' ')
  
  for (var i = 0; i < words.length; i++) {
    var testLine = currentLine + words[i] + ' '
    var metrics = ctx.measureText(testLine)
    var testWidth = metrics.width
    
    if (testWidth > maxWidth && i > 0) {
      lines.push(currentLine)
      currentLine = words[i] + ' '
    } else {
      currentLine = testLine
    }
  }
  lines.push(currentLine)
  return lines
}

// 启动游戏
init()

// 备用输入框创建函数
function tryCreateInput(inputY) {
  try {
    inputElement = wx.createInput({
      type: 'text',
      placeholder: '请输入你的问题...',
      value: inputQuestion,
      style: {
        position: 'fixed',
        left: '50%',
        top: (inputY - 10) + 'px',
        width: '240px',
        height: '30px',
        transform: 'translateX(-50%)',
        border: '2px solid white',
        color: 'white',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        fontSize: '14px',
        padding: '0 10px',
        borderRadius: '4px'
      }
    })
    
    inputElement.addEventListener('input', function(e) {
      inputQuestion = e.detail.value
    })
    
    inputElement.addEventListener('confirm', function(e) {
      var question = e.detail.value
      if (question && question.trim()) {
        messages.push('喝汤人: ' + question)
        var answer = getCorrectAnswer(question, currentSoup)
        messages.push('系统: ' + answer)
        inputQuestion = ''
        wx.hideKeyboard()
      }
    })
    
    inputElement.focus()
  } catch (e) {
    console.log('备用输入框也失败:', e)
    wx.showModal({
      title: '输入问题',
      editable: true,
      placeholderText: '请输入你的问题...',
      success: function(res) {
        if (res.confirm && res.content && res.content.trim()) {
          messages.push('喝汤人: ' + res.content)
          var answer = getCorrectAnswer(res.content, currentSoup)
          messages.push('系统: ' + answer)
        }
      }
    })
  }
}

// 绘制成就界面
function drawAchievements() {
  // 标题
  var titleGradient = ctx.createLinearGradient(canvas.width/2 - 100, 0, canvas.width/2 + 100, 0)
  titleGradient.addColorStop(0, '#FFC107')
  titleGradient.addColorStop(1, '#FF9800')
  ctx.fillStyle = titleGradient
  ctx.font = '32px "华文琥珀", "FZKATONG", Arial'
  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 2
  ctx.fillText('成就系统', canvas.width/2, 80)
  ctx.shadowColor = 'transparent'
  
  // 玩家信息
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.font = '16px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('等级: ' + playerLevel + '  |  经验: ' + playerExp + '/' + expToNextLevel, canvas.width/2, 120)
  
  // 游戏统计
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
  ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
  ctx.fillText('总游戏次数: ' + gameStats.totalGames, canvas.width/2, 150)
  ctx.fillText('正确推理: ' + gameStats.correctGuesses, canvas.width/2, 175)
  
  // 成就列表
  var startY = 200
  var lineHeight = 70
  
  var achievementKeys = Object.keys(achievements)
  achievementKeys.forEach(function(key, index) {
    var y = startY + index * lineHeight
    
    // 成就卡片背景
    var isUnlocked = achievements[key]
    ctx.fillStyle = isUnlocked ? 'rgba(255, 193, 7, 0.2)' : 'rgba(255, 255, 255, 0.05)'
    ctx.fillRect(50, y, canvas.width - 100, 60)
    
    // 成就图标
    ctx.fillStyle = isUnlocked ? '#FFC107' : 'rgba(255, 255, 255, 0.3)'
    ctx.font = '24px "华文琥珀", "FZKATONG", Arial'
    ctx.textAlign = 'left'
    ctx.fillText(isUnlocked ? '🏆' : '🔒', 70, y + 35)
    
    // 成就描述
    ctx.fillStyle = isUnlocked ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.5)'
    ctx.font = '14px "华文琥珀", "FZKATONG", Arial'
    ctx.fillText(achievementDescriptions[key], 120, y + 25)
    
    // 成就状态
    ctx.fillStyle = isUnlocked ? '#4CAF50' : 'rgba(255, 255, 255, 0.3)'
    ctx.font = '12px "华文琥珀", "FZKATONG", Arial'
    ctx.textAlign = 'right'
    ctx.fillText(isUnlocked ? '已解锁' : '未解锁', canvas.width - 70, y + 35)
    ctx.textAlign = 'center'
  })
  
  // 返回按钮
  drawButton(50, 50, 100, 35, 'rgba(255, 255, 255, 0.2)', '#ffffff', '返回')
  
  // 装饰元素
  drawDecorativeElements()
}

// 处理成就界面触摸
function handleAchievementsTouch(x, y) {
  // 返回按钮
  if (x > 50 && x < 150 && y > 50 && y < 85) {
    gameState = 'menu'
    console.log('返回菜单')
  }
}
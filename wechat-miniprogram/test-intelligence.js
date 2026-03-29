// 测试智能分析系统

// 模拟海龟汤数据
var testSoup = {
  title: '神秘的敲门声',
  story: '一个人住在山顶的小屋里，半夜听到敲门声，他打开门却没有人，过了一会儿又有敲门声，他打开门还是没有人，第二天早上发现山下有一具尸体。',
  answer: '小屋建在悬崖边，门是向外开的。当有人敲门时，他一开门就把敲门的人推下了悬崖，第二次敲门的是同一个人爬上来后，又被推下去，最终摔死了。'
}

// 测试问题列表 - 扩展版本
var testQuestions = [
  // 基础事实类问题
  { question: '这是关于死亡的故事吗？', expected: '是' },
  { question: '发生在晚上吗？', expected: '是' },
  { question: '有悬崖吗？', expected: '是' },
  { question: '门是向外开的吗？', expected: '是' },
  { question: '在山顶吗？', expected: '是' },
  { question: '有小屋吗？', expected: '是' },
  { question: '有人敲门吗？', expected: '是' },
  { question: '第二天早上发现了什么？', expected: '是' },
  { question: '尸体在山下吗？', expected: '是' },
  
  // 否定类问题
  { question: '这是关于吃饭的故事吗？', expected: '不是' },
  { question: '有飞机吗？', expected: '不是' },
  { question: '这是关于颜色的故事吗？', expected: '不是' },
  { question: '有汽车吗？', expected: '不是' },
  { question: '是在白天吗？', expected: '不是' },
  { question: '门是向内开的吗？', expected: '不是' },
  
  // 无关类问题
  { question: '这是关于什么颜色的故事？', expected: '无关' },
  { question: '今天天气怎么样？', expected: '无关' },
  { question: '你喜欢什么音乐？', expected: '无关' },
  { question: '最近有什么好看的电影？', expected: '无关' },
  
  // 语义理解类问题
  { question: '为什么会有敲门声？', expected: '是' },
  { question: '怎么死的？', expected: '是' },
  { question: '谁在敲门？', expected: '是' },
  { question: '有没有尸体？', expected: '是' },
  { question: '有没有飞机？', expected: '不是' },
  
  // 复杂语义类问题
  { question: '这个人是怎么死的？', expected: '是' },
  { question: '为什么第二天会发现尸体？', expected: '是' },
  { question: '小屋的位置有什么特殊之处？', expected: '是' },
  { question: '门的方向重要吗？', expected: '是' },
  
  // 边界测试
  { question: '有电话吗？', expected: '不是' },
  { question: '有钥匙吗？', expected: '不是' },
  { question: '有包吗？', expected: '不是' },
  { question: '有女孩吗？', expected: '不是' },
  { question: '有兄弟吗？', expected: '不是' }
]

// 复制游戏中的函数
function getCorrectAnswer(question, soup) {
  var story = soup.story.toLowerCase()
  var answer = soup.answer.toLowerCase()
  var q = question.toLowerCase()
  
  // 智能分析系统 - 多层次匹配策略
  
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
    { keywords: ['山下', '山脚'], check: function() { return story.includes('山下') } }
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

function analyzeQuestionType(question, story, answer) {
  var concepts = extractConcepts(question)
  var hasRelevance = false
  
  for (var i = 0; i < concepts.length; i++) {
    if (story.includes(concepts[i]) || answer.includes(concepts[i])) {
      hasRelevance = true
      break
    }
  }
  
  if (hasRelevance) {
    return '是'
  }
  
  // 检查是否明确否定（如"这是关于吃饭的故事吗？"）
  if (question.includes('关于') && question.includes('故事')) {
    var topic = question.replace(/.*关于/, '').replace(/的故事.*/, '').trim()
    if (topic && topic.length > 0) {
      // 检查话题是否与故事相关
      var topicRelevant = false
      for (var i = 0; i < concepts.length; i++) {
        if (story.includes(concepts[i]) || answer.includes(concepts[i])) {
          topicRelevant = true
          break
        }
      }
      if (!topicRelevant) {
        return '不是'
      }
    }
  }
  
  return '无关'
}

function analyzeExistence(question, story, answer) {
  var target = question.replace(/.*有没有/, '').replace(/？.*/, '').trim()
  
  if (story.includes(target) || answer.includes(target)) {
    return '是'
  }
  
  return '不是'
}

function analyzeReason(question, story, answer) {
  if (question.includes('为什么') || question.includes('为何')) {
    if (story.includes('因为') || answer.includes('因为') || 
        story.includes('所以') || answer.includes('所以')) {
      return '是'
    }
  }
  
  return '无关'
}

function analyzeMethod(question, story, answer) {
  if (question.includes('怎么') || question.includes('如何')) {
    // 检查是否与死亡相关
    if (question.includes('死') || question.includes('死掉') || question.includes('去世')) {
      if (answer.includes('摔死') || answer.includes('死') || answer.includes('推下')) {
        return '是'
      }
    }
    // 检查是否与动作相关
    if (answer.includes('通过') || answer.includes('方法') || 
        answer.includes('方式') || answer.includes('所以') || answer.includes('推')) {
      return '是'
    }
  }
  
  return '无关'
}

function analyzeWho(question, story, answer) {
  if (question.includes('谁')) {
    if (story.includes('人') || story.includes('他') || story.includes('她') ||
        answer.includes('人') || answer.includes('他') || answer.includes('她')) {
      return '是'
    }
  }
  
  return '无关'
}

function extractConcepts(text) {
  var concepts = []
  var commonConcepts = ['门', '人', '死', '屋', '山', '悬崖', '电话', '钥匙', '包', '衣服', '女孩', '兄弟']
  
  for (var i = 0; i < commonConcepts.length; i++) {
    if (text.includes(commonConcepts[i])) {
      concepts.push(commonConcepts[i])
    }
  }
  
  return concepts
}

function calculateRelevance(question, story, answer) {
  var score = 0
  var combinedText = story + ' ' + answer
  
  // 提取问题中的有意义的词汇（排除常见虚词）
  var meaningfulWords = question.split('').filter(function(char) {
    var stopWords = ['的', '了', '在', '是', '有', '不', '吗', '呢', '啊', '？', '。', '，', '！', '这', '那', '个', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
    return !stopWords.includes(char) && char.trim() !== ''
  })
  
  // 计算有意义词汇的匹配度
  for (var i = 0; i < meaningfulWords.length; i++) {
    if (combinedText.includes(meaningfulWords[i])) {
      score += 0.15 // 提高匹配词汇的权重
    }
  }
  
  // 检查问题是否包含故事中的关键概念
  var keyConcepts = ['门', '人', '死', '屋', '山', '悬崖', '电话', '钥匙', '包', '衣服', '女孩', '兄弟', '尸体', '敲门', '晚上', '早上', '第二天']
  var hasKeyConcept = false
  for (var i = 0; i < keyConcepts.length; i++) {
    if (question.includes(keyConcepts[i]) && combinedText.includes(keyConcepts[i])) {
      hasKeyConcept = true
      score += 0.2
      break
    }
  }
  
  // 如果没有关键概念，降低相关性得分
  if (!hasKeyConcept) {
    score *= 0.5
  }
  
  return Math.min(score, 1.0)
}

// 精确的相关性分析 - 新版本
function analyzeRelevancePrecise(question, story, answer) {
  var combinedText = story + ' ' + answer
  
  // 检查是否包含完全不相关的主题词
  var irrelevantTopics = ['天气', '颜色', '吃饭', '食物', '衣服', '购物', '运动', '音乐', '电影', '书籍', '游戏', '工作', '学习', '学校', '医院', '银行', '商店']
  for (var i = 0; i < irrelevantTopics.length; i++) {
    if (question.includes(irrelevantTopics[i]) && !combinedText.includes(irrelevantTopics[i])) {
      return '不是'
    }
  }
  
  // 提取有意义的词汇
  var meaningfulWords = question.split('').filter(function(char) {
    var stopWords = ['的', '了', '在', '是', '有', '不', '吗', '呢', '啊', '？', '。', '，', '！', '这', '那', '个', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '怎么', '为什么', '谁', '什么', '哪里', '哪个', '怎样', '如何']
    return !stopWords.includes(char) && char.trim() !== ''
  })
  
  // 计算匹配度
  var matchCount = 0
  for (var i = 0; i < meaningfulWords.length; i++) {
    if (combinedText.includes(meaningfulWords[i])) {
      matchCount++
    }
  }
  
  // 如果没有任何匹配，返回无关
  if (matchCount === 0) {
    return '无关'
  }
  
  // 计算匹配比例
  var matchRatio = matchCount / meaningfulWords.length
  
  // 根据匹配比例和匹配数量判断
  if (matchRatio >= 0.6 && matchCount >= 2) {
    return '是'
  } else if (matchRatio >= 0.3 && matchCount >= 1) {
    return '不是'
  }
  
  return '无关'
}

// 运行测试
console.log('=== 智能分析系统测试 ===\n')

var correctCount = 0
var totalCount = testQuestions.length

for (var i = 0; i < testQuestions.length; i++) {
  var test = testQuestions[i]
  var result = getCorrectAnswer(test.question, testSoup)
  var isCorrect = result === test.expected
  
  if (isCorrect) {
    correctCount++
  }
  
  console.log((i + 1) + '. 问题: ' + test.question)
  console.log('   期望: ' + test.expected + ' | 实际: ' + result + ' | ' + (isCorrect ? '✓ 正确' : '✗ 错误'))
  console.log('')
}

var accuracy = (correctCount / totalCount * 100).toFixed(1)
console.log('=== 测试结果 ===')
console.log('正确率: ' + accuracy + '% (' + correctCount + '/' + totalCount + ')')
console.log('')

if (accuracy >= 80) {
  console.log('✓ 智能分析系统表现良好！')
} else if (accuracy >= 60) {
  console.log('△ 智能分析系统表现一般，仍有改进空间。')
} else {
  console.log('✗ 智能分析系统需要进一步优化。')
}
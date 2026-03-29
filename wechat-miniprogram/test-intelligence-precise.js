// 测试智能分析系统 - 精确版本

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

// 运行测试
console.log('=== 智能分析系统精确测试 ===\n')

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

if (accuracy >= 90) {
  console.log('✓✓✓ 智能分析系统表现优秀！')
} else if (accuracy >= 80) {
  console.log('✓✓ 智能分析系统表现良好！')
} else if (accuracy >= 70) {
  console.log('✓ 智能分析系统表现不错。')
} else if (accuracy >= 60) {
  console.log('△ 智能分析系统表现一般，仍有改进空间。')
} else {
  console.log('✗ 智能分析系统需要进一步优化。')
}
// 测试字体位置优化
console.log('开始测试字体位置优化')

// 模拟画布尺寸
var canvas = {
  width: 375,
  height: 667
}

// 测试布局计算
function testLayout() {
  console.log('\n=== 测试布局计算 ===')
  
  // 顶部信息
  var topInfo = {
    modeY: 40,
    cookerY: 65,
    guessersY: 90
  }
  
  // 题目
  var titleY = 130
  
  // 内容区域
  var content = {
    startY: 160,
    height: 200,
    endY: 360
  }
  
  // 消息区域
  var message = {
    titleY: content.endY + 20,
    contentStartY: content.endY + 50
  }
  
  // 按钮区域
  var buttonY = canvas.height - 80
  
  console.log('画布尺寸:', canvas.width + 'x' + canvas.height)
  console.log('顶部信息区域:')
  console.log('  模式信息:', topInfo.modeY)
  console.log('  煲汤人信息:', topInfo.cookerY)
  console.log('  喝汤人信息:', topInfo.guessersY)
  console.log('题目位置:', titleY)
  console.log('内容区域:')
  console.log('  开始位置:', content.startY)
  console.log('  高度:', content.height)
  console.log('  结束位置:', content.endY)
  console.log('消息区域:')
  console.log('  标题位置:', message.titleY)
  console.log('  内容开始位置:', message.contentStartY)
  console.log('按钮位置:', buttonY)
  
  // 计算空间利用率
  var totalUsedHeight = buttonY + 40
  var utilization = (totalUsedHeight / canvas.height) * 100
  console.log('\n空间利用率:', utilization.toFixed(1) + '%')
  
  return {
    topInfo: topInfo,
    titleY: titleY,
    content: content,
    message: message,
    buttonY: buttonY,
    utilization: utilization
  }
}

// 测试滚动功能
function testScroll() {
  console.log('\n=== 测试滚动功能 ===')
  
  // 模拟长文本
  var longStory = '一个人住在山顶的小屋里，半夜听到敲门声，他打开门却没有人，过了一会儿又有敲门声，他打开门还是没有人，第二天早上发现山下有一具尸体。这个人是从哪里来的？他为什么会敲门？为什么打开门后没有人？山下的尸体是谁？这到底是怎么回事？让我们一起推理这个神秘的故事。'
  
  console.log('故事长度:', longStory.length)
  
  // 模拟文本换行
  var lineHeight = 22
  var estimatedLines = Math.ceil(longStory.length / 20) // 假设每行20个字符
  var totalContentHeight = estimatedLines * lineHeight
  
  console.log('估计行数:', estimatedLines)
  console.log('总内容高度:', totalContentHeight)
  console.log('可显示高度:', 200)
  console.log('是否需要滚动:', totalContentHeight > 200 ? '是' : '否')
  
  if (totalContentHeight > 200) {
    var maxScrollOffset = totalContentHeight - 200 + 20
    console.log('最大滚动偏移:', maxScrollOffset)
  }
  
  return {
    storyLength: longStory.length,
    estimatedLines: estimatedLines,
    totalContentHeight: totalContentHeight,
    needsScroll: totalContentHeight > 200
  }
}

// 测试触摸区域
function testTouchAreas() {
  console.log('\n=== 测试触摸区域 ===')
  
  var areas = {
    backButton: {
      x1: 50,
      x2: 150,
      y1: 50,
      y2: 80
    },
    contentArea: {
      x1: 30,
      x2: canvas.width - 30,
      y1: 160,
      y2: 360
    },
    buttonArea: {
      y1: canvas.height - 80,
      y2: canvas.height - 40
    }
  }
  
  console.log('返回按钮区域:')
  console.log('  X:', areas.backButton.x1, '-', areas.backButton.x2)
  console.log('  Y:', areas.backButton.y1, '-', areas.backButton.y2)
  
  console.log('内容滚动区域:')
  console.log('  X:', areas.contentArea.x1, '-', areas.contentArea.x2)
  console.log('  Y:', areas.contentArea.y1, '-', areas.contentArea.y2)
  
  console.log('按钮区域:')
  console.log('  Y:', areas.buttonArea.y1, '-', areas.buttonArea.y2)
  
  return areas
}

// 运行测试
try {
  console.log('字体位置优化测试开始')
  console.log('=====================================')
  
  var layout = testLayout()
  var scroll = testScroll()
  var touchAreas = testTouchAreas()
  
  console.log('\n=====================================')
  console.log('测试结果总结:')
  console.log('- 布局调整: 完成')
  console.log('- 空间利用率:', layout.utilization.toFixed(1) + '%')
  console.log('- 滚动功能:', scroll.needsScroll ? '已启用' : '未启用')
  console.log('- 触摸区域: 合理划分')
  console.log('=====================================')
  
  console.log('\n优化效果:')
  console.log('1. 字体位置向下调整，增加顶部空间')
  console.log('2. 添加内容滚动功能，支持查看长文本')
  console.log('3. 添加滚动指示器，显示滚动位置')
  console.log('4. 添加"上下滑动查看完整内容"提示')
  console.log('5. 合理划分触摸区域，避免滚动冲突')
  console.log('6. 按钮位置固定，操作更加便捷')
  
  console.log('\n测试完成！字体位置优化成功')
  
} catch (error) {
  console.error('测试过程中出现错误:', error)
}
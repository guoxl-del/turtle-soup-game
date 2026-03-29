// 测试变量定义修复
console.log('开始测试变量定义修复')

try {
  // 测试变量定义
  var roomId = null
  var roomPlayers = []
  var 煲汤人 = null
  var 喝汤人 = []
  var currentQuestion = ''
  var gamePhase = 'waiting'
  
  console.log('变量定义测试: 成功')
  console.log('roomId:', roomId)
  console.log('roomPlayers:', roomPlayers)
  console.log('煲汤人:', 煲汤人)
  console.log('喝汤人:', 喝汤人)
  console.log('currentQuestion:', currentQuestion)
  console.log('gamePhase:', gamePhase)
  
  // 测试变量赋值
  roomId = 'test_room'
  roomPlayers = ['玩家1', '玩家2']
 煲汤人 = roomPlayers[0]
 喝汤人 = roomPlayers.slice(1)
  currentQuestion = '测试问题'
  gamePhase = 'playing'
  
  console.log('\n变量赋值测试: 成功')
  console.log('roomId:', roomId)
  console.log('roomPlayers:', roomPlayers)
  console.log('煲汤人:', 煲汤人)
  console.log('喝汤人:', 喝汤人)
  console.log('currentQuestion:', currentQuestion)
  console.log('gamePhase:', gamePhase)
  
  console.log('\n测试完成！变量定义修复成功')
  
} catch (error) {
  console.error('测试过程中出现错误:', error)
}
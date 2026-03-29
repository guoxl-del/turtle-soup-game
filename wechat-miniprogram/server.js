// 海龟汤推理游戏 - 服务器端
const WebSocket = require('ws');
const http = require('http');

// 创建HTTP服务器
const server = http.createServer();
const wss = new WebSocket.Server({ server });

// 游戏状态管理
const gameState = {
  // 匹配队列
  matchQueue: [],
  
  // 活跃房间
  activeRooms: new Map(),
  
  // 玩家连接
  playerConnections: new Map(),
  
  // 房间计数器
  roomCounter: 0
};

// WebSocket连接处理
wss.on('connection', function connection(ws) {
  console.log('新的玩家连接');
  
  // 生成玩家ID
  const playerId = generatePlayerId();
  
  // 存储玩家连接
  gameState.playerConnections.set(playerId, {
    ws: ws,
    playerId: playerId,
    roomId: null,
    playerName: `玩家${playerId}`,
    status: 'online'
  });
  
  // 发送欢迎消息
  ws.send(JSON.stringify({
    type: 'welcome',
    playerId: playerId,
    message: '连接成功，欢迎来到海龟汤推理游戏！'
  }));
  
  // 处理消息
  ws.on('message', function incoming(data) {
    try {
      const message = JSON.parse(data);
      handleMessage(playerId, message);
    } catch (error) {
      console.error('消息解析错误:', error);
    }
  });
  
  // 处理连接关闭
  ws.on('close', function() {
    console.log(`玩家 ${playerId} 断开连接`);
    handlePlayerDisconnect(playerId);
  });
  
  // 处理错误
  ws.on('error', function(error) {
    console.error(`玩家 ${playerId} 连接错误:`, error);
    handlePlayerDisconnect(playerId);
  });
});

// 生成玩家ID
function generatePlayerId() {
  return Math.random().toString(36).substr(2, 9);
}

// 处理玩家消息
function handleMessage(playerId, message) {
  const player = gameState.playerConnections.get(playerId);
  if (!player) return;
  
  switch (message.type) {
    case 'join_match':
      handleJoinMatch(playerId);
      break;
    case 'leave_match':
      handleLeaveMatch(playerId);
      break;
    case 'send_message':
      handleSendMessage(playerId, message.content);
      break;
    case 'submit_question':
      handleSubmitQuestion(playerId, message.question);
      break;
    case 'select_soup':
      handleSelectSoup(playerId, message.soupId);
      break;
    case 'game_action':
      handleGameAction(playerId, message.action);
      break;
    default:
      console.log('未知消息类型:', message.type);
  }
}

// 处理加入匹配
function handleJoinMatch(playerId) {
  const player = gameState.playerConnections.get(playerId);
  if (!player) return;
  
  // 如果玩家已在匹配队列中，先移除
  const existingIndex = gameState.matchQueue.indexOf(playerId);
  if (existingIndex !== -1) {
    gameState.matchQueue.splice(existingIndex, 1);
  }
  
  // 加入匹配队列
  gameState.matchQueue.push(playerId);
  
  // 通知玩家
  player.ws.send(JSON.stringify({
    type: 'match_status',
    status: 'queuing',
    queuePosition: gameState.matchQueue.length,
    message: '已加入匹配队列，等待其他玩家...'
  }));
  
  console.log(`玩家 ${playerId} 加入匹配队列，当前队列长度: ${gameState.matchQueue.length}`);
  
  // 检查是否可以开始匹配
  checkMatchMaking();
}

// 处理离开匹配
function handleLeaveMatch(playerId) {
  const index = gameState.matchQueue.indexOf(playerId);
  if (index !== -1) {
    gameState.matchQueue.splice(index, 1);
    
    const player = gameState.playerConnections.get(playerId);
    if (player) {
      player.ws.send(JSON.stringify({
        type: 'match_status',
        status: 'cancelled',
        message: '已离开匹配队列'
      }));
    }
    
    console.log(`玩家 ${playerId} 离开匹配队列`);
  }
}

// 检查匹配
function checkMatchMaking() {
  // 需要5人才能开始游戏
  if (gameState.matchQueue.length >= 5) {
    // 创建房间
    const roomId = `room_${++gameState.roomCounter}`;
    const players = gameState.matchQueue.splice(0, 5); // 取出前5名玩家
    
    // 创建房间
    const room = {
      roomId: roomId,
      players: players,
      hostPlayer: players[0], // 房主作为煲汤人
      guessers: players.slice(1), // 其他玩家作为喝汤人
      gameState: 'selecting',
      selectedSoup: null,
      messages: [],
      questions: [],
      startTime: Date.now()
    };
    
    gameState.activeRooms.set(roomId, room);
    
    // 更新玩家房间信息
    players.forEach(playerId => {
      const player = gameState.playerConnections.get(playerId);
      if (player) {
        player.roomId = roomId;
      }
    });
    
    // 通知所有玩家匹配成功
    broadcastToRoom(roomId, {
      type: 'match_success',
      roomId: roomId,
      players: players.map(playerId => ({
        playerId: playerId,
        playerName: gameState.playerConnections.get(playerId)?.playerName || `玩家${playerId}`
      })),
      hostPlayer: room.hostPlayer,
      message: '匹配成功！游戏即将开始'
    });
    
    console.log(`房间 ${roomId} 创建成功，玩家: ${players.join(', ')}`);
  }
}

// 处理发送消息
function handleSendMessage(playerId, content) {
  const player = gameState.playerConnections.get(playerId);
  if (!player || !player.roomId) return;
  
  const room = gameState.activeRooms.get(player.roomId);
  if (!room) return;
  
  // 添加消息到房间
  const message = {
    playerId: playerId,
    playerName: player.playerName,
    content: content,
    timestamp: Date.now(),
    type: 'chat'
  };
  
  room.messages.push(message);
  
  // 广播消息到房间
  broadcastToRoom(player.roomId, {
    type: 'chat_message',
    message: message
  });
}

// 处理提交问题
function handleSubmitQuestion(playerId, question) {
  const player = gameState.playerConnections.get(playerId);
  if (!player || !player.roomId) return;
  
  const room = gameState.activeRooms.get(player.roomId);
  if (!room) return;
  
  // 添加问题到房间
  room.questions.push({
    playerId: playerId,
    playerName: player.playerName,
    question: question,
    timestamp: Date.now()
  });
  
  // 广播问题到房间
  broadcastToRoom(player.roomId, {
    type: 'new_question',
    question: {
      playerId: playerId,
      playerName: player.playerName,
      question: question,
      timestamp: Date.now()
    }
  });
}

// 处理选择海龟汤
function handleSelectSoup(playerId, soupId) {
  const player = gameState.playerConnections.get(playerId);
  if (!player || !player.roomId) return;
  
  const room = gameState.activeRooms.get(player.roomId);
  if (!room) return;
  
  // 只有房主可以选择题目
  if (room.hostPlayer !== playerId) {
    player.ws.send(JSON.stringify({
      type: 'error',
      message: '只有房主可以选择题目'
    }));
    return;
  }
  
  // 设置选择的题目
  room.selectedSoup = soupId;
  room.gameState = 'playing';
  
  // 广播游戏开始
  broadcastToRoom(player.roomId, {
    type: 'game_start',
    soupId: soupId,
    message: '游戏开始！煲汤人已选择题目'
  });
}

// 处理游戏动作
function handleGameAction(playerId, action) {
  const player = gameState.playerConnections.get(playerId);
  if (!player || !player.roomId) return;
  
  const room = gameState.activeRooms.get(player.roomId);
  if (!room) return;
  
  // 广播游戏动作
  broadcastToRoom(player.roomId, {
    type: 'game_action',
    playerId: playerId,
    playerName: player.playerName,
    action: action,
    timestamp: Date.now()
  });
}

// 处理玩家断开连接
function handlePlayerDisconnect(playerId) {
  const player = gameState.playerConnections.get(playerId);
  if (!player) return;
  
  // 从匹配队列中移除
  handleLeaveMatch(playerId);
  
  // 如果玩家在房间中，处理房间解散
  if (player.roomId) {
    const room = gameState.activeRooms.get(player.roomId);
    if (room) {
      // 通知其他玩家
      broadcastToRoom(player.roomId, {
        type: 'player_left',
        playerId: playerId,
        playerName: player.playerName,
        message: `${player.playerName} 离开了游戏`
      });
      
      // 如果房主离开，解散房间
      if (room.hostPlayer === playerId) {
        gameState.activeRooms.delete(player.roomId);
        console.log(`房间 ${player.roomId} 因房主离开而解散`);
      }
    }
  }
  
  // 移除玩家连接
  gameState.playerConnections.delete(playerId);
}

// 广播消息到房间
function broadcastToRoom(roomId, message) {
  const room = gameState.activeRooms.get(roomId);
  if (!room) return;
  
  room.players.forEach(playerId => {
    const player = gameState.playerConnections.get(playerId);
    if (player && player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(JSON.stringify(message));
    }
  });
}

// 启动服务器
const PORT = process.env.PORT || 8080;
server.listen(PORT, function() {
  console.log(`海龟汤推理游戏服务器已启动，端口: ${PORT}`);
  console.log(`WebSocket服务运行在 ws://localhost:${PORT}`);
});

// 定期清理无效房间
setInterval(() => {
  const now = Date.now();
  for (const [roomId, room] of gameState.activeRooms) {
    // 如果房间创建超过1小时且没有活动，清理房间
    if (now - room.startTime > 3600000) {
      gameState.activeRooms.delete(roomId);
      console.log(`清理超时房间: ${roomId}`);
    }
  }
}, 60000); // 每分钟检查一次
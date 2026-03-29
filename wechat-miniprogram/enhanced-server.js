// 海龟汤推理游戏 - 增强版服务器端
const WebSocket = require('ws');
const http = require('http');
const crypto = require('crypto');

// 创建HTTP服务器
const server = http.createServer();
const wss = new WebSocket.Server({ server });

// 游戏状态管理（增强版）
const gameState = {
  // 玩家数据
  players: new Map(),
  
  // 匹配队列
  matchQueue: [],
  
  // 活跃房间
  activeRooms: new Map(),
  
  // 好友关系
  friendships: new Map(),
  
  // 排行榜数据
  leaderboard: {
    totalGames: [],
    winRate: [],
    fastestSolve: []
  },
  
  // 商店物品
  shopItems: [
    { id: 'avatar1', name: '可爱海龟头像', price: 100, type: 'avatar' },
    { id: 'avatar2', name: '神秘汤锅头像', price: 200, type: 'avatar' },
    { id: 'frame1', name: '金色边框', price: 300, type: 'frame' },
    { id: 'theme1', name: '深海主题', price: 500, type: 'theme' },
    { id: 'hint1', name: '提示卡', price: 50, type: 'consumable' }
  ],
  
  // 房间计数器
  roomCounter: 0
};

// WebSocket连接处理
wss.on('connection', function connection(ws) {
  console.log('新的玩家连接');
  
  // 生成玩家ID
  const playerId = generatePlayerId();
  
  // 初始化玩家数据
  const playerData = {
    playerId: playerId,
    ws: ws,
    playerName: `玩家${playerId}`,
    avatar: 'default',
    level: 1,
    exp: 0,
    coins: 1000, // 初始金币
    totalGames: 0,
    wins: 0,
    fastestSolve: null,
    friends: [],
    inventory: [],
    achievements: [],
    roomId: null,
    status: 'online',
    lastLogin: Date.now()
  };
  
  gameState.players.set(playerId, playerData);
  
  // 发送欢迎消息和玩家数据
  ws.send(JSON.stringify({
    type: 'welcome',
    playerId: playerId,
    playerData: playerData,
    message: '连接成功，欢迎来到海龟汤推理游戏！'
  }));
  
  // 处理消息
  ws.on('message', function incoming(data) {
    try {
      const message = JSON.parse(data);
      handleEnhancedMessage(playerId, message);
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
  return crypto.randomBytes(8).toString('hex');
}

// 处理增强版消息
function handleEnhancedMessage(playerId, message) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  switch (message.type) {
    // 基础匹配功能
    case 'join_match':
      handleJoinMatch(playerId, message.mode);
      break;
    case 'leave_match':
      handleLeaveMatch(playerId);
      break;
    case 'create_private_room':
      handleCreatePrivateRoom(playerId, message.roomCode);
      break;
    case 'join_private_room':
      handleJoinPrivateRoom(playerId, message.roomCode);
      break;
      
    // 好友系统
    case 'add_friend':
      handleAddFriend(playerId, message.friendId);
      break;
    case 'remove_friend':
      handleRemoveFriend(playerId, message.friendId);
      break;
    case 'get_friends':
      handleGetFriends(playerId);
      break;
      
    // 玩家信息
    case 'update_profile':
      handleUpdateProfile(playerId, message.profile);
      break;
    case 'get_leaderboard':
      handleGetLeaderboard(playerId, message.category);
      break;
      
    // 商店系统
    case 'get_shop_items':
      handleGetShopItems(playerId);
      break;
    case 'buy_item':
      handleBuyItem(playerId, message.itemId);
      break;
    case 'use_item':
      handleUseItem(playerId, message.itemId);
      break;
      
    // 观战系统
    case 'watch_game':
      handleWatchGame(playerId, message.roomId);
      break;
    case 'leave_watch':
      handleLeaveWatch(playerId);
      break;
      
    // 游戏功能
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

// 处理加入匹配（支持不同模式）
function handleJoinMatch(playerId, mode = 'normal') {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // 如果玩家已在匹配队列中，先移除
  const existingIndex = gameState.matchQueue.findIndex(p => p.playerId === playerId);
  if (existingIndex !== -1) {
    gameState.matchQueue.splice(existingIndex, 1);
  }
  
  // 加入匹配队列
  gameState.matchQueue.push({
    playerId: playerId,
    mode: mode,
    joinTime: Date.now()
  });
  
  // 通知玩家
  player.ws.send(JSON.stringify({
    type: 'match_status',
    status: 'queuing',
    queuePosition: gameState.matchQueue.length,
    mode: mode,
    message: `已加入${getModeName(mode)}匹配队列，等待其他玩家...`
  }));
  
  console.log(`玩家 ${playerId} 加入${getModeName(mode)}匹配队列，当前队列长度: ${gameState.matchQueue.length}`);
  
  // 检查是否可以开始匹配
  checkMatchMaking(mode);
}

// 获取模式名称
function getModeName(mode) {
  const modes = {
    'normal': '普通',
    'ranked': '排位',
    'speed': '速通'
  };
  return modes[mode] || '普通';
}

// 处理创建私密房间
function handleCreatePrivateRoom(playerId, roomCode) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // 生成房间ID
  const roomId = `private_${++gameState.roomCounter}`;
  
  // 创建私密房间
  const room = {
    roomId: roomId,
    roomCode: roomCode || generateRoomCode(),
    players: [playerId],
    hostPlayer: playerId,
    guessers: [],
    gameState: 'waiting',
    selectedSoup: null,
    messages: [],
    questions: [],
    startTime: Date.now(),
    isPrivate: true,
    spectators: [] // 观战者
  };
  
  gameState.activeRooms.set(roomId, room);
  player.roomId = roomId;
  
  // 通知玩家
  player.ws.send(JSON.stringify({
    type: 'private_room_created',
    roomId: roomId,
    roomCode: room.roomCode,
    message: '私密房间创建成功，等待好友加入...'
  }));
  
  console.log(`私密房间 ${roomId} 创建成功，房间码: ${room.roomCode}`);
}

// 生成房间码
function generateRoomCode() {
  return Math.random().toString(36).substr(2, 6).toUpperCase();
}

// 处理加入私密房间
function handleJoinPrivateRoom(playerId, roomCode) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // 查找房间
  let targetRoom = null;
  for (const [roomId, room] of gameState.activeRooms) {
    if (room.roomCode === roomCode && room.isPrivate) {
      targetRoom = room;
      break;
    }
  }
  
  if (!targetRoom) {
    player.ws.send(JSON.stringify({
      type: 'error',
      message: '房间不存在或房间码错误'
    }));
    return;
  }
  
  // 检查房间人数
  if (targetRoom.players.length >= 5) {
    player.ws.send(JSON.stringify({
      type: 'error',
      message: '房间已满'
    }));
    return;
  }
  
  // 加入房间
  targetRoom.players.push(playerId);
  targetRoom.guessers.push(playerId);
  player.roomId = targetRoom.roomId;
  
  // 通知所有玩家
  broadcastToRoom(targetRoom.roomId, {
    type: 'player_joined',
    playerId: playerId,
    playerName: player.playerName,
    message: `${player.playerName} 加入了房间`
  });
  
  console.log(`玩家 ${playerId} 加入私密房间 ${targetRoom.roomId}`);
}

// 处理添加好友
function handleAddFriend(playerId, friendId) {
  const player = gameState.players.get(playerId);
  const friend = gameState.players.get(friendId);
  
  if (!player || !friend) {
    player?.ws.send(JSON.stringify({
      type: 'error',
      message: '好友不存在'
    }));
    return;
  }
  
  // 检查是否已经是好友
  if (player.friends.includes(friendId)) {
    player.ws.send(JSON.stringify({
      type: 'error',
      message: '已经是好友'
    }));
    return;
  }
  
  // 添加好友
  player.friends.push(friendId);
  
  // 通知双方
  player.ws.send(JSON.stringify({
    type: 'friend_added',
    friendId: friendId,
    friendName: friend.playerName,
    message: `已添加 ${friend.playerName} 为好友`
  }));
  
  if (friend.ws.readyState === WebSocket.OPEN) {
    friend.ws.send(JSON.stringify({
      type: 'friend_request',
      playerId: playerId,
      playerName: player.playerName,
      message: `${player.playerName} 添加你为好友`
    }));
  }
  
  console.log(`玩家 ${playerId} 添加 ${friendId} 为好友`);
}

// 处理获取好友列表
function handleGetFriends(playerId) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  const friendsData = player.friends.map(friendId => {
    const friend = gameState.players.get(friendId);
    return friend ? {
      playerId: friend.playerId,
      playerName: friend.playerName,
      avatar: friend.avatar,
      level: friend.level,
      status: friend.status
    } : null;
  }).filter(Boolean);
  
  player.ws.send(JSON.stringify({
    type: 'friends_list',
    friends: friendsData
  }));
}

// 处理更新个人资料
function handleUpdateProfile(playerId, profile) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // 更新资料
  if (profile.playerName) player.playerName = profile.playerName;
  if (profile.avatar) player.avatar = profile.avatar;
  
  player.ws.send(JSON.stringify({
    type: 'profile_updated',
    playerData: player,
    message: '个人资料更新成功'
  }));
}

// 处理获取排行榜
function handleGetLeaderboard(playerId, category = 'totalGames') {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  // 生成排行榜数据
  const players = Array.from(gameState.players.values());
  let leaderboardData = [];
  
  switch (category) {
    case 'totalGames':
      leaderboardData = players
        .sort((a, b) => b.totalGames - a.totalGames)
        .slice(0, 100)
        .map((p, index) => ({
          rank: index + 1,
          playerId: p.playerId,
          playerName: p.playerName,
          avatar: p.avatar,
          value: p.totalGames,
          level: p.level
        }));
      break;
      
    case 'winRate':
      leaderboardData = players
        .filter(p => p.totalGames > 0)
        .sort((a, b) => (b.wins / b.totalGames) - (a.wins / a.totalGames))
        .slice(0, 100)
        .map((p, index) => ({
          rank: index + 1,
          playerId: p.playerId,
          playerName: p.playerName,
          avatar: p.avatar,
          value: ((p.wins / p.totalGames) * 100).toFixed(1) + '%',
          level: p.level
        }));
      break;
      
    case 'fastestSolve':
      leaderboardData = players
        .filter(p => p.fastestSolve)
        .sort((a, b) => a.fastestSolve - b.fastestSolve)
        .slice(0, 100)
        .map((p, index) => ({
          rank: index + 1,
          playerId: p.playerId,
          playerName: p.playerName,
          avatar: p.avatar,
          value: (p.fastestSolve / 1000).toFixed(1) + '秒',
          level: p.level
        }));
      break;
  }
  
  player.ws.send(JSON.stringify({
    type: 'leaderboard',
    category: category,
    data: leaderboardData,
    playerRank: leaderboardData.findIndex(p => p.playerId === playerId) + 1
  }));
}

// 处理获取商店物品
function handleGetShopItems(playerId) {
  const player = gameState.players.get(playerId);
  if (!player) return;
  
  player.ws.send(JSON.stringify({
    type: 'shop_items',
    items: gameState.shopItems,
    playerCoins: player.coins
  }));
}

// 处理购买物品
function handleBuyItem(playerId, itemId) {
  const player = gameState.players.get(playerId);
  const item = gameState.shopItems.find(i => i.id === itemId);
  
  if (!player || !item) {
    player?.ws.send(JSON.stringify({
      type: 'error',
      message: '物品不存在'
    }));
    return;
  }
  
  // 检查金币是否足够
  if (player.coins < item.price) {
    player.ws.send(JSON.stringify({
      type: 'error',
      message: '金币不足'
    }));
    return;
  }
  
  // 扣除金币
  player.coins -= item.price;
  
  // 添加物品到背包
  player.inventory.push({
    itemId: item.id,
    itemName: item.name,
    type: item.type,
    purchaseTime: Date.now()
  });
  
  player.ws.send(JSON.stringify({
    type: 'item_purchased',
    item: item,
    playerCoins: player.coins,
    message: `成功购买 ${item.name}`
  }));
  
  console.log(`玩家 ${playerId} 购买物品 ${item.name}`);
}

// 处理观战游戏
function handleWatchGame(playerId, roomId) {
  const player = gameState.players.get(playerId);
  const room = gameState.activeRooms.get(roomId);
  
  if (!player || !room) {
    player?.ws.send(JSON.stringify({
      type: 'error',
      message: '房间不存在'
    }));
    return;
  }
  
  // 加入观战者列表
  room.spectators.push(playerId);
  
  // 发送房间状态给观战者
  player.ws.send(JSON.stringify({
    type: 'watching_game',
    roomId: roomId,
    roomState: room,
    message: '开始观战'
  }));
  
  console.log(`玩家 ${playerId} 开始观战房间 ${roomId}`);
}

// 其他游戏功能实现（与基础版类似，但增强）
// ... 此处省略其他游戏功能的实现，与基础版类似但功能更丰富

// 启动服务器
const PORT = process.env.PORT || 8081;
server.listen(PORT, function() {
  console.log(`海龟汤推理游戏增强版服务器已启动，端口: ${PORT}`);
  console.log(`WebSocket服务运行在 ws://localhost:${PORT}`);
});
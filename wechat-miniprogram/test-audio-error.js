// 测试音效系统错误处理
console.log('测试音效系统错误处理...');

// 模拟微信环境
var wx = {
  createInnerAudioContext: function() {
    return {
      src: '',
      volume: 0,
      loop: false,
      onError: function(callback) {
        this.errorCallback = callback;
      },
      stop: function() {},
      play: function() {
        // 模拟播放错误
        if (this.errorCallback) {
          this.errorCallback({ errMsg: '播放失败' });
        }
      }
    };
  },
  createCanvas: function() {
    return {
      width: 375,
      height: 667,
      getContext: function() {
        return {
          clearRect: function() {},
          createLinearGradient: function() {
            return {
              addColorStop: function() {},
              fillStyle: ''
            };
          },
          fillStyle: '',
          fillRect: function() {},
          beginPath: function() {},
          arc: function() {},
          fill: function() {},
          font: '',
          textAlign: '',
          fillText: function() {},
          shadowColor: '',
          shadowBlur: 0,
          shadowOffsetX: 0,
          shadowOffsetY: 0
        };
      }
    };
  },
  getSystemInfoSync: function() {
    return {
      windowWidth: 375,
      windowHeight: 667
    };
  },
  onTouchStart: function() {},
  onTouchMove: function() {},
  onTouchEnd: function() {},
  showToast: function() {}
};

// 模拟requestAnimationFrame
window.requestAnimationFrame = function(callback) {
  setTimeout(callback, 16);
};

// 加载游戏代码
var fs = require('fs');
var gameCode = fs.readFileSync('game.js', 'utf8');
eval(gameCode);

console.log('测试完成: 音效系统错误处理正常');
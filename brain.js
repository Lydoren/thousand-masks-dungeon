// 镜像从成功动作中学习。只在当前局保留最近 64 招，不需要网络或模型文件。
(function () {
  'use strict';

  const styles = { strike: '近身连打', dash: '突进抢攻', skill: '绝技压制' };

  function strongest(scores) {
    let best;
    for (const [key, score] of scores) {
      if (!best || score > scores.get(best)) best = key;
    }
    return best;
  }

  class MirrorMind {
    constructor() {
      this.count = 0;
      this._history = [];
    }

    learn(action, range) {
      if (!Object.prototype.hasOwnProperty.call(styles, action) || (range !== 'near' && range !== 'far')) return;
      this.count++;
      this._history.push({ action, range });
      if (this._history.length > 64) this._history.shift();
    }

    // 按起手距离投票。越新的样本权重越高，同一距离下连续按同一招则逐次折扣。
    _votes(range) {
      const h = this._history;
      const local = h.some(event => event.range === range);
      const votes = new Map();
      let total = 0;
      for (let i = h.length - 1; i >= 0; i--) {
        const { action, range: distance } = h[i];
        if (local && distance !== range) continue;
        const same = j => h[j] && h[j].action === action && h[j].range === distance;
        const weight = 0.96 ** (h.length - 1 - i) * (!same(i - 1) ? 1 : same(i - 2) ? 0.15 : 0.55);
        votes.set(action, (votes.get(action) || 0) + weight);
        total += weight;
      }
      return { action: strongest(votes), votes, total, local };
    }

    predict(range) {
      if (!this.count) {
        const action = range === 'far' ? 'dash' : 'strike';
        return { action, confidence: 0, sequence: [action] };
      }
      const { action, votes, total, local } = this._votes(range);
      // 只回放实际连续发生过的招式。起手后的距离可变，保留突进接近身攻击等衔接。
      const h = this._history;
      const mixed = new Map();
      let repeat = false;
      for (let i = h.length - 2; i >= 0; i--) {
        if (h[i].action !== action || (local && h[i].range !== range)) continue;
        const chain = h.slice(i, i + 3).map(event => event.action);
        if (chain.every(a => a === action)) {
          repeat = true;
          continue;
        }
        const key = chain.join(',');
        const weight = chain.length === 3 ? 0.96 ** (h.length - 3 - i) : 0.5;
        mixed.set(key, (mixed.get(key) || 0) + weight);
      }
      const sequence = mixed.size ? strongest(mixed).split(',') : repeat ? [action, action] : [action];
      // 少样本或借用其他距离的经验时降低置信度。
      const confidence = votes.get(action) / (total + 1) * (local ? 1 : 0.6);
      return { action, confidence, sequence };
    }

    style() {
      if (!this.count) return '静观其变';
      const { action, votes, total } = this._votes();
      return votes.get(action) / total < 0.45 ? '招式多变' : styles[action];
    }
  }

  // A first-order transition model. Unseen contexts fall back to recent interests.
  class KiteMind {
    constructor() { this.history = []; }
    learn(kind) {
      this.history.push(kind);
      if(this.history.length>40)this.history.shift();
    }
    score(kind) {
      const h=this.history;
      let score=0;
      for(let i=h.length-1;i>=0;i--){
        if(h[i]===kind)score+=.85**(h.length-1-i)*(i&&h[i-1]===h[h.length-1]?2.5:1);
      }
      return score;
    }
    choose(options,x){
      let best,value=-Infinity;
      for(const [it,prior] of options){
        const interest=Math.log1p(this.score(it.type));
        const distance=Math.abs(it.x-x);
        const v=prior+1.65*interest-.0005*distance;
        if(v>value){value=v;best=it;}
      }
      return best;
    }
  }
  window.KiteMind = KiteMind;
  window.MirrorMind = MirrorMind;
})();

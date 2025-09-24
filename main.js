(() => {
  const gridEl = document.getElementById('grid');
  const statusEl = document.getElementById('status');
  const resetBtn = document.getElementById('resetBtn');

  const rawLevel = [
    '##########',
    '#........#',
    '#..B.....#',
    '#...###..#',
    '#..#G.#..#',
    '#..###...#',
    '#........#',
    '#..P.....#',
    '#........#',
    '##########'
  ];

  const H = rawLevel.length;
  const W = rawLevel[0].length;

  let map = rawLevel.map(r => r.split(''));
  let player = null;
  let box = null;
  let goal = null;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = map[y][x];
      if (c === 'P') { player = {x,y}; map[y][x] = '.'; }
      if (c === 'B') { box    = {x,y}; map[y][x] = '.'; }
      if (c === 'G') { goal   = {x,y}; map[y][x] = '.'; }
    }
  }

  const start = {
    player: {...player},
    box: {...box}
  };

  function isWall(x,y) { return map[y][x] === '#'; }
  function inBounds(x,y) { return x>=0 && x<W && y>=0 && y<H; }

  function same(a,b){ return a.x===b.x && a.y===b.y; }

  function render(){
    gridEl.style.setProperty('--cols', W);
    gridEl.innerHTML = '';
    for (let y=0; y<H; y++){
      for (let x=0; x<W; x++){
        const d = document.createElement('div');
        d.className = 'tile floor';
        if (map[y][x] === '#') d.className = 'tile wall';
        if (goal && x===goal.x && y===goal.y) d.className = 'tile goal';
        if (box && x===box.x && y===box.y) d.className = 'tile box';
        if (player && x===player.x && y===player.y) d.className = 'tile player';
        gridEl.appendChild(d);
      }
    }
  }

  function setStatus(text, won=false){
    statusEl.textContent = text || '';
    statusEl.classList.toggle('won', !!won);
  }

  function tryMove(dx,dy){
    if (!player) return;
    const nx = player.x + dx;
    const ny = player.y + dy;
    if (!inBounds(nx,ny) || isWall(nx,ny)) return;

    // If moving into the box, attempt to push it
    if (box && nx === box.x && ny === box.y) {
      const bx2 = box.x + dx;
      const by2 = box.y + dy;
      if (!inBounds(bx2,by2) || isWall(bx2,by2)) return; // can't push into wall/outside
      if (player && bx2 === player.x && by2 === player.y) return; // shouldn't happen
      // Also can't push into another box (only one box in this mini-game)
      // Move box
      box = { x: bx2, y: by2 };
    }

    // Move player
    player = { x: nx, y: ny };

    // Check win
    if (goal && same(box, goal)) {
      setStatus('You win! 🎉', true);
      window.removeEventListener('keydown', onKey);
    }

    render();
  }

  function onKey(e){
    const key = e.key.toLowerCase();
    const map = {
      arrowup: [0,-1],    w: [0,-1],
      arrowdown: [0,1],   s: [0,1],
      arrowleft: [-1,0],  a: [-1,0],
      arrowright: [1,0],  d: [1,0]
    };
    if (key in map) {
      e.preventDefault();
      const [dx,dy] = map[key];
      tryMove(dx,dy);
    }
  }

  function reset(){
    player = {...start.player};
    box = {...start.box};
    setStatus('');
    window.removeEventListener('keydown', onKey);
    window.addEventListener('keydown', onKey);
    render();
  }

  resetBtn.addEventListener('click', reset);
  window.addEventListener('keydown', onKey);

  render();
})();

// Project a series of hill profiles, then connect adjacent samples into a wireframe.
(() => {
  const canvas = document.querySelector('.landscape canvas');
  const ctx = canvas.getContext('2d');
  const pi = Math.PI;
  const bell = (x, w) => Math.exp(-((x / w) ** 2));

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const pixel = Math.min(devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * pixel);
    canvas.height = Math.round(h * pixel);
    ctx.scale(pixel, pixel);
    const dark = document.documentElement.dataset.theme === 'dark';
    const mobile = innerWidth <= 680;
    const nx = Math.round(w / (mobile ? 4.7 : 7));
    const nz = mobile ? 55 : 92;
    let seed = 192;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const ink = dark ? '97,165,255' : '27,91,247';
    const rgb = (a) => 'rgba(' + ink + ',' + a + ')';
    function dot(x, y, r, color) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * pi);
      ctx.fillStyle = color;
      ctx.fill();
    }
    function profile(x, z) {
      const mid = .657 + .088 * Math.sin(7 * z - 1.22);
      const main = .459 * bell(x - mid, .132) * bell(z - .265, .224);
      const left = .23 * bell(x - .393 - .053 * Math.cos(10 * z), .149) * bell(z - .35, .21);
      const right = .316 * bell(x - 1.125 + .22 * z, .182) * bell(z - .56, .262);
      const front = .206 * bell(x - .494 + .073 * Math.sin(12 * z), .22) * bell(z - .74, .24);
      return .47 + .612 * z - main - left - right - front
        + .043 * Math.sin(17 * x + 6 * z) + .033 * Math.sin(23 * x - 8 * z);
    }
    function point(i, j) {
      const z = j / nz;
      const x = (i/nx - .6) * (.82 + .46 * z) + .6;
      const y = profile(x, z);
      return [x * w, (mobile ? y * .98 : y) * h];
    }
    // Faint dust above the ridgeline
    for (let n = 0; n < 290; n++) {
      const x = random(), y = random() * .82;
      dot(x*w,y*h,random() ** 3 * 1.6 + .4,rgb(random()*.43));
    }
    let last;
    for (let j = 0; j <= nz; j++) {
      const z = j / nz;
      const row = [];
      for (let i = -nx; i <= 2*nx; i++) row.push(point(i,j));
      if (last) {
        const fade = Math.min(1, .13 + 4.3*z, (1.04-z)*3.3);
        ctx.beginPath();
        for (const [x,y] of last) ctx.lineTo(x,y);
        for (let i=row.length-1; i>=0; i--) ctx.lineTo(...row[i]);
        ctx.closePath();
        ctx.fillStyle = dark ? '#101f3b' : '#f1f7ff';
        ctx.fill();
        const shade = bell(z-.405,.083) + .78*bell(z-.679,.066);
        const grad = ctx.createLinearGradient(0,0,0,h);
        grad.addColorStop(0,rgb(.01));
        grad.addColorStop(.28,rgb(.052 + shade*.36));
        grad.addColorStop(.62,rgb(.12 + shade*.27));
        grad.addColorStop(1,rgb(0));
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        for (let i=0; i<row.length; i++) {
          if (row[i][0] < -30 || row[i][0] > w+30) continue;
          ctx.moveTo(...last[i]); ctx.lineTo(...row[i]);
        }
        ctx.strokeStyle = rgb(.56 * fade);
        ctx.lineWidth = mobile ? .57 : .78;
        ctx.stroke();
        ctx.beginPath();
        for (const [x,y] of row) ctx.lineTo(x,y);
        ctx.strokeStyle = rgb(.83 * fade);
        ctx.lineWidth = j%6 === 1 ? 1.1 : .73;
        ctx.stroke();
        for (let i=nx; i<2*nx; i+=2) {
          const [x,y] = row[i];
          if (j%2 === 0) dot(x,y,(.53 + random()*1.32) * (mobile ? .73 : 1),rgb(.94*fade));
        }
      }
      last = row;
    }
    const mist = ctx.createLinearGradient(0,h*.69,0,h);
    mist.addColorStop(0, dark ? '#0e1a3100':'#f5f9ff00');
    mist.addColorStop(1, dark ? '#0e1a31':'#f5f9ff');
    ctx.fillStyle = mist;
    ctx.fillRect(0,h*.69,w,h*.31);

    // Signals projected from the surface onto a small network.
    const nodes = [[.278,.52],[.382,.303],[.488,.424],[.545,.178],[.66,.119],[.79,.34],[.902,.226],[1.025,.29]];
    function line(a,b,opacity,dashed=false) {
      ctx.beginPath();
      ctx.setLineDash(dashed ? [3,4]:[]);
      ctx.moveTo(a[0]*w,a[1]*h); ctx.lineTo(b[0]*w,b[1]*h);
      ctx.strokeStyle = rgb(opacity);
      ctx.lineWidth = .9;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    nodes.forEach(([x,y],i) => {
      if (i) line(nodes[i-1],nodes[i],.38);
      if (i>1) line(nodes[i-2],nodes[i],.2);
      line([x,y],[x,profile(x,.56)],.48,true);
    });
    nodes.forEach(([x,y],i) => {
      const r = (i%3 === 1 ? 4.5 : 3.3) * (mobile ? .72 : 1);
      dot(x*w,y*h,r*2.6,rgb(.12));
      dot(x*w,y*h,r+1.4,dark ? '#132344':'white');
      dot(x*w,y*h,r,rgb(1));
    });
  }
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, {attributes:true,attributeFilter:['data-theme']});
})();

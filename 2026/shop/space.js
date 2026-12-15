// The shop uses Nyades Lab's Gumroad shader, wordmark texture and orbital controls.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const page = document.documentElement;
  let entry;
  try {
    const saved = JSON.parse(sessionStorage.getItem('ny_shop_entry'));
    sessionStorage.removeItem('ny_shop_entry');
    if (saved && Date.now() - saved.at < 8000 && !reduced.matches) entry = saved;
  } catch {}
  if (entry) page.classList.add('entering');
  function reveal() {
    if (!page.classList.replace('entering', 'landing')) return;
    setTimeout(() => page.classList.remove('landing'), 1100);
  }
  // Keep the catalogue accessible even if WebGL or the texture is unavailable.
  const timeout = setTimeout(reveal, 1500);
  const pattern = new Image();
  pattern.src = 'nyades-row.png';
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  let bgCanvas;
  const layout = {
    holeSpeed: 1,
    rows: { speed: 2, order: 'down', directions: [1, 1, 1, -1, 1, -1] }
  };

  const orders = { down: [0, 1, 2, 3, 4, 5] };
  function easedTravel(phase) {
    const cycle = Math.floor(phase), f = phase - cycle;
    const t = clamp((f - 0.07) / 0.86, 0, 1);
    return cycle + t * t * (3 - 2 * t);
  }
  function rowOffsets(settings, phase) {
    const order = orders[settings.order];
    return settings.directions.map((direction, i) => {
      const delay = order.indexOf(i) / 6;
      return direction * 801.075 * (easedTravel(phase - delay) - easedTravel(-delay));
    });
  }

  const motion = {
    rowPhase: 0, t: 8.4, spin: 0, tilt: 0, spinV: 0, tiltV: 0,
    mx: 0, my: 0, vx: 0, vy: 0, ox: 0.12, oy: 0.17, pulse: 0, waves: [], dust: []
  };

  const sourceShader = `precision highp float;
uniform sampler2D Pattern; uniform vec3 RowA,RowB; uniform vec2 C,R,O,M;uniform vec3 Ev,Nv;uniform float Wv[8],Wa[8];uniform float T,S,U,P,Sp,Gk,Gp,Bz,ScY;uniform float K[24];uniform highp sampler2D Ht;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hs(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.1+7.;a*=.5;}return v;}
float st(vec2 uv,float sc,float thr,float sd,float tw,float rb,float rr){
 vec2 g=uv*sc,id=floor(g);
 float r=hs(id+sd);
 if(r<thr)return 0.;
 float hf=1.;vec4 hq=texture2D(Ht,(mod(id+sd*vec2(97.,61.),1024.)+.5)/1024.);
 if(hq.a>.5){float t0=(floor(hq.r*255.+.5)*256.+floor(hq.g*255.+.5))/50.,du=floor(hq.b*255.+.5)/32.,d=mod(T-t0,1310.72);
  if(d<.3)hf=1.;else if(d<du)hf=max(0.,1.-(d-.3)/.06);else{d-=du;hf=d<.06?d/.06*8.:(d<2.5?1.+7.*exp(-(d-.06)/.3):1.);}}
 float m=(r-thr)/(1.-thr);
 vec2 f=fract(g)-.5-(vec2(hs(id+sd+3.3),hs(id+sd+9.1))-.5)*.6;
 return (.2+m*m*1.7)*exp(-dot(f,f)/(rb+rr*m))*(.8+.2*sin(T*tw+r*50.))*hf;
}
vec2 wv(float rr,float an){
 vec2 s=vec2(0.);
 for(int i=0;i<8;i++){
  float ag=Wv[i];
  if(ag<0.)continue;
  float z=(rr-(.14+ag*.3))/(.05+.05*ag);
  float env=exp(-z*z)*exp(-ag*1.1);
  float arms=.5+.5*cos(rr*38.-3.*an-ag*9.);
  s.x+=env*(.3+.7*pow(arms,3.))*Wa[i];
  s.y+=exp(-ag*5.)*Wa[i];
 }
 return s;
}
const float RS=.0512;
vec2 dsk2(vec2 p,vec3 Ev,vec3 Nv,vec3 Uw){
 float b=length(p);float di=mix(K[0],.3,Gp),dO=max(mix(K[1],0.,Gp),.001);
 if(b>.8)return vec2(0.);
 float r0=sqrt(b*b+1.);
 vec3 e1=vec3(p,1.)/r0,t0=vec3(0.,0.,-1.)+e1/r0;
 vec3 e2=t0/max(length(t0),1e-5);
 float s1=dot(e1,Uw),s2=dot(e2,Uw);
 float u=1./r0,du=sqrt(max(1./(b*b+1e-6)-u*u+RS*u*u*u,0.));
 const float DP=.09;
 float cd=cos(DP),sd=sin(DP),c=1.,s=0.,f0=s1,sum=0.,ws=0.,w=1.;
 for(int i=0;i<72;i++){
  float a0=-u+1.5*RS*u*u;
  float un=u+du*DP+.5*a0*DP*DP;
  float a1=-un+1.5*RS*un*un;
  float dn_=du+.5*(a0+a1)*DP;
  float c2=c*cd-s*sd,sn=s*cd+c*sd;
  float f1=c2*s1+sn*s2;
  if(un>1./(RS*1.02))break;
  if(f0*f1<0.){
   float tt=f0/(f0-f1);
   float rq=1./mix(u,un,tt);
   if(rq>di&&rq<dO+.03){
    vec3 hp=rq*normalize(mix(c,c2,tt)*e1+mix(s,sn,tt)*e2);
    vec2 q=vec2(dot(hp,Ev),dot(hp,Nv));
    float aq=atan(q.y,q.x)-(T+Sp)*K[15]-K[16]*(.7/(rq+.1)-1.75);
    float dn0=.5*fb(vec2(cos(aq),sin(aq))*3.+rq*4.*K[8])+.5*fb(vec2(cos(aq),sin(aq))*6.+rq*11.*K[8]);float arm=.5+.5*cos(K[6]*aq+K[7]*rq);float dn=K[21]*dn0+K[5]*arm*arm*dn0;
    float r1=di+.04,rr=max(rq-r1,0.);float dk=smoothstep(di,r1,rq)*(exp(-rr*K[3])*.85+exp(-rr*2.)*K[22])*smoothstep(dO,dO*.4,rq)*(K[4]+1.5*dn)*pow(r1/max(rq,r1),K[20])*K[2]*(.35+K[9]*pow(smoothstep(-1.,1.,q.x/rq),1.5));
    sum+=dk*w;ws+=wv(rq,aq).x*w;w*=1.-.5*clamp(dk,0.,1.);
   }
  }
  u=un;du=dn_;c=c2;s=sn;f0=f1;
  if(du<0.&&u<.7)break;
 }
 return vec2(sum,ws);
}
float rowCoverage(vec2 pix,vec2 delta,float s2){
 vec2 wp=pix-delta*(158.*158.*s2/(dot(delta,delta)+75.*75.*s2));
 float rawRow=floor((wp.y+80.25)/97.05);
 float row=mod(mod(rawRow,6.)+6.,6.);
 float shift=row<.5?RowA.x:row<1.5?RowA.y:row<2.5?RowA.z:row<3.5?RowB.x:row<4.5?RowB.y:RowB.z;
 float origin=mod(row,2.)<.5?-78.417:345.972;
 vec2 tile=vec2((wp.x-origin-shift)/801.075,(wp.y+80.25)/97.05);
 return texture2D(Pattern,tile,-1.).r;
}
void main(){
 vec2 w=(gl_FragCoord.xy-C)/U;
 float rw=length(w)+1e-6;
 float rp=rw/S;
 vec2 p=w/rw*rp;
 float ml=length(M);vec2 md=ml>1e-4?M/ml:vec2(1.,0.),mn=vec2(-md.y,md.x);
 float u=dot(p,md),v=dot(p,mn);
 float r=length(p)+1e-4;
 vec3 Uw=cross(Ev,Nv);vec2 Uxy=Uw.xy/.35;if(length(Uxy)>1.)Uxy=normalize(Uxy);
 vec2 docSc=vec2(gl_FragCoord.x-.5*R.x,gl_FragCoord.y-R.y-ScY*Bz)/U;
 vec2 dd=w;
 float tE=K[19]*S;
 vec2 src=docSc-dd*tE*tE/(dot(dd,dd)+tE*tE*.05);
 float sv=st(src+O*.02,130.,.985,1.,2.,.012,.02)*.5+st(src+O*.05+7.,64.,.99,5.,3.,.006,.012)+st(src+O*.1+13.,30.,.995,9.,1.5,.003,.008)*1.2;
 float nb=smoothstep(.5,0.,abs(dot(src+O*.03,vec2(.5,-.85))+.05*sin(src.x*2.5)))*fb(src*2.2+O*.04+4.);
 vec3 col=vec3((sv+nb*.025)*K[17]);
 col*=smoothstep(.115,.14,r);
 if(rp<1.25){
  float a=atan(p.y,p.x);
  float up=.5+.5*dot(p,Uxy)/r;
  float hr=max(rw-.135*S,0.);
  float hl=K[12]*smoothstep(.125,.14,r)*(exp(-hr*K[13])*.9+exp(-hr*7.)*.12)*(.18+.82*pow(up,2.5)+.12*(1.-up))*(.75+.5*fb(vec2(cos(a),sin(a))*3.+r*12.-T*K[23]));
  vec2 dq=dsk2(p,Ev,Nv,Uw);
  float ring=exp(-pow((r-.132)*K[11]*Gk,2.))*K[10]+exp(-pow((r-.15)*90.*Gk,2.))*.12;
  vec2 wh=wv(r,a);
  float e=(hl*(1.+2.*wh.x)+dq.x*(1.+2.5*dq.y))*(1.+P*1.2)*(1.+ml*.6*smoothstep(0.,.25,u)*exp(-v*v*6.));
  vec3 hcol=mix(vec3(1.,.3,.05),vec3(1.,.88,.65),clamp(e*.8,0.,1.));
  col+=hcol*e*1.25+vec3(1.)*ring*(1.1+.9*wh.y+P*.8);
  col+=vec3(.55)*K[14]*(exp(-max(rw-.13*S,0.)*5.5)*.04+.006/(rw*rw+.05))*(1.+P*2.)*smoothstep(.125,.2,r);
 }
 col=1.-exp(-col*K[18]);
 col=vec3(dot(col,vec3(.3333)));
 vec2 pix=vec2(gl_FragCoord.x/Bz,(R.y-gl_FragCoord.y)/Bz+ScY);
 vec2 center=vec2(C.x/Bz,(R.y-C.y)/Bz+ScY);
 vec2 delta=pix-center;float s2=S*S, rr=length(delta);
 float mask=0.;
 vec2 pxStep=vec2(1./Bz);
 for(int sy=0;sy<3;sy++){
   for(int sx=0;sx<3;sx++){
     vec2 offset=(vec2(float(sx),float(sy))*.333-.333)*pxStep;
     mask+=rowCoverage(pix+offset,delta+offset,s2);
   }
 }
 mask*=.1111;
 float heroFade=.36*clamp((pix.y-center.y)*(pix.y-center.y)/42000.+.16,.16,1.);
 float bodyBlend=smoothstep(145.,475.,pix.y-center.y);
 float fade=mix(heroFade,.13,bodyBlend)*clamp((rr/S-101.)/69.,0.,1.);
 gl_FragColor=vec4(mix(col,vec3(1.),mask*fade),1.);
}`;

  function makeRenderer(pattern) {
    const gl = bgCanvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const program = gl.createProgram();
    function attach(type, source) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program, sh);
      gl.deleteShader(sh);
    }
    attach(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    attach(gl.FRAGMENT_SHADER, sourceShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = {};
    for (const name of 'C R O M Ev Nv Wv Wa T S U P Sp Gk Gp Bz ScY K Ht Pattern RowA RowB'.split(' ')) {
      u[name] = gl.getUniformLocation(program, name);
    }
    function texture(slot, fmt, w, h, bytes, filter) {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const param of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, param, filter);
      for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (bytes instanceof HTMLImageElement) gl.texImage2D(gl.TEXTURE_2D, 0, fmt, fmt, gl.UNSIGNED_BYTE, bytes);
      else gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, fmt, gl.UNSIGNED_BYTE, bytes);
    }
    texture(0, gl.RGBA, 1, 1, new Uint8Array(4), gl.NEAREST);
    gl.uniform1i(u.Ht, 0);
    texture(1, gl.LUMINANCE, pattern.width, pattern.height, pattern, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(u.Pattern, 1);
    gl.uniform1fv(u.K, new Float32Array([0.15, 0.72, 0.3, 5.5, 0.2, 0.45, 7.0, 14.0, 1.0, 1.3, 0.9, 130.0, 1.0, 22.0, 1.0, 1.75, 2.0, 1.0, 1.2, 0.17, 1.4, 0.75, 0.25, 0.3]));
    gl.uniform1f(u.Gk, 1);
    gl.uniform1f(u.Gp, 0);
    const ages = new Float32Array(8), amps = new Float32Array(8);
    return function draw(width, height, bz, scY, hole, m, rows) {
      const o = rowOffsets(rows, m.rowPhase);
      gl.uniform3f(u.RowA, o[0], o[1], o[2]);
      gl.uniform3f(u.RowB, o[3], o[4], o[5]);
      if (bgCanvas.width !== width || bgCanvas.height !== height) { bgCanvas.width = width; bgCanvas.height = height; }
      gl.viewport(0, 0, width, height);
      const { x, y } = hole;
      gl.uniform2f(u.C, x * bz, height - (y - scY) * bz);
      gl.uniform2f(u.R, width, height);
      gl.uniform1f(u.U, 745 * bz);
      gl.uniform1f(u.Bz, bz);
      gl.uniform1f(u.ScY, scY);
      gl.uniform1f(u.S, hole.size / 100);
      gl.uniform1f(u.T, m.t);
      gl.uniform1f(u.Sp, m.spin);
      gl.uniform1f(u.P, m.pulse);
      gl.uniform2f(u.O, m.ox, m.oy);
      gl.uniform2f(u.M, m.mx, m.my);
      const f = 11 * Math.PI / 180 + m.mx * 0.25, cf = Math.cos(f), sf = Math.sin(f);
      const r = 0.17 + 0.07 * m.my, c = Math.sqrt(Math.max(0, 1 - r * r)), ct = Math.cos(m.tilt), st = Math.sin(m.tilt);
      const nr = r * ct + c * st;
      gl.uniform3f(u.Ev, cf, sf, 0);
      gl.uniform3f(u.Nv, -sf * nr, cf * nr, -c * ct + r * st);
      ages.fill(-1);
      amps.fill(0);
      m.waves.forEach((v, i) => { ages[i] = m.t - v.start; amps[i] = v.amp; });
      gl.uniform1fv(u.Wv, ages);
      gl.uniform1fv(u.Wa, amps);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  function wave(m, amp) {
    if (m.waves.length >= 8) m.waves.shift();
    m.waves.push({ start: m.t, amp });
    m.pulse = Math.min(1, m.pulse + amp * 0.7);
  }

  function step(m, elapsed, mouse, turning, dims) {
    m.rowPhase = (m.rowPhase + elapsed * layout.rows.speed / 4) % 1;
    const dt = elapsed * layout.holeSpeed, hole = dims.hole;
    if (dt === 0) return;
    const dist = mouse ? Math.hypot(mouse.x - hole.x, mouse.y - hole.y) : 0, gain = 150 / (dist + 60);
    const tx = dist ? (mouse.x - hole.x) / dist * Math.min(1, gain) : 0;
    const ty = dist ? (hole.y - mouse.y) / dist * Math.min(1, gain) : 0;
    const n = Math.max(1, Math.ceil(dt * 60)), ff = dt * 60 / n;
    for (let i = 0; i < n; i++) {
      m.vx = (m.vx + (tx - m.mx) * 0.05 * ff) * Math.pow(0.78, ff); m.mx += m.vx * ff;
      m.vy = (m.vy + (ty - m.my) * 0.05 * ff) * Math.pow(0.78, ff); m.my += m.vy * ff;
    }
    m.t += dt;
    const ease = 1 - Math.pow(0.97, dt * 60);
    m.ox += ((mouse ? (mouse.x / dims.vw - 0.5) * 2 : 0) + Math.sin(m.t * 0.13) * 0.4 - m.ox) * ease;
    m.oy += ((mouse ? -(mouse.y / dims.vh - 0.5) * 2 : 0) + Math.cos(m.t * 0.11) * 0.3 - m.oy) * ease;
    if (!turning) { m.spin += m.spinV * dt; m.tilt += m.tiltV * dt; }
    m.spinV *= Math.pow(turning ? 0.02 : 0.35, dt);
    m.tiltV *= Math.pow(turning ? 0.02 : 0.25, dt);
    m.pulse *= Math.pow(0.4, dt);
    m.waves = m.waves.filter(w => m.t - w.start < 3.5);
    for (const p of m.dust) { p.u += dt * p.speed * 0.28 * (1 + 2.2 * p.u); if (p.u >= 1) wave(m, 0.12); }
    m.dust = m.dust.filter(p => p.u < 1);
  }

  function drawDust(g, m, hole) {
    const { x: hx, y: hy } = hole;
    g.save();
    g.strokeStyle = 'white';
    g.lineCap = 'round';
    for (const p of m.dust) {
      for (let j = 1; j <= 6; j++) {
        g.beginPath();
        for (let k = j - 1; k <= j; k++) {
          const u = Math.max(0, p.u - (6 - k) * 0.009), e = u * u * 0.6 + u * 0.4, angle = p.turn * 6 * e * e;
          const dx = (p.x - hx) * (1 - e), dy = (p.y - hy) * (1 - e);
          const x = hx + dx * Math.cos(angle) - dy * Math.sin(angle);
          const y = hy + dx * Math.sin(angle) + dy * Math.cos(angle);
          if (k === j) g.lineTo(x, y); else g.moveTo(x, y);
        }
        g.globalAlpha = (j / 6) * 0.8 * (1 - p.u * 0.85);
        g.lineWidth = 0.6 + j * 0.18;
        g.stroke();
      }
    }
    g.restore();
  }

  async function start() {
    bgCanvas = document.getElementById('space');
    const dust = document.getElementById('dust').getContext('2d');
    const orbit = document.getElementById('orbit');
    const dialog = document.querySelector('dialog');
    await pattern.decode();
    let draw = makeRenderer(pattern);
    if (!draw) return;

    let dims, scale, width, height, density, cursor, drag;
    let lastDust = 0, last = 0, frame = 0, dirty = false, started;
    // Keep the original video's center and apparent radius at every breakpoint.
    function measure() {
      const box = orbit.getBoundingClientRect();
      const w = innerWidth, h = innerHeight;
      scale = clamp(h * .24, 176, 272) / 500;
      width = Math.min(w < 720 ? 840 : 1920, Math.round(w * Math.min(devicePixelRatio, 1.15)));
      density = width / w;
      height = Math.round(h * density);
      dims = {
        vw: w / scale, vh: h / scale,
        hole: {
          x: (box.left + box.width / 2) / scale,
          y: (box.top + scrollY + box.height * .505) / scale,
          size: 100 * box.width * .176 / (.132 * 745 * scale)
        }
      };
      if (dust.canvas.width !== width || dust.canvas.height !== height) {
        dust.canvas.width = width;
        dust.canvas.height = height;
      }
    }

    // Continue the home page's orbit while the shop comes into view.
    function entryHole(now) {
      if (!entry || reduced.matches) return dims.hole;
      const t = clamp((now - started - 100) / 750, 0, 1);
      const k = t * t * (3 - 2 * t);
      const mix = (a,b) => a + (b-a)*k;
      const arc = Math.sin(Math.PI * t);
      const hole = {
        x: mix(entry.x * dims.vw, dims.hole.x),
        y: mix(entry.y * dims.vh, dims.hole.y) - arc * dims.vh * .085,
        size: mix(100 * entry.r / (.132 * 745 * scale), dims.hole.size) * (1 + .38 * arc)
      };
      if (t === 1) entry = null;
      return hole;
    }

    function paint(now) {
      frame = 0;
      if (document.hidden || dialog.open || orbit.disabled) return;
      const dt = last ? Math.min(.09, (now - last) / 1000) : 0;
      last = now;
      if (!reduced.matches) step(motion, dt, cursor, !!drag, dims);
      const hole = entryHole(now);
      draw(width, height, scale * density, scrollY / scale, hole, motion, layout.rows);
      if (dirty || motion.dust.length) {
        dust.setTransform(1, 0, 0, 1, 0, 0);
        dust.clearRect(0, 0, width, height);
        dirty = motion.dust.length > 0;
        if (dirty) {
          dust.setTransform(scale * density, 0, 0, scale * density, 0, -scrollY * density);
          drawDust(dust, motion, hole);
        }
      }
      if (!reduced.matches) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function point(e) {
      return { x: e.clientX / scale, y: (e.clientY + scrollY) / scale };
    }
    function pointerMove(e) {
      if (dialog.open || orbit.disabled || (e.pointerType === 'touch' && !drag)) return;
      const p = point(e);
      cursor = p;
      if (drag && drag.id === e.pointerId) {
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 10) moved = true;
        const unit = 745 * dims.hole.size / 100;
        const now = performance.now(), dt = Math.max(.008, (now - drag.stamp) / 1000);
        const ds = (p.x - drag.last.x) / (.3 * unit) / 1.75;
        const dtl = -(p.y - drag.last.y) / (unit * .45);
        motion.spin += ds;
        motion.tilt += dtl;
        motion.spinV += (clamp(ds / dt, -12, 12) - motion.spinV) * .4;
        motion.tiltV += (clamp(dtl / dt, -8, 8) - motion.tiltV) * .4;
        drag.last = p;
        drag.stamp = now;
        schedule();
      } else if (!reduced.matches && motion.t - lastDust > .085 && motion.dust.length < 30) {
        lastDust = motion.t;
        motion.dust.push({...p, u:0, speed:.7 + Math.random() * .6,
          turn:(Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .6)});
      }
    }
    function release(e) {
      if (!drag || drag.id !== e.pointerId) return;
      if (performance.now() - drag.stamp > 120 || reduced.matches) motion.spinV = motion.tiltV = 0;
      if (e.pointerType === 'touch') cursor = null;
      drag = null;
    }
    function pulse() {
      if (reduced.matches) motion.spin += .4;
      else wave(motion, .55);
      schedule();
    }

    let moved = false;
    window.addEventListener('pointermove', pointerMove, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => { cursor = null; });
    orbit.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      const p = point(e);
      moved = false;
      drag = {id:e.pointerId, start:p, last:p, stamp:performance.now()};
      motion.spinV = motion.tiltV = 0;
      orbit.setPointerCapture(e.pointerId);
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) orbit.addEventListener(type, release);
    orbit.addEventListener('click', e => { if (!moved || !e.detail) pulse(); });
    function resize() { measure(); schedule(); }
    new ResizeObserver(resize).observe(orbit);
    window.addEventListener('resize', resize, {passive:true});
    window.addEventListener('scroll', () => { cursor = null; schedule(); }, {passive:true});
    document.addEventListener('visibilitychange', () => { last = 0; schedule(); });
    dialog.addEventListener('close', schedule);
    reduced.addEventListener('change', () => {
      entry = null;
      motion.dust.length = 0;
      motion.waves.length = 0;
      motion.pulse = 0;
      schedule();
    });
    bgCanvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      orbit.disabled = true;
      dust.clearRect(0, 0, width, height);
    });
    bgCanvas.addEventListener('webglcontextrestored', () => {
      draw = makeRenderer(pattern);
      orbit.disabled = !draw;
      schedule();
    });
    if (!page.classList.contains('entering')) entry = null;
    if (entry) {
      motion.spin = entry.spin;
      motion.tilt = entry.tilt;
      wave(motion, .48);
    }
    measure();
    orbit.disabled = false;
    started = performance.now();
    paint(started);
  }
  document.addEventListener('DOMContentLoaded', () => {
    start().catch(error => console.warn('Using the orbit video', error))
      .finally(() => { clearTimeout(timeout); reveal(); });
  });
})();

const VERT="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",FRAG=`precision highp float;
uniform vec2 res,c,light,fitA,fitB; uniform float R,ring,bulge,iris,mixAB,hasA,hasB,page,scale,t,haze,glow;
uniform sampler2D A,B;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 ivory(vec3 n,vec3 L,float ao,vec2 q){float d=max(dot(n,L),0.);vec3 h=normalize(L+vec3(0,0,1));float s=pow(max(dot(n,h),0.),38.);vec3 base=mix(vec3(.84,.79,.85),vec3(.97,.957,.915),smoothstep(.15,.85,d))*(.93+.09*fbm(q*9.)-.05*fbm(q*46.));
  float rim=pow(1.-max(n.z,0.),2.)*max(dot(normalize(n.xy+1e-4),normalize(vec2(.8,-.35))),0.);vec3 c=base*(d*d*.46+d*.5+.11)*ao+vec3(1.,.98,.93)*s*.16*ao+vec3(.78,.63,.81)*rim*.42*ao;return c;}
vec4 pic(sampler2D T,vec2 q,vec2 fit,float on){vec2 u=q/fit*.5+.5;float e=smoothstep(0.,.004,u.x)*smoothstep(0.,.004,u.y)*smoothstep(0.,.004,1.-u.x)*smoothstep(0.,.004,1.-u.y);return texture2D(T,vec2(u.x,1.-u.y))*e*on;}
void main(){
  vec2 f=gl_FragCoord.xy,p=(f-c)/R;float r=length(p),px=1.5/R;vec3 L=normalize(vec3(light*1.1+vec2(-.35,.55),.85));vec4 o=vec4(0.);
  // the glass
  float in1=1.-smoothstep(1.-px,1.+px,r);
  if(in1>0.){
    vec3 n=vec3(p*mix(.12,.86,bulge),0.);n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));
    vec2 q=p/sqrt(max(1.-bulge*.88*r*r,.03));vec3 col;
    if(page<1.){vec4 a=pic(A,q,fitA,hasA),b=pic(B,q,fitB,hasB);vec4 m=mix(a,b,mixAB);float w=exp(-3.2*dot(p-vec2(-.15,.2),p-vec2(-.15,.2)));
      vec3 bg=vec3(.028,.024,.031)+vec3(.115,.105,.12)*w*(.7+.3*fbm(p*3.+t*.03));col=bg*(1.-m.a)+m.rgb*(1.-.55*r*r);}
    if(page>0.){vec2 u=q*R/(scale*res)+.5;float e=step(0.,u.x)*step(0.,u.y)*step(u.x,1.)*step(u.y,1.);   // the page itself (slot A), small and bent, flat and in its true place at the end
      float ca=bulge*.006*r;vec3 m=vec3(texture2D(A,vec2(u.x+ca,1.-u.y)).r,texture2D(A,vec2(u.x,1.-u.y)).g,texture2D(A,vec2(u.x-ca,1.-u.y)).b)*e;m=mix(m,m*(1.-.75*r*r),bulge);col=page<1.?mix(col,m,page):m;}
    // iris: nine blades that turn as they open
    float ap=iris*1.12;if(iris<.995){float N=6.2831853/9.,an=atan(p.y,p.x)+iris*1.5+r*.55,id=floor(an/N+.5),lo=an-id*N;float d=cos(lo)*r;float cut=smoothstep(ap-px*1.5,ap+px*1.5,d);
      float edge=exp(-pow((lo+N*.5)*r*16.,2.)),face=.5+.5*sin(id*2.399+1.);vec2 bd=vec2(cos(id*N-iris*1.5),sin(id*N-iris*1.5));float sh=.35+.65*max(dot(bd,normalize(L.xy+1e-3)),0.);
      vec3 blade=vec3(.085,.08,.09)*(.55+.5*face)*sh+vec3(.10,.09,.105)*pow(max(1.-abs(d-ap)*3.,0.),6.)+vec3(.78,.63,.81)*.16*exp(-pow((d-ap)*26.,2.));blade+=.05*sh*noise(vec2(lo*90.,r*4.));blade*=1.-.72*edge;blade*=.45+.75*smoothstep(1.,.35,r);
      col=mix(col*(1.-.4*(1.-iris)),blade,cut);}
    // light on the dome: a tall window, bent by the curve, and its faint twin below
    vec2 h=n.xy-light*.12;vec2 w1=(h-vec2(-.34,.46))*mat2(.92,-.39,.39,.92);float win=smoothstep(.27,.19,abs(w1.x))*smoothstep(.105,.045,abs(w1.y))*(1.-.5*smoothstep(.01,.0,abs(w1.x+.03)-.006));
    float low=smoothstep(.62,.8,length(h-vec2(.1,.16)))*smoothstep(.0,.5,dot(normalize(p+1e-4),normalize(vec2(.55,-.8))));
    col+=vec3(.97,.96,.93)*win*.34*bulge+vec3(.78,.63,.81)*low*.10*bulge;col+=vec3(.78,.63,.81)*pow(r,9.)*.13*bulge;col*=1.-smoothstep(.86,1.,r)*.72*bulge;o=vec4(col,1.);o*=in1;
  }
  // the ring: turned bone, a groove, its own shadow
  if(ring>0.){float k=(r-1.)/ring,on=smoothstep(-px/ring,px/ring,k)*(1.-smoothstep(1.-px/ring,1.+px/ring,k));
    if(on>0.){float s=k*2.-1.,g=smoothstep(.05,.0,abs(k-.27)),sl=sign(s)*pow(abs(s),2.2);sl+=(smoothstep(.19,.27,k)-smoothstep(.27,.35,k))*0.-g*.0;vec2 dir=p/max(r,1e-4);float bend=(k-.27)*g*9.;vec3 n=normalize(vec3(dir*(sl*1.35-bend)+vec2(noise(p*34.)-.5,noise(p*34.+9.)-.5)*.05,1.-.62*abs(sl)));
      float ao=smoothstep(-.02,.2,k)*(1.-.55*g)*(.55+.45*smoothstep(1.02,.8,k));vec3 col=ivory(n,L,ao,p);col*=.72+.28*smoothstep(-1.2,1.,dot(dir,normalize(L.xy+1e-3)));o=mix(o,vec4(col,1.),on);}
    float out1=smoothstep(1.+ring,1.+ring+px,r);vec2 sd=p+L.xy*vec2(.10,.10);float shd=exp(-pow(max(length(sd)-1.-ring*.9,0.)*7.,1.3))*.8*smoothstep(1.42,1.24,r);o=mix(o,vec4(0.,0.,0.,shd),out1*step(o.a,.999)*(1.-o.a));}
  // haze in the dark around it
  if(haze>0.){vec2 u=(f-.5*res)/res.y;float m=fbm(u*2.2+vec2(t*.018,-t*.011))*fbm(u*4.1-vec2(t*.02,0.)+3.);float cone=exp(-pow(length((f-c)/res.y*vec2(1.,.8)-L.xy*.16)*1.55,2.));vec3 a=vec3(.043,.039,.047)+vec3(.30,.275,.31)*m*cone*1.25+vec3(.78,.63,.81)*.055*exp(-pow(length(u-vec2(.75,.1))*1.5,2.))*(.6+m);
    a*=1.-.35*dot(u,u);a+=(hash(f+fract(t)*61.)-.5)*.018;o.rgb=o.rgb+a*haze*(1.-o.a);o.a=max(o.a,haze);}
  o.rgb+=vec3(.97,.95,.9)*glow*exp(-pow((r-1.-ring*.5)*5.,2.))*.35;gl_FragColor=o;}`;export class Glass{constructor(canvas){this.c=canvas;const g=this.g=canvas.getContext("webgl",{premultipliedAlpha:!0,alpha:!0,antialias:!1,powerPreference:"high-performance"});if(!g)return;const sh=(k,s)=>{const x=g.createShader(k);if(g.shaderSource(x,s),g.compileShader(x),!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x},p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VERT)),g.attachShader(p,sh(g.FRAGMENT_SHADER,FRAG)),g.linkProgram(p),g.useProgram(p),g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()),g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,"a");g.enableVertexAttribArray(a),g.vertexAttribPointer(a,2,g.FLOAT,!1,0,0),this.u={};for(const n of["res","c","light","fitA","fitB","R","ring","bulge","iris","mixAB","hasA","hasB","page","scale","t","haze","glow","A","B"])this.u[n]=g.getUniformLocation(p,n);this.s={cx:.5,cy:.5,R:.4,ring:.2,bulge:1,iris:1,mixAB:0,page:0,scale:1,haze:0,glow:0,light:[0,0]},this.tex=[this.empty(0),this.empty(1)],this.has=[0,0],this.ar=[1,1],this.zoom=[1,1],g.uniform1i(this.u.A,0),g.uniform1i(this.u.B,1)}empty(i){const g=this.g,t=g.createTexture();g.activeTexture(g.TEXTURE0+i),g.bindTexture(g.TEXTURE_2D,t),g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return t}set(i,src,zoom=1){const g=this.g;g&&(g.activeTexture(g.TEXTURE0+i),g.bindTexture(g.TEXTURE_2D,this.tex[i]),g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),src&&(g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src),this.ar[i]=(src.naturalWidth||src.width)/(src.naturalHeight||src.height)),this.has[i]=src?1:0,this.zoom[i]=zoom)}size(w,h,ratio=Math.min(devicePixelRatio||1,2)){const W=Math.round(w*ratio),H=Math.round(h*ratio);this.k=ratio,(this.c.width!==W||this.c.height!==H)&&(this.c.width=W,this.c.height=H)}draw(t){const g=this.g,s=this.s,u=this.u,k=this.k||1,c=this.c;if(g){g.viewport(0,0,c.width,c.height),g.uniform2f(u.res,c.width,c.height),g.uniform2f(u.c,s.cx*k,c.height-s.cy*k),g.uniform1f(u.R,s.R*k),g.uniform2f(u.light,s.light[0],-s.light[1]);for(const[i,n]of[[0,"fitA"],[1,"fitB"]]){const a=this.ar[i],z=this.zoom[i];g.uniform2f(u[n],(a>=1?1:a)*z,(a>=1?1/a:1)*z)}g.uniform1f(u.hasA,this.has[0]),g.uniform1f(u.hasB,this.has[1]),g.uniform1f(u.t,t%1e3);for(const n of["ring","bulge","iris","mixAB","page","scale","haze","glow"])g.uniform1f(u[n],s[n]);g.drawArrays(g.TRIANGLES,0,3)}}destroy(){this.g?.getExtension("WEBGL_lose_context")?.loseContext(),this.g=null}}

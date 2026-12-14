// Shape definitions (signed distance functions) shared by the page and the preview tool.
export const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*0.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export function ell(c,r,rx=0){
  const [cx,cy,cz]=c,[ax,ay,az]=r,cs=Math.cos(rx),sn=Math.sin(rx),m=Math.min(ax,ay,az);
  return (x,y,z)=>{let px=x-cx,py=y-cy,pz=z-cz;
    if(rx){const ty=py*cs+pz*sn,tz=-py*sn+pz*cs;py=ty;pz=tz}
    const a=px/ax,b=py/ay,d=pz/az,k0=Math.sqrt(a*a+b*b+d*d),k1=Math.sqrt(a*a/(ax*ax)+b*b/(ay*ay)+d*d/(az*az));
    return k1<1e-12?-m:k0*(k0-1)/k1};
}
export function sphere(c,r){const [cx,cy,cz]=c;return (x,y,z)=>Math.hypot(x-cx,y-cy,z-cz)-r}
export function rcone(a,b,r1,r2){
  const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l2=bx*bx+by*by+bz*bz,rr=r1-r2,a2=l2-rr*rr,il2=1/l2;
  return (x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];const yy=px*bx+py*by+pz*bz,zz=yy-l2;
    const qx=px*l2-bx*yy,qy=py*l2-by*yy,qz=pz*l2-bz*yy;const x2=qx*qx+qy*qy+qz*qz,y2=yy*yy*l2,z2=zz*zz*l2;
    const k=Math.sign(rr)*rr*rr*x2;
    if(Math.sign(zz)*a2*z2>k)return Math.sqrt(x2+z2)*il2-r2;
    if(Math.sign(yy)*a2*y2<k)return Math.sqrt(x2+y2)*il2-r1;
    return (Math.sqrt(x2*a2*il2)+yy*rr)*il2-r1};
}
export const sym=f=>(x,y,z)=>f(Math.abs(x),y,z);
export function U(...items){const f0=items[0][0],rest=items.slice(1);
  return (x,y,z)=>{let d=f0(x,y,z);for(const [f,k] of rest)d=smin(d,f(x,y,z),k);return d}}
const nrm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)};

/* surface nets: smooth mesh of the zero set of f inside bounds b */
export function surfaceNets(f,b,step){
  const [x0,y0,z0,x1,y1,z1]=b;
  const nx=Math.ceil((x1-x0)/step)+1,ny=Math.ceil((y1-y0)/step)+1,nz=Math.ceil((z1-z0)/step)+1;
  const G=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)G[I(i,j,k)]=f(x0+i*step,y0+j*step,z0+k*step);
  const cx=nx-1,cy=ny-1,cz=nz-1,C=(i,j,k)=>i+cx*(j+cy*k);
  const vid=new Int32Array(cx*cy*cz).fill(-1),pos=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const v=new Float32Array(8);
  for(let k=0;k<cz;k++)for(let j=0;j<cy;j++)for(let i=0;i<cx;i++){
    let neg=0;for(let c=0;c<8;c++){v[c]=G[I(i+(c&1),j+((c>>1)&1),k+((c>>2)&1))];if(v[c]<0)neg++}
    if(neg===0||neg===8)continue;
    let sx=0,sy=0,sz=0,n=0;
    for(const [a,bb] of E){const va=v[a],vb=v[bb];if((va<0)===(vb<0))continue;const t=va/(va-vb);
      sx+=(a&1)+t*((bb&1)-(a&1));sy+=((a>>1)&1)+t*(((bb>>1)&1)-((a>>1)&1));sz+=((a>>2)&1)+t*(((bb>>2)&1)-((a>>2)&1));n++}
    vid[C(i,j,k)]=pos.length/3;pos.push(x0+(i+sx/n)*step,y0+(j+sy/n)*step,z0+(k+sz/n)*step);
  }
  const idx=[];
  const quad=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;idx.push(a,b,c,a,c,d)};
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const s=G[I(i,j,k)]<0;
    if(i<cx&&j>0&&k>0&&j<cy&&k<cz&&s!==(G[I(i+1,j,k)]<0))quad(vid[C(i,j-1,k-1)],vid[C(i,j,k-1)],vid[C(i,j,k)],vid[C(i,j-1,k)]);
    if(j<cy&&i>0&&k>0&&i<cx&&k<cz&&s!==(G[I(i,j+1,k)]<0))quad(vid[C(i-1,j,k-1)],vid[C(i,j,k-1)],vid[C(i,j,k)],vid[C(i-1,j,k)]);
    if(k<cz&&i>0&&j>0&&i<cx&&j<cy&&s!==(G[I(i,j,k+1)]<0))quad(vid[C(i-1,j-1,k)],vid[C(i,j-1,k)],vid[C(i,j,k)],vid[C(i-1,j,k)]);
  }
  const P=new Float32Array(pos),N=new Float32Array(P.length),e=step*0.5;
  for(let q=0;q<P.length;q+=3){const x=P[q],y=P[q+1],z=P[q+2];
    let gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;N[q]=gx/l;N[q+1]=gy/l;N[q+2]=gz/l}
  for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2];
    const fx=uy*wz-uz*wy,fy=uz*wx-ux*wz,fz=ux*wy-uy*wx;
    if(fx*(N[a]+N[b]+N[c])+fy*(N[a+1]+N[b+1]+N[c+1])+fz*(N[a+2]+N[b+2]+N[c+2])<0){const tmp=idx[t+1];idx[t+1]=idx[t+2];idx[t+2]=tmp}}
  return {position:P,normal:N,index:P.length/3>65535?new Uint32Array(idx):new Uint16Array(idx)};
}
/* walk from o along d until the surface of f; returns the surface point */
export function surfacePoint(f,o,d,maxT=0.5){
  d=nrm(d);let lo=0,hi=0,t=0;const at=t=>f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);
  for(t=0;t<maxT;t+=0.002){if(at(t)>0){hi=t;lo=Math.max(0,t-0.002);break}}
  for(let i=0;i<24;i++){const m=(lo+hi)/2;if(at(m)>0)hi=m;else lo=m}
  return [o[0]+d[0]*hi,o[1]+d[1]*hi,o[2]+d[2]*hi];
}
export function placeEye(f,e){const d=nrm(e.d),s=surfacePoint(f,e.o,d);return {c:s.map((v,i)=>v-d[i]*e.r*e.inset),d,r:e.r}}

/* uniform scale of the head shape and everything placed on it */
export function headOf(S){const k=S.hs||1;if(k===1)return S;
  const sc=a=>a.map(v=>v*k),f=S.headShape.fn;
  return {...S,headShape:{fn:(x,y,z)=>k*f(x/k,y/k,z/k),b:sc(S.headShape.b),step:S.headShape.step*k},
    eye:{...S.eye,o:sc(S.eye.o),r:S.eye.r*k},nose:{...S.nose,o:sc(S.nose.o)},ears:S.ears&&[sc(S.ears[0]),sc(S.ears[1]),S.ears[2]*k,S.ears[3]*k]};
}
/* ======================= animals ======================= */
export const SHAPES={
  cat:{
    /* standing cat: level back carried on four legs. Sitting and lying are postures (see POSES in the page). */
    body:{b:[-0.21,0.09,-0.34,0.21,0.5,0.34],step:0.014,fn:U(
      [ell([0,0.266,0.1],[0.106,0.107,0.14])],
      [ell([0,0.27,-0.03],[0.1,0.096,0.17]),0.07],
      [ell([0,0.268,-0.165],[0.106,0.1,0.115]),0.07],
      [sym(ell([0.07,0.265,0.11],[0.058,0.085,0.075])),0.05],
      [sym(ell([0.078,0.25,-0.16],[0.06,0.085,0.085])),0.05],
      [rcone([0,0.3,0.16],[0,0.4,0.24],0.086,0.078),0.06])},
    /* front leg: shoulder, elbow tucked back at the chest line, forearm nearly upright.
       hind leg: hip, knee forward at the flank, hock (heel) carried high behind, long foot bone down to the toes */
    legs:[{n:'F',x:0.06,h:[0.27,0.118],k:[0.16,0.078],a:[0.055,0.112],r:[0.045,0.034,0.023],paw:[['c',[0.06,0.055,0.112],[0.06,0.03,0.126],0.027,0.024],['e',[0.06,0.026,0.136],[0.035,0.026,0.047]]]},
          {n:'H',x:0.088,h:[0.285,-0.165],k:[0.194,-0.123],m:[0.104,-0.186],a:[0.05,-0.176],r:[0.064,0.04,0.026,0.022],
           b1:[['c',[0.08,0.285,-0.165],[0.09,0.194,-0.123],0.066,0.042],['e',[0.084,0.245,-0.168],[0.05,0.07,0.066]]],
           paw:[['c',[0.088,0.05,-0.176],[0.088,0.03,-0.162],0.0265,0.024],['e',[0.088,0.026,-0.152],[0.035,0.026,0.047]]]}],legStep:0.006,
    neck:[0,0.35,0.2],head:[0,0.42,0.275],
    headShape:{b:[-0.19,-0.12,-0.16,0.19,0.17,0.17],step:0.0072,fn:U(
      [ell([0,0.03,-0.02],[0.135,0.115,0.12])],
      [sym(ell([0.06,-0.005,0.02],[0.078,0.066,0.07])),0.05],
      [rcone([0,0.03,0.06],[0,0.0,0.105],0.038,0.026),0.04],
      [ell([0,-0.028,0.085],[0.042,0.032,0.04]),0.03],
      [sym(ell([0.024,-0.034,0.098],[0.033,0.028,0.031])),0.022],
      [ell([0,-0.06,0.075],[0.028,0.02,0.028]),0.03])},
    eye:{o:[0.034,0.026,0],d:[0.22,0.06,1],r:0.029,inset:0.78},
    nose:{o:[0,0,0.05],d:[0,0.1,1]},
    ears:[[0.064,0.095,-0.025],[0.112,0.205,-0.035],0.045,0.006],
  },
  corgi:{
    body:{b:[-0.26,-0.006,-0.53,0.26,0.66,0.5],step:0.014,fn:U(
      [ell([0,0.27,-0.04],[0.18,0.155,0.33])],
      [ell([0,0.25,0.2],[0.17,0.195,0.19]),0.1],
      [ell([0,0.29,-0.29],[0.18,0.165,0.18]),0.1],
      [ell([0,0.31,0.0],[0.15,0.12,0.2]),0.08],
      [sym(ell([0.11,0.22,-0.29],[0.08,0.12,0.11])),0.06],
      [ell([0,0.3,0.24],[0.16,0.165,0.165]),0.09],
      [ell([0,0.33,0.3],[0.15,0.15,0.12]),0.07],
      [ell([0,0.37,-0.46],[0.05,0.045,0.05]),0.05])},
    legs:[{n:'F',x:0.087,h:[0.21,0.24],k:[0.12,0.245],a:[0.045,0.268],r:[0.05,0.044,0.034],paw:[['c',[0.088,0.045,0.268],[0.09,0.028,0.285],0.038,0.032],['e',[0.09,0.025,0.295],[0.045,0.025,0.058]]]},
          {n:'H',x:0.103,h:[0.22,-0.29],k:[0.13,-0.335],a:[0.045,-0.302],r:[0.05,0.046,0.032],paw:[['c',[0.1,0.045,-0.302],[0.1,0.028,-0.29],0.036,0.03],['e',[0.1,0.025,-0.28],[0.044,0.025,0.055]]]}],legStep:0.007,
    nk:{o:[0.3,0.24],share:0.6,step:0.009,ball:0.176,parts:[['c',[0,0.3,0.24],[0,0.49,0.38],0.155,0.125]]},
    neck:[0,0.46,0.37],head:[0,0.6,0.44],hs:1.25,
    headShape:{b:[-0.18,-0.13,-0.16,0.18,0.16,0.28],step:0.0062,fn:U(
      [ell([0,0.032,-0.02],[0.138,0.1,0.118])],
      [sym(ell([0.072,-0.004,-0.002],[0.068,0.064,0.068])),0.045],
      [sym(ell([0.045,-0.04,0.04],[0.045,0.04,0.05])),0.04],
      [ell([0,0.012,0.075],[0.048,0.048,0.08]),0.05],
      [rcone([0,-0.012,0.075],[0,-0.03,0.2],0.054,0.032),0.045],
      [rcone([0,-0.06,0.075],[0,-0.064,0.17],0.031,0.02),0.02])},
    eye:{o:[0.04,0.034,0.03],d:[0.55,0.12,0.83],r:0.0205,inset:0.66},
    nose:{o:[0,-0.02,0.12],d:[0,0.12,1]},
    ears:[[0.072,0.085,-0.045],[0.19,0.235,-0.065],0.06,0.008],
  },
  rabbit:{
    body:{b:[-0.24,-0.006,-0.3,0.24,0.34,0.27],step:0.0095,fn:U(
      [ell([0,0.16,-0.05],[0.165,0.155,0.21])],
      [sym(ell([0.08,0.12,-0.1],[0.1,0.1,0.13])),0.07],
      [ell([0,0.14,0.085],[0.125,0.125,0.115]),0.08])},
    legs:[{n:'F',x:0.049,h:[0.13,0.125],k:[0.08,0.136],a:[0.035,0.168],r:[0.03,0.027,0.019],paw:[['c',[0.05,0.035,0.168],[0.05,0.022,0.18],0.023,0.02],['e',[0.05,0.02,0.19],[0.026,0.02,0.05]]]},
          {n:'H',x:0.11,h:[0.1,-0.08],k:[0.03,-0.11],a:[0.024,0.07],r:[0.04,0.028,0.026],b2:[['c',[0.112,0.03,-0.11],[0.115,0.026,-0.07],0.028,0.026],['e',[0.115,0.024,-0.02],[0.033,0.024,0.1]]]}],legStep:0.005,
    neck:[0,0.22,0.12],head:[0,0.27,0.17],hs:1.12,
    headShape:{b:[-0.15,-0.11,-0.11,0.15,0.11,0.17],step:0.0058,fn:U(
      [ell([0,0.002,0.015],[0.094,0.088,0.106])],
      [sym(ell([0.046,-0.035,0.065],[0.058,0.052,0.058])),0.04],
      [ell([0,-0.03,0.11],[0.042,0.034,0.04]),0.03],
      [sym(ell([0.013,-0.037,0.116],[0.019,0.016,0.017])),0.012],
      [ell([0,-0.07,0.085],[0.03,0.02,0.03]),0.03])},
    eye:{o:[0.035,0.026,0.035],d:[0.93,0.14,0.42],r:0.0215,inset:0.6},
    nose:{o:[0,-0.02,0.08],d:[0,0.3,1]},
    ears:[[0.032,0.07,-0.01],[0.075,0.28,-0.08],0.035,0.02],
  },
  sparrow:{
    body:{b:[-0.09,-0.004,-0.13,0.09,0.16,0.12],step:0.0045,fn:U(
      [ell([0,0.075,0],[0.06,0.066,0.088],-0.45)],
      [ell([0,0.062,0.022],[0.057,0.055,0.06]),0.03],
      [ell([0,0.115,0.035],[0.042,0.04,0.04]),0.03])},
    neck:[0,0.14,0.047],head:[0,0.14,0.047],
    headShape:{b:[-0.07,-0.06,-0.06,0.07,0.065,0.075],step:0.003,fn:U(
      [ell([0,0.006,0.004],[0.048,0.046,0.05])],
      [sym(ell([0.022,-0.012,0.02],[0.03,0.028,0.03])),0.015])},
    eye:{o:[0.02,0.012,0.02],d:[1,0.08,0.75],r:0.0078,inset:0.55},
    nose:{o:[0,-0.002,0.02],d:[0,0,1]},
  },
  conure:{
    body:{b:[-0.08,-0.01,-0.09,0.08,0.18,0.09],step:0.004,fn:U(
      [ell([0,0.075,-0.004],[0.041,0.066,0.043],0.32)],
      [ell([0,0.07,0.02],[0.037,0.05,0.033]),0.03],
      [ell([0,0.13,0.022],[0.031,0.032,0.03]),0.035],
      [ell([0,0.025,-0.025],[0.03,0.022,0.028]),0.03])},
    neck:[0,0.15,0.026],head:[0,0.168,0.03],
    headShape:{b:[-0.055,-0.055,-0.055,0.055,0.055,0.06],step:0.0026,fn:U(
      [ell([0,0.004,-0.004],[0.028,0.03,0.036],0.0)],
      [ell([0,0.002,0.016],[0.022,0.026,0.024]),0.016],
      [ell([0,-0.016,0.002],[0.023,0.018,0.028]),0.02],
      [sym(ell([0.012,-0.004,0.012],[0.015,0.019,0.02])),0.014])},
    eye:{o:[0.012,0.008,0.014],d:[1,0.08,0.36],r:0.0064,inset:0.5},
    nose:{o:[0,0.0,0.02],d:[0,0.05,1]},
  },
};

// A football is a truncated icosahedron. Project its panels onto a sphere for
// the rounded match-ball surface; all geometry is precomputed once.
export type Vec3 = readonly [number, number, number];
export type BallPanel = { kind: 'pentagon' | 'hexagon'; vertices: Vec3[]; outline: Vec3[]; normal: Vec3 };
const dot = (a: Vec3, b: Vec3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a: Vec3,b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix = (a: Vec3,b: Vec3,t: number): Vec3 => [a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t];
export const unit = (a: Vec3): Vec3 => {
  const length=Math.hypot(...a);
  return [a[0]/length,a[1]/length,a[2]/length];
};
const phi=(1+Math.sqrt(5))/2;
const verts: Vec3[]=[];
for(const a of [-1,1]) for(const b of [-1,1]) {
  verts.push([0,a,b*phi],[a,b*phi,0],[b*phi,0,a]);
}
const adjacent=verts.map(v=>verts.flatMap((w,i)=>Math.abs(Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])-2)<1e-6?[i]:[]));
const cut=(a: number,b: number): Vec3=>unit(mix(verts[a],verts[b],1/3));

function panel(kind: BallPanel['kind'],vertices: Vec3[]): BallPanel {
  const normal=unit(vertices.reduce<Vec3>((sum,p)=>[sum[0]+p[0],sum[1]+p[1],sum[2]+p[2]],[0,0,0]));
  const outline=vertices.flatMap((v,i)=>
    Array.from({length:8},(_,j)=>unit(mix(v,vertices[(i+1)%vertices.length],j/8))),
  );
  return {kind,vertices,outline,normal};
}
const pentagons=verts.map((v,i)=>{
  const axis=unit(v);
  const u=unit(cross(axis,Math.abs(axis[1])>.8?[1,0,0]:[0,1,0]));
  const w=cross(axis,u);
  const ordered=[...adjacent[i]].sort((a,b)=>Math.atan2(dot(verts[a],w),dot(verts[a],u))-Math.atan2(dot(verts[b],w),dot(verts[b],u)));
  return panel('pentagon',ordered.map(j=>cut(i,j)));
});
const hexagons: BallPanel[]=[];
for(let a=0;a<verts.length;a++) for(const b of adjacent[a]) {
  if(b<=a) continue;
  for(const c of adjacent[b]) if(c>b&&adjacent[a].includes(c)) {
    hexagons.push(panel('hexagon',[cut(a,b),cut(b,a),cut(b,c),cut(c,b),cut(c,a),cut(a,c)]));
  }
}
export const ballPanels: readonly BallPanel[]=[...pentagons,...hexagons];

export function rotate(v: Vec3,yaw: number,pitch: number): Vec3 {
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const x=v[0]*cy+v[2]*sy,z=-v[0]*sy+v[2]*cy;
  return [x,v[1]*cp-z*sp,v[1]*sp+z*cp];
}

// Clip each curved panel to the visible hemisphere before projecting it.
export function visibleOutline(vertices: readonly Vec3[]): Vec3[] {
  const result: Vec3[]=[];
  for(let i=0;i<vertices.length;i++) {
    const a=vertices[(i+vertices.length-1)%vertices.length],b=vertices[i];
    if((a[2]>=0)!==(b[2]>=0)) {
      const p=mix(a,b,a[2]/(a[2]-b[2]));
      result.push(unit([p[0],p[1],0]));
    }
    if(b[2]>=0) result.push(b);
  }
  return result;
}

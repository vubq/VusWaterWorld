"""Exercise real GLB loading in an isolated copy without touching any artist files or saves."""

import json
import re
from os import environ
from pathlib import Path
from shutil import copytree, ignore_patterns
import struct
from subprocess import Popen, PIPE, run
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def triangle(groups=0):
    vertices = struct.pack("<9f", -0.25, 0, 0, 0.25, 0, 0, 0, 0.75, 0)
    descriptor = {
        "asset": {"version": "2.0"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}],
        "buffers": [{"byteLength": len(vertices)}],
        "bufferViews": [{"buffer": 0, "byteLength": len(vertices)}],
        "accessors": [
            {
                "bufferView": 0,
                "componentType": 5126,
                "count": 3,
                "type": "VEC3",
                "min": [-0.25, 0, 0],
                "max": [0.25, 0.75, 0],
            }
        ],
    }
    if groups:
        descriptor["scenes"][0]["nodes"] = list(range(groups))
        descriptor["nodes"] = [{"mesh": 0, "name": f"Part{i}"} for i in range(groups)]
    data = json.dumps(descriptor).encode()
    data += b" " * (-len(data) % 4)
    chunks = struct.pack("<I4s", len(data), b"JSON") + data
    chunks += struct.pack("<I4s", len(vertices), b"BIN\0") + vertices
    return struct.pack("<4sII", b"glTF", 2, 12 + len(chunks)) + chunks


def check_deck(browser, url):
    # Exercise built-in geometry before loading any custom GLB in the game.
    page = browser.new_page()
    page.route(
        "**/deck-test",
        lambda route: route.fulfill(content_type="text/html", body="<html></html>"),
    )
    page.goto(url + "/deck-test")
    # Compare the authored meshes after scaling with Rust's contact bounds.
    scoop = (ROOT / "crates/simulation/src/scoop.rs").read_text()
    radii = re.search(r"const RADIUS: [^=]+=[^[]*\[([^]]+)\]", scoop).group(1)
    bounds = dict(
        radii=[int(n) for n in re.findall(r"\d+", radii)],
        span=int(re.search(r"const HALF_SPAN: i32 = (\d+)", scoop).group(1)),
        outer=int(re.search(r"const OUTER: i32 = (\d+)", scoop).group(1)),
    )
    page.evaluate("""async (contact) => {
        const {deckModels} = await import('/src/models/buildings/registry.ts')
        const {buildingIds} = await import('/src/models/library/catalog.ts')
        const {plans,segment,previewModel,siteGuides}=await import('/src/models/buildings/stages.ts')
        const {workSites}=await import('/src/scene/sites.ts')
        const Group=segment(0,0,1).constructor
        // Test the real rig, tool pivot and deck clearance on both shores. Render
        // updates must sample an absolute pose rather than integrate offsets.
        const {survivor}=await import('/src/models/characters/survivor.ts')
        const {crewMotion}=await import('/src/scene/crewMotion.ts')
        const {floatReach}=await import('/src/models/raft/floats.ts')
        const {driftModel}=await import('/src/models/props/drift.ts')
        const {board}=await import('/src/scene/boarding.ts')
        const {parcelModel}=await import('/src/models/props/parcel.ts')
        const models=Array.from({length:21},(_,i)=>driftModel(i))
        if(new Set(models.map(m=>m.name)).size!==21)throw Error('resource silhouettes')
        const netGeometry=segment(10,0,9,0,2).children[0].geometry
        netGeometry.computeBoundingBox()
        const bounds=netGeometry.boundingBox
        if(Math.round(bounds.max.x*100)!==contact.span || Math.round(-bounds.min.x*100)!==contact.span
            || Math.round(bounds.max.z*100)!==contact.outer)
            throw Error('rail net contact size differs from scaled mesh')
        // Clip each triangle edge at the outside of the timber float and lashings.
        // Long spars can cross the deck even with both ends in the clear.
        const {stationWork}=await import('/src/scene/stationWork.ts')
        const rim=.5+floatReach+.01
        for(const side of [-1,1]){
            const z=side*2
            const batch=deckModels([[10,0,z]])
            const net=batch.root.getObjectByName('buildings/scoop')
            const vertical=deckModels([[10,z,0]],[[z,0]])
            const end=vertical.root.getObjectByName('buildings/scoop')
            if(end.position.x!==z||end.position.z!==.5||end.rotation.y!==-Math.PI/2||
                end.scale.z!==-side||!end.userData.vertical||
                previewModel(10,z,0,true).scale.z!==-side||
                segment(10,0,6,z,0,true).scale.z!==-side)
                throw Error('end net faces the wrong edge')
            const built=net.children[0].geometry.attributes.position
            if(net.position.x!==.5||net.position.z!==z||net.scale.z!==side)
                throw Error('deployed net orientation')
            const ghost=previewModel(10,0,z)
            const errors=[]
            for(let part=0;part<9;part++){
                const piece=segment(10,part,part+1,0,z)
                const {drawRange:r,attributes:{position:p}}=piece.children[0].geometry
                if(ghost.scale.z!==side || piece.scale.z!==side)
                    throw Error('net preview or work site faces the wrong bank')
                for(const points of [p,built]){
                    const depth=i=>points.getZ(i)
                    let outer=0
                    for(let i=r.start;i<r.start+r.count;i++){
                        const j=i%3===2?i-2:i+1
                        const a=depth(i),b=depth(j),y=points.getY(i)
                        outer=Math.max(outer,a)
                        if((a<=rim && y<.0042) || ((a<rim)!==(b<rim) &&
                            y+(points.getY(j)-y)*(rim-a)/(b-a)<.0042)){
                            errors.push(plans['buildings/scoop'].parts[part].name)
                            break
                        }
                    }
                    if(part===4 && Math.round(outer*100)!==contact.outer)
                        throw Error('net float misplaced')
                }
            }
            const {buoyancy,wavePhases,floatOnWaves,freeboard}=await import('/src/terrain/ocean/waves.ts')
            const {followWaves}=await import('/src/scene/netMotion.ts')
            const {netTip,netFloatX,netFloatY}=await import('/src/models/buildings/scoop.ts')
            const sea=new Float32Array(4),raft=buoyancy(),base=new Group()
            const mesh=net.children[0],v=net.position.clone(),water=v.clone(),tilt={x:0,z:0}
            const surface=(x,z,gain)=>{
                let a=x,b=z
                for(let step=0;step<8;step++){
                    floatOnWaves(a,b,sea,water,tilt,gain)
                    a+=x-water.x
                    b+=z-water.z
                }
                return water.y
            }
            const start=segment(10,8,9,0,z).children[0].geometry.drawRange.start
            const weights=mesh.morphTargetInfluences
            if(!weights || weights.length!==2)throw Error('missing independent float motion')
            for(const gain of [0,.84,1.21]){
                for(let frame=0;frame<60;frame++){
                    wavePhases(frame*.41,sea,frame*.13)
                    const pose=raft.sample(sea,gain)
                    base.position.y=freeboard+pose.y
                    base.rotation.set(-pose.zSlope,0,pose.xSlope)
                    base.updateMatrix()
                    followWaves(base,net,.5,z,sea,gain)
                    followWaves(base,end,z,.5,sea,gain)
                    for(const [j,x] of [-netFloatX,netFloatX].entries()){
                        v.set(z+side*netTip,netFloatY+end.children[0].morphTargetInfluences[j],.5+x).applyMatrix4(base.matrix)
                        if(Math.abs(surface(v.x,v.z,gain)-v.y)>.025)
                            throw Error('end floats miss water')
                    }
                    for(const [j,x] of [-netFloatX,netFloatX].entries()){
                        v.set(.5+x,netFloatY+weights[j],z+side*netTip).applyMatrix4(base.matrix)
                        if(Math.abs(surface(v.x,v.z,gain)-v.y)>.025)
                            throw Error('foam float misses water')
                    }
                    let deepest=0
                    for(let i=start;i<built.count;i+=5){
                        mesh.getVertexPosition(i,v)
                        if(v.z<1.75||Math.abs(v.x)>.15)continue
                        v.set(.5+v.x,v.y,z+side*v.z).applyMatrix4(base.matrix)
                        deepest=Math.max(deepest,surface(v.x,v.z,gain)-v.y)
                    }
                    if(deepest<.08)throw Error('net pocket dry '+deepest)
                }
            }
            // The lowest possible swing must still keep long spars clear of the hull.
            weights.fill(-.32)
            for(let i=0;i<built.count;i++){
                const a=mesh.getVertexPosition(i,v).z,y=v.y
                const b=mesh.getVertexPosition(i%3===2?i-2:i+1,v).z
                if((a<=rim && y<.0042) || ((a<rim)!==(b<rim) &&
                    y+(v.y-y)*(rim-a)/(b-a)<.0042))throw Error('net flexes through hull '+i)
            }
            vertical.dispose()
            batch.dispose()
            const deck=new Group(), station=stationWork(deck)
            for(const item of models.keys()){
                station.sync({production:[],scoops:[{x:0,z,items:Array(4).fill({item})}]})
                const pieces=deck.children.at(-1).children
                if(pieces.length!==4)throw Error('missing net cargo')
                for(const [slot,piece] of pieces.entries()){
                    piece.updateWorldMatrix(true,false)
                    const p=piece.geometry.attributes.position,v=piece.position.clone()
                    for(let i=0;i<p.count;i++){
                        v.fromBufferAttribute(p,i).applyMatrix4(piece.matrixWorld)
                        if((v.z-z)*side<=rim || (v.z-z)*side>contact.outer/100){
                            errors.push('cargo '+item+' slot '+slot)
                            break
                        }
                    }
                }
            }
            if(errors.length)throw Error('rail net intersects raft or cargo out of bounds: '+errors)
        }
        models.forEach((m,k)=>{
            const v=m.geometry.attributes.position
            let radius=0
            for(let j=0;j<v.count;j++) radius=Math.max(radius,Math.hypot(v.getX(j),v.getZ(j)))
            if(Math.round(radius*100)!==contact.radii[k])throw Error('net radius differs for '+m.name)
        })
        const driftMaterial=models[0].material
        models.push(...[1,2,3,4].map(parcelModel))
        for (const [i,mesh] of models.entries()) {
          const geo=mesh.geometry
          geo.computeBoundingBox()
          const {min,max}=geo.boundingBox
          const vertices=geo.attributes.position
          for(let j=0;j<vertices.count;j++)
            if(Math.hypot(vertices.getX(j),vertices.getY(j),vertices.getZ(j))>.45)
              throw Error('exceeds rotating drift clearance '+mesh.name)
          const {normal,color,uv}=geo.attributes
          if(!geo.index||geo.index.count%3||geo.index.array.some(k=>k>=vertices.count)
            ||[vertices,normal,color,uv].some(a=>!a||a.count!==vertices.count||!a.array.every(Number.isFinite))
            ||mesh.material!==driftMaterial||mesh.material.flatShading||!mesh.material.map
            ||min.y>=0||max.y<=.04
            ||max.z-min.z>.92||max.x-min.x>.92||vertices.count>4800
            ||(i < 21 ? driftModel(i):parcelModel(i-20)).geometry!==geo) throw Error('bad drift geometry '+mesh.name)
        }
        // World-space terrain survives a zone boundary and leaves room for
        // the outermost salvage lane even on a deck extended on just one side.
        {
          const {ocean,bankSlots}=await import('/src/terrain/ocean/surface.ts')
          const {createVoyage}=await import('/src/scene/voyage.ts')
          const water=ocean([],floatReach)
          const upper=new Group(), lower=new Group()
          const passage=createVoyage(upper,lower,water)
          const patches=upper.children.length
          const geometries=new Set()
          const snapshot=(ticks,zone,elapsed,previous,next)=>({
            ticks,zone,voyage:{duration:960,elapsed,previous,next},buildings:[[0,0,-6],[0,0,2]]
          })
          if(patches!==bankSlots*4||lower.children.length!==patches)throw Error('unpaired banks')
          for(let zone=0;zone<5;zone++){
            let emerged=0,submerged=0
            for(let i=0;i<7;i++){
              passage.sync(snapshot(350+41*i,zone,337,zone,(zone+1)%5),true)
              passage.advance(0,0)
              upper.children.forEach((tree,j)=>{
                const floor=lower.children[j]
                if(tree.position.x!==floor.position.x||tree.position.z!==floor.position.z)
                  throw Error('seabed detached')
                if(floor.visible)submerged++
                for(const mesh of [tree,floor]){
                  if(!mesh.visible)continue
                  const g=mesh.geometry
                  if(!geometries.has(g)){
                    geometries.add(g)
                    const {position,normal,color,uv}=g.attributes
                    if(!g.index || !position.count || !g.boundingBox ||
                       g.index.count%3 || g.index.array.some(k=>k>=position.count) ||
                       [position,normal,color,uv].some(a=>!a||a.count!==position.count||!a.array.every(Number.isFinite)))
                      throw Error('invalid indexed coastal surface')
                    const below=mesh===floor
                    if(mesh.material.flatShading || !uv.array.every((x,i)=>i%2 || (x>=2)===below))
                      throw Error('bad seascape material or refraction flag')
                  }
                  if(mesh.castShadow||mesh.receiveShadow)throw Error('terrain in cached raft shadow')
                }
                if(!tree.visible) return
                emerged++
                const z=tree.position.z, v=tree.geometry.attributes.position
                const a=tree.rotation.y, sin=Math.sin(a), cos=Math.cos(a)
                for(let k=0;k<v.count;k++){
                  const edge=z+tree.scale.x*(cos*v.getZ(k)-sin*v.getX(k))
                  if(Math.sign(z)*edge<(z<0?6:2)+3.44)throw Error('scenery in drift lane '+zone)
                }
              })
            }
            if(!submerged || Boolean(emerged)!==(zone!==0))throw Error('zone detail '+zone)
          }
          if(geometries.size>27)throw Error('geometry allocated while drifting')
          passage.sync(snapshot(959,1,959,0,2),true)
          passage.advance(0,0)
          const before=upper.children.map(m=>({x:m.position.x,geometry:m.geometry}))
          passage.sync(snapshot(960,2,0,1,3),false)
          passage.advance(1,1)
          upper.children.forEach((m,i)=>{
            if(!m.visible||Math.abs(m.position.x)>18)return
            if(m.geometry!==before[i].geometry||Math.abs(m.position.x-before[i].x)>1)
              throw Error('patch popped at crossing')
          })
          const frozen=upper.children.map(m=>m.position.clone())
          passage.advance(2,0)
          if(upper.children.some((m,i)=>!m.position.equals(frozen[i])))throw Error('drift while paused')
          // Simulate tick responses arriving 150 ms late and check that a
          // frame never stalls, including across the 256-cell texture wrap.
          let t=2
          for(const speed of [1,2,3]) {
            const first=655
            passage.sync(snapshot(first,1,300,0,2),true)
            const start=passage.distance
            for(let i=1;i<=240;i++){
              const elapsed=Math.max(0,Math.floor((i/60-.15)*speed))
              passage.sync(snapshot(first+elapsed,1,300+elapsed,0,2),false)
              const before=passage.distance
              t+=1/60
              passage.advance(t,speed)
              const dx=passage.distance-before
              if(!(dx>.004*speed && dx<.009*speed))throw Error('uneven drift '+dx)
              const wrapped=water.uniforms.passage.value
              if(wrapped<0||wrapped>=256)throw Error('unbounded travel')
            }
            if(Math.abs(passage.distance-start-4*speed*.39)>.22)throw Error('wrong travel rate')
            const stopped=passage.distance
            for(let i=0;i<100;i++)passage.advance(t+=1/60,0)
            if(passage.distance!==stopped||water.uniforms.headway.value>.01)throw Error('wake while paused')
          }
        }
        // Six rotating planks on each side, at the smallest server spacing,
        // including the displacement between ticks under the strongest waves.
        const {createDrifts}=await import('/src/scene/drift.ts')
        const {wavePhases,waves}=await import('/src/terrain/ocean/waves.ts')
        const phases=new Float32Array(waves.length)
        // Incoming supplies must be outside the actual camera on their first
        // frame, even with a late response, then reach the correct point on water.
        const {createViewport}=await import('/src/render/viewport.ts')
        const {createPicker}=await import('/src/input/picking.ts')
        const viewport=(w,h)=>{
          const view=createViewport({domElement:{clientWidth:w,clientHeight:h},
            setPixelRatio(){},setSize(){}},()=>{},()=>{})
          return view
        }
        {
          const {ocean}=await import('/src/terrain/ocean/surface.ts')
          const {createVoyage}=await import('/src/scene/voyage.ts')
          for(const speed of [1,2,3]){
            const stream=createDrifts(new Group(),viewport(1280,800).camera)
            const sea=createVoyage(new Group(),new Group(),ocean([],floatReach))
            const g={ticks:100,zone:0,buildings:[],voyage:{elapsed:100,duration:960,previous:0,next:1},
              drift:[0,...Array(11).fill(1000)],objects:[{id:27,x:-550,z:324,speed:32,goods:[1]},...Array(11).fill({id:22,goods:[0]})]}
            const sync=reset=>{sea.sync(g,reset);stream.sync(g,reset)}
            sync(true)
            let last=-5.5,peak=0,stops=0,rewinds=0
            let ack=100
            for(let frame=1;frame<=720;frame++){
              const t=frame/60
              // Uneven polling and one delayed reply with a three-tick catch-up.
              if(frame%12===0){
                const lag=frame>=240&&frame<300?1.05:(frame%48===0?.26:.06)
                const next=Math.min(ack+3,100+Math.floor((t-lag)*speed))
                if(next>ack){
                  g.ticks=ack=next
                  g.objects[0].x=-550+(ack-100)*32
                  sync(false)
                }
              }
              sea.advance(t,speed)
              stream.animate(t,phases,0,sea.visualTick)
              const x=stream.targets[0].position.x
              if(frame>135){
                const ratio=(x-last)*60/(.32*speed)
                peak=Math.max(peak,ratio)
                if(ratio<.05)stops++
                if(ratio<-.01)rewinds++
              }
              last=x
            }
            if(peak>1.6||stops||rewinds)throw Error('jerky drift '+[speed,peak,stops,rewinds])
            // A change of heading and a late reply while paused must not
            // move the model until presentation time advances again.
            const obj=stream.targets[0],before=obj.position.clone()
            g.ticks+=3
            g.objects[0].z+=81
            sync(false)
            const at=sea.visualTick
            stream.animate(12,phases,0,at)
            if(!obj.position.equals(before))throw Error('paused motion jumped')
            let prev=before
            for(let i=1;i<=360;i++){
              stream.animate(12+i/60,phases,0,at+i/60)
              if(obj.position.distanceTo(prev)>.01)throw Error('jump on turn')
              prev=obj.position.clone()
            }
            if(Math.abs(obj.position.z-(4.05+.27*(at+6-g.ticks-1)))>.003)
              throw Error('missed new course')
          }
        }
        for(const [w,h] of [[1440,900],[390,844],[844,390]]){
          const view=viewport(w,h),camera=view.camera
          const group=new Group(),test=createDrifts(group,camera),obj=test.targets[0]
          const picker=createPicker(view,{mode:-1,pickables:new Group(),sites:{root:new Group()}},[],test.targets)
          const picked=()=>{
            const c=obj.position.clone()
            c.y+=.119*.8
            c.project(camera)
            return picker((1+c.x)*w/2,(1-c.y)*h/2)
          }
          for(const zoom of [.56,1,2.35]){
            view.changeZoom(.001);view.changeZoom(zoom/.56)
            for(let angle=0;angle<8;angle++){
              view.turn(Math.PI/4)
              const dx=32,dz=angle%2?8:-8
              const f={slot:0,id:42,x:-700,z:45,dx,dz,item:angle%2?null:0,parcel:angle%2?1:0,at:324}
              const g={ticks:100,drift:Array(12).fill(1000),objects:Array.from({length:12},()=>({id:25,goods:[0]}))}
              g.drift[0]=324
              test.sync(g,true,[f])
              const step=t=>test.animate(t,phases,0,t)
              const offshore=()=>group.children.find(o=>o.visible&&o.userData.outOfReach)
              step(100)
              if(offshore()||obj.visible)throw Error('arrival in frame '+[w,h,zoom,angle])
              let piece
              for(let frame=0;frame<=448;frame++){
                const t=100+frame/2
                step(t)
                const x=(f.x+dx*(t-f.at))/100,z=(f.z+dz*(t-f.at))/100
                const ship=offshore()
                if(obj.visible) throw Error('early pickup')
                if(ship) {
                  const p=ship.position
                  if(p.y!==0||Math.hypot(p.x-x,p.z-z)>.0001)
                    throw Error('speed changed with zoom or rotation')
                  piece=ship.children[0]
                } else {
                  const c=obj.position.clone().set(x,0,z).project(camera)
                  if(Math.max(Math.abs(c.x),Math.abs(c.y))<1)throw Error('missing approach')
                }
              }
              view.turn(.5);view.changeZoom(1.1);step(324)
              piece=offshore()?.children[0]??piece
              g.ticks=324;g.objects[0]={...f,x:f.x+dx,z:f.z+dz,goods:[1],speed:32}
              test.sync(g,false);step(324)
              if((piece&&obj.children[0]!==piece)||Math.hypot(obj.position.x+7,obj.position.z-.45)>.001)
                throw Error('handoff snapped')
              step(325)
              if(picked()?.slot!==0||obj.position.y!==0)throw Error('active item not selectable')
              view.turn(-.5)
            }
          }
        }
        const wide=viewport(1600,900)
        wide.changeZoom(.56)
        // All 12 places can be busy on a wide raft. A revised admission
        // time must not snap a visible approach backwards or spin the mesh.
        {
          const sea=new Group(),stream=createDrifts(sea,wide.camera)
          const g={ticks:100,drift:Array(12).fill(105),objects:Array.from({length:12},()=>({id:22,goods:[0]}))}
          const a={slot:1,id:42,x:-700,z:45,dx:32,dz:7,item:0,parcel:0,at:105}
          stream.sync(g,true,[a]);stream.animate(0,phases,0,100)
          const obj=sea.children.find(o=>o.visible&&o.userData.outOfReach)
          const p=obj.position.clone(),rot=obj.rotation.y
          g.ticks++
          stream.sync(g,false,[{...a,at:106,slot:2,dz:6}]);stream.animate(0,phases,0,100)
          if(obj.position.distanceTo(p)>.0001||rot!==obj.rotation.y)throw Error('reassigned slot jerk')
          stream.animate(0,phases,0,101)
          if(obj.position.x<p.x||obj.position.x>p.x+.321)throw Error('late entry speed')
        }
        // Three arrivals on an extended raft. Rust separates #52 upstream
        // while #51 and #53 enter normally. Preserve the meshes and lateral
        // spacing across both hand-offs, even when priority changes.
        {
          const root=new Group(),s=createDrifts(root,wide.camera)
          const hints=[[-402,33,9],[-301,34,8],[-280,35,8]].map(([z,dx,dz],i)=>({
            slot:i,id:51+i,x:-700,z,dx,dz,at:i?144:143,item:i?2:0,parcel:0
          }))
          const g={ticks:142,drift:Array(12).fill(999),objects:Array(12).fill({id:0})}
          s.sync(g,true,hints)
          s.animate(0,phases,0,142)
          const pieces=root.children.filter(o=>o.visible).map(o=>o.children[0])
          if(pieces.length!==3)throw Error('missing crowded approach')
          const prev=pieces.map(m=>m.parent.position.clone())
          const samples=[
            [[-667,-393]],
            [[-634,-385],[-810,-301],[-665,-272]],
            [[-601,-377],[-776,-292],[-630,-264]]
          ]
          for(let frame=1;frame<240;frame++){
            if(frame%60===0){
              const positions=samples[frame/60-1]
              g.ticks++
              positions.forEach(([x,z],i)=>{
                g.drift[i]=0
                g.objects[i]={id:51+i,x,z,goods:i?[0,0,1]:[1],speed:32}
              })
              s.sync(g,false,hints.slice(positions.length))
            }
            s.animate(frame/60,phases,0,142+frame/60)
            pieces.forEach((mesh,i)=>{
              const pos=mesh.parent.position
              if(pos.distanceTo(prev[i])>.04)throw Error('contact pop at '+frame)
              prev[i].copy(pos)
            })
          }
        }
        const driftScene=new Group(),fleet=createDrifts(driftScene,wide.camera)
        const floats={ticks:0,drift:Array(12).fill(0),objects:models.map((_,i)=>({
          id:i+13,x:-275+110*(i>>1),z:i%2?-296:296,goods:[1]
        }))}
        fleet.sync(floats,true)
        for(let frame=0;frame<720;frame++){
          const t=frame/30
          if(frame%30===0){
            floats.ticks++
            for(const f of floats.objects)f.x+=32
            fleet.sync(floats,false)
          }
          wavePhases(t,phases)
          fleet.animate(t,phases,1.21,t+1)
          for(const [i,obj] of fleet.targets.entries()){
            const p=obj.position
            for(let j=0;j<i;j++){
              const q=fleet.targets[j].position
              if(!(Math.hypot(p.x-q.x,p.z-q.z)>.96)) throw Error('swell compressed drift at '+frame)
            }
          }
        }
        // Let the pressure from the wave test dissipate before measuring
        // the trailing velocity on flat water.
        for(let i=0;i<3;i++){
          floats.ticks++
          for(const f of floats.objects) f.x+=32
          fleet.sync(floats,false)
          fleet.animate(25+i,phases,0,26+i)
        }
        floats.objects[0].id+=100
        floats.objects[0].x-=145
        fleet.sync(floats,false)
        fleet.animate(28,phases,0,28)
        if(Math.abs(fleet.targets[0].position.x-floats.objects[0].x/100)>.001)
          throw Error('replacement interpolated from old object')
        // Passing supplies leave picking immediately and their mesh keeps
        // drifting with the voyage. A caught supply goes straight to the net.
        const missed=fleet.targets[2].children[0], caught=fleet.targets[3].children[0]
        const before=fleet.targets[2].position.x, beforeZ=fleet.targets[2].position.z
        floats.ticks=28
        // The row ahead keeps moving as well. Leave room to measure the free
        // trajectory, then verify that a later encounter cannot push a target.
        for(let i=4;i<12;i++)floats.objects[i].x+=32
        for(const i of [2,3]){
          floats.drift[i]=i===2?34:76
          Object.assign(floats.objects[i],{goods:[0],speed:i===2?32:0,x:floats.objects[i].x+24,z:floats.objects[i].z-20})
        }
        fleet.sync(floats,false)
        fleet.animate(28,phases,0,28)
        if(fleet.targets[2].visible || fleet.targets[3].visible || caught.parent.visible || !missed.parent.visible)
          throw Error('missed and collected items must leave picking, only missed items coast')
        fleet.animate(29,phases,0,29)
        const trailing=missed.parent.position.x
        if(Math.abs(trailing-before-.24)>.001||Math.abs(missed.parent.position.z-beforeZ+.20)>.001) throw Error('wrong trailing speed')
        fleet.animate(30,phases,0,29)
        if(missed.parent.position.x!==trailing) throw Error('drift while paused')
        fleet.animate(33,phases,0,33)
        if(!missed.parent.visible||missed.parent.position.y!==0) throw Error('missed item sank in view')
        floats.ticks=34
        Object.assign(floats.objects[2],{id:201,goods:[1],x:-690})
        fleet.sync(floats,false)
        fleet.animate(34,phases,0,34)
        if(!fleet.targets[2].visible || missed.parent===fleet.targets[2]||!missed.parent.visible ||
           Math.abs(fleet.targets[2].position.x+6.9)>.001) throw Error('slot not reused at bow')
        for(let j=35;missed.parent.visible&&j<200;j++){
          fleet.animate(j,phases,0,j)
          if(missed.parent.position.y!==0)throw Error('missed item submerged')
        }
        const last=missed.parent.position.clone().project(wide.camera)
        if(missed.parent.visible||missed.parent.parent||Math.max(Math.abs(last.x),Math.abs(last.y))<1)
          throw Error('departure was not retired beyond the edge')

        // The logical approach cell stays outside. Hide only when the actor
        // crosses a tent threshold, never on a break near the depot.
        for (const turned of [false,true]) for (const far of [false,true]) {
            const root=survivor(0).root, rig=crewMotion(0,root)
            const pos=far?[0,2]:[0,-1]
            if(turned)pos.reverse()
            const person={health:100,working:false,swimming:false,packages:0,target:null,
                returning:false,cargo:[],pos,water:[0,0],resting:false,sleeping_in:[0,0]}
            const game={people:[person],ticks:1,sites:[],buildings:[[11,0,0]],turned:turned?[[0,0]]:[],objects:[]}
            let t=0
            const frame=(speed=1)=>rig.animate(t+=1/60,speed,new Float32Array(4),1)
            rig.sync(structuredClone(game),true); frame()
            if(!root.visible)throw Error('awake character hidden at door')
            game.ticks++; person.resting=true; rig.sync(structuredClone(game),false)
            for(let i=0;i<20;i++)frame()
            if(!root.visible)throw Error('hidden before reaching door')
            const at=root.position.clone()
            frame(0)
            if(root.position.distanceTo(at)>1e-5)throw Error('sleep entry moved while paused')
            for(let i=0;i<50;i++)frame()
            if(root.visible||Math.abs(root.position[turned?'x':'z']-(far?1:0))>.02)
                throw Error('sleeping outside tent')
            rig.sync(structuredClone(game),true);frame()
            if(root.visible)throw Error('sleeper visible after reload')
            game.sites=[{kind:11,x:0,z:0,change:{from:[0,0]}}]
            rig.sync(structuredClone(game),false);frame()
            if(!root.visible)throw Error('resident stranded inside during refit')
            game.ticks++; person.sleeping_in=undefined
            rig.sync(structuredClone(game),true);frame()
            if(!root.visible)throw Error('temporary deck sleep hidden')
        }
        for(const end of [false,true]) for (const side of [-1,1]) for(const edge of [2,4]) {
            const actor=survivor(1),root=actor.root, deck=new Group()
            deck.add(root)
            deck.position.y=.222
            const rig=crewMotion(0,root)
            const p={health:100,working:false,swimming:false,packages:0,target:0,returning:false,job:0,
                     cargo:Array(12).fill(0),pos:[1,edge*side],water:[100,side*(100*edge+105)]}
            const game={people:[p],ticks:0,sites:[],buildings:edge===2?[]:[[0,1,3*side],[0,1,4*side]],
                        objects:[{x:100,z:side*(100*edge+137)}]}
            const axis=end?'x':'z'
            if(end){
                p.pos.reverse();p.water.reverse()
                game.buildings=game.buildings.map(([k,x,z])=>[k,z,x])
                game.objects[0]={x:game.objects[0].z,z:100}
            }
            let t=0
            const frame=(speed=1)=>{
                const m=rig.animate(t,speed,new Float32Array(4),1)
                actor.animate(t,m.motion,m.water,m.action)
                root.updateMatrixWorld(true)
                const net=root.getObjectByName('GatheringNet')
                const show=m.water>.55 && (p.target===0 || (p.packages>0 && p.returning))
                if(!!net?.visible!==show)throw Error('net outside water salvage or missing on trip')
                const goods=root.getObjectByName('AnimatedCargo')
                if(!show && !m.action.catchAt && goods.visible)throw Error('goods left in hands')
                if(net?.visible) {
                    if(!net.isInstancedMesh)throw Error('missing soft net')
                    if(!net.instanceMatrix.array.every(Number.isFinite))throw Error('invalid cord')
                    // Reconstruct the first endpoint of each drawstring segment
                    // from its cylinder axis. Check the rendered mesh, not rig metadata.
                    const corner=i=>{
                        const m=net.matrix.clone()
                        net.getMatrixAt(i,m)
                        return root.position.clone().set(0,-.5,0).applyMatrix4(m).applyMatrix4(net.matrixWorld)
                    }
                    const palm=side=>root.getObjectByName('Socket_'+side+'Grip').getWorldPosition(root.position.clone())
                    if(corner(0).distanceTo(palm('Right'))>.002)throw Error('detached right corner')
                    if(m.action.catchAt && m.action.progress>=.39 && m.action.progress<=.53) {
                        if(corner(6).distanceTo(palm('Left'))>.002 || corner(6).distanceTo(corner(0))<.32)
                            throw Error('net not spread across both hands')
                    }else if(!m.action.catchAt && !m.action.unload && corner(0).distanceTo(corner(6))>.004)
                        throw Error('loose net while carrying')
                }
                return m
            }
            rig.sync(structuredClone(game),true);frame()
            const run=(wet,collect=false)=>{
                game.ticks++
                p.swimming=wet
                if(collect){p.cargo[0]++;p.packages++;p.target=null;p.returning=true}
                rig.sync(structuredClone(game),false)
                for(let j=1;j<=60;j++){
                    t+=1/60
                    const m=frame(j<30 ? 1 : 2)
                    if(m.action.crossing && m.action.endCrossing!==end)throw Error('wrong boarding axis')
                    if(collect && !wet && j===30 && side*root.position[axis]<edge+.18)throw Error('wrong lean')
                    if(m.water>0 && side*root.position[axis]<edge+.5+floatReach+.16)
                        throw Error('wet inside hull')
                    if(collect && !wet && Math.abs(root.position[axis]-p.pos[end?0:1])>.31)throw Error('sliding on deck')
                    if(j===23) {
                        const at=root.position.clone()
                        frame(0)
                        if(at.distanceTo(root.position)>1e-6)throw Error('pause moved character')
                    }
                }
            }
            if(root.getObjectByName('GatheringNet'))throw Error('net created before entering water')
            run(true);run(true,true);run(true)
            rig.sync(structuredClone(game),true);frame()
            run(false)
            if(Math.abs(root.position[axis]-p.pos[end?0:1])>.001 || Math.abs(root.position.y)>.001) throw Error('bad landing')
            p.target=0;p.returning=false;game.objects[0][axis]=side*(100*edge+96)
            run(false);run(false,true)
            p.packages=0;p.cargo.fill(0)
            run(false)
            if(root.getObjectByName('GatheringNet').visible)throw Error('net still visible after unloading')
            // An unrelated swim, even with cargo and the salvage profession,
            // must never re-enable a mesh cached from the preceding trip.
            p.returning=false;p.cargo[1]=1
            run(true);run(true);run(false)
            p.cargo.fill(0);p.target=0
            run(true)
            p.target=null;p.returning=true
            rig.sync(structuredClone(game),false);frame(0)
            run(true);run(false)
            const land=root.position.clone(),water=land.clone()
            water[axis]+=side*1.05
            const point=land.clone()
            for(let j=0;j<=100;j++)for(const out of [true,false]) {
                const depth=board(point,land,water,j/100,out,end)
                if(depth>0 && side*point[axis]<edge+.5+floatReach+.16)throw Error('invalid clearance')
            }
        }
        // Simulate future hand equipment without inventing inventory IDs.
        for (const id of [0,1,2]) {
            const actor=survivor(id),root=actor.root
            const left=new Group(),right=new Group(),next=new Group(),hiddenPart=new Group()
            right.add(hiddenPart);hiddenPart.visible=false
            const body=root.getObjectByName('Survivor')
            actor.setHandEquipment('Left',left);actor.setHandEquipment('Right',right)
            let time=0
            const motion={time:1,progress:.5,crossing:0,salvaging:false,hauling:false,unload:false,
                          items:[],catchAt:null}
            const working={yaw:0,working:true,workCycle:.81,strike:0}
            const draw=(job,work,water,action)=>{
                actor.assign(job)
                actor.animate(time+=.1,work,water,action)
                root.updateMatrixWorld(true)
            }
            const check=(equipped,prop=null)=>{
                if(left.parent.visible!==equipped || (right.parent??next.parent).visible!==equipped)
                    throw Error('incorrect equipment visibility')
                for(const name of ['GatheringNet','AnimatedCargo','BuildHammer'])
                    if(!!root.getObjectByName(name)?.visible !== (prop===name))
                        throw Error('unexpected prop '+name+' expected '+prop)
                if(hiddenPart.visible || !body.visible || body!==root.getObjectByName('Survivor'))
                    throw Error('equipment override changed appearance')
            }
            draw(0);check(true)
            draw(0,{...working,stride:.1});check(true)
            draw(0,undefined,1);check(false)
            draw(0,undefined,1,{...motion,salvaging:true});check(false,'GatheringNet')
            actor.setHandEquipment('Right',next)
            if(right.parent || next.parent.visible)throw Error('swap while underwater')
            draw(0,undefined,1,motion);check(false)
            draw(0,undefined,0,{...motion,crossing:1});check(false)
            draw(0,undefined,0,{...motion,catchAt:root.position.clone(),items:[0]});check(false,'AnimatedCargo')
            draw(0,undefined,0,{...motion,unload:true});check(false)
            draw(0,undefined,0,{...motion,hauling:true,items:[0]});check(false,'AnimatedCargo')
            for(const station of [5,6]){
                draw(0,undefined,0,{...motion,station});check(false)
                draw(0);check(true)
            }
            draw(5,working);check(false,'BuildHammer')
            draw(5,{...working,workCycle:.32});check(false)
            draw(5,{...working,working:false});check(true)
            draw(4);check(false)
            draw(0);check(true)
            draw(0,undefined,1,{...motion,salvaging:true});check(false,'GatheringNet')
            draw(0);check(true)
            actor.setHandEquipment('Right',null)
            draw(0,undefined,1);draw(0)
            if(next.parent || !left.parent.visible)throw Error('restored removed item')
        }
        const {installed}=await import('/src/game/sites.ts')
        const costs=[[4,1,0],[6,2,3],[5,3,1],[8,2,4],[10,4,0],[6,2,1],[3,2,2,...Array(9).fill(0),1,1,0],[2,1,0],[2,0,1],[4,2,0],[0,2,0,0,0,0,2,0,2,...Array(9).fill(0),3,0,0],[4,2,...Array(8).fill(0),2]]
        for (const [kind,id] of buildingIds.entries()) {
            const parts=plans[id].parts
            const ghost=previewModel(kind,3,0).children[0].material
            if (!ghost.transparent || ghost.opacity <= 0 || ghost.opacity >= 1 || ghost.depthWrite)
                throw Error('bad preview ' + id)
            if (siteGuides(kind).material.transparent) throw Error('transparent guides')
            const base=segment(kind,0,1).children[0].geometry.attributes.position
            if(!base.count || !base.array.every(Number.isFinite)) throw Error('bad geometry '+id)
            if(parts.length<4 || new Set(parts.map(p=>p.name)).size!==parts.length)
                throw Error('missing or duplicate parts '+id)
            let previous=0
            for (const [i,part] of parts.entries()) {
                if(part.at <= (parts[i-1]?.at??0) || part.at>100) throw Error('out of order '+id)
                const group=segment(kind,0,i+1)
                const {geometry,material}=group.children[0]
                if(geometry.attributes.position!==base || material.transparent) throw Error('bad reuse '+id)
                const count=group.children.reduce((sum,m)=>sum+Math.min(m.geometry.drawRange.count,
                    m.geometry.attributes.position.count),0)
                if(count<=previous) throw Error('missing part '+part.name)
                previous=count
            }
            const cost=costs[kind],total=[20,32,28,40,40,28,34,16,18,24,32,24][kind]
            const sites=workSites(new Group())
            let seen=0,impacts=0
            for(let work=0;work<total;work++){
                let due=Math.round(cost.reduce((a,b)=>a+b)*work/total)
                const spent=cost.map(n=>{const used=Math.min(n,due);due-=used;return used})
                const site={x:3,z:0,kind,cost,spent,total,work}
                const count=installed(site,parts)
                if(count>seen+1)throw Error('skipped part '+id)
                seen=count
                sites.sync([site],work)
                sites.animate(work+.3,()=>impacts++)
                const node=sites.root.children[0]
                if(node.children.length!==(count?2:1) || impacts!==count)throw Error('bad assembly '+id)
                node.traverse(o=>{if(o.material?.transparent)throw Error('lingering preview')})
                const restored=workSites(new Group())
                restored.sync([site])
                restored.animate(5,()=>{throw Error('replayed impact')})
                if(restored.root.children[0].children.length!==node.children.length)throw Error('restore')
            }
            if(seen!==parts.filter(p=>p.at<100).length)throw Error('unreachable part '+id)
            sites.sync([])
            if(sites.root.children.length)throw Error('stale construction site')
        }
        // The reservation is still four tiles. All low geometry, including
        // temporary lines, must leave the same walking strip around it.
        const {depotHalf,facilityBox}=await import('/src/models/raft/starter.ts')
        const {avoidObstacles,route,clearLanding}=await import('/src/scene/builder.ts')
        const depot=segment(4,0,8).children[0].geometry
        const depotBatch=deckModels([[4,0,0]])
        const complete=depotBatch.root.children.find(c=>c.isMesh && !c.isInstancedMesh)
        const staged=segment(4,0,8).children[0]
        if(!staged.material.map || staged.material!==complete.material ||
            !depot.attributes.uv.array.every((v,i)=>Number.isFinite(v) &&
                Math.abs(v-complete.geometry.attributes.uv.array[i])<1e-5))
            throw Error('warehouse surface changes on completion')
        depotBatch.dispose()
        const recipe=plans['buildings/storage'].parts.map(p=>p.needs)
        if(JSON.stringify(recipe)!=='[[0,2],[0,4],[0,6],[0,8],[0,10],[1,2],[1,3],[1,4]]')
            throw Error('expected 10 boards followed by 4 cords')
        for (const geometry of [depot,siteGuides(4).geometry]){
            const v=geometry.attributes.position
            for(let i=0;i<v.count;i++){
                const x=Math.abs(v.getX(i)),z=Math.abs(v.getZ(i))
                if(x>.72||z>.63||v.getY(i)>1.33)throw Error('depot eaves too wide or high')
                if(v.getY(i)<.76&&(x>depotHalf[0]||z>depotHalf[1]))
                    throw Error('depot blocks perimeter '+[x,v.getY(i),z])
            }
        }
        const V=new Group().position.constructor
        for (const s of [-1,1]) {
            const z=s>0?1:-2
            const plots=[[4,-2,z],[4,0,z]]
            const boxes=plots.map(t=>facilityBox(...t))
            const clear=p=>{
                if(Math.max(Math.abs(p.x),Math.abs(p.z))>2.36||
                   boxes.some(b=>Math.abs(p.x-b.cx)<b.hx+.14&&Math.abs(p.z-b.cz)<b.hz+.14))
                   throw Error('depot path clips wall or deck edge '+[p.x,p.z])
            }
            for(const sites of [[],[{kind:4,x:0,z}]]) {
                const game={buildings:sites.length?[plots[0]]:plots, sites}
                const run=steps=>{
                    const pts=avoidObstacles(steps.map(([x,z])=>new V(x,0,z*s)),game,{x:0,z})
                    const path=route(pts)
                    for(let i=0;i<=120;i++) clear(path.getPoint(i/120))
                }
                run([[-2,0],[-2,1],[-2,2],[-1,2],[0,2],[1,2],[2,2]])
                run([[-1,0],[-1,1],[-1,2],[0,2],[0,1],[0,0]])
                run([[0,0],[0,2]])
                // Exercise the actual motion controller across the fallback
                // cells as well as the geometry of the complete route.
                const actor=survivor(1), deck=new Group()
                deck.add(actor.root)
                const motion=crewMotion(0,actor.root)
                const person={health:100,swimming:false,working:false,packages:0,
                    cargo:Array(12).fill(0),pos:[-1,0],water:[0,0],target:null}
                let t=0
                for(const [tick,[x,row]] of [[-1,0],[-1,1],[-1,2],[0,2],[1,2],[1,1],[1,0]].entries()){
                    const step={...person,pos:[x,row*s]}
                    motion.sync({...game,people:[step],ticks:tick},tick===0)
                    for(let frame=0;frame<32;frame++){
                        motion.animate(t+=1/30,1,phases,1)
                        clear(actor.root.position)
                    }
                }
                const land=new V(1,0,s*2)
                clearLanding(land,game)
                clear(land)
                const sea=new V(1,0,s*3.05)
                for(let i=0;i<=24;i++){
                    const p=new V()
                    board(p,land,sea,i/24,true)
                    if(Math.abs(p.z)<2.19)throw Error('landing crosses depot')
                }
            }
        }
        const extra = []
        for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++)
            if (Math.max(Math.abs(x), Math.abs(z)) > 2) extra.push([0, x, z])
        let shared, logGeometry, capGeometry, lashGeometry
        const notch = [[0,3,0],[0,3,2],[0,4,0],[0,4,1],[0,4,2]]
        for (const tiles of [[], [[0,3,0],[1,3,0]], notch, extra, []]) {
            const batch = deckModels(tiles)
            const parts = batch.root.getObjectByName('raft/floor').children
            const total = 25 + tiles.filter(([kind]) => !kind).length
            if (parts.length !== 3 || batch.root.getObjectByName('raft/rim'))
                throw Error('unexpected perimeter or floor draw count')
            const [frames,boards,ties] = parts
            if (shared && parts.some((part,i)=>part.geometry!==shared[i]))
                throw Error('tile geometry rebuilt')
            shared = parts.map(part=>part.geometry)
            let disposed = 0
            for (const part of parts) {
                const count = part===frames ? total : part===ties ? total*8 : total*4
                if (!part.isInstancedMesh || part.count !== count) throw Error('wrong floor count')
                part.geometry.computeBoundingBox()
                part.addEventListener('dispose', () => disposed++)
            }
            const positions = new Set()
            const lengths = new Set()
            const offsets = new Set()
            const tieOffsets = new Set()
            const inst = frames.matrix.clone()
            for (let i = 0; i < total; i++) {
                frames.getMatrixAt(i, inst)
                const x = inst.elements[12], z = inst.elements[14]
                positions.add(x + ',' + z)
                const fbox = frames.geometry.boundingBox.clone().applyMatrix4(inst)
                if (Math.max(x-fbox.min.x, fbox.max.x-x, z-fbox.min.z, fbox.max.z-z) > 0.5001 || fbox.max.y > 0.0042)
                    throw Error('frame out of cell bounds')
                const tile = segment(0,0,8,x,z).children[0].geometry
                const expected = tile.attributes.color
                for (let j = 0; j < 4; j++) {
                    const index = 4*i + j
                    boards.getMatrixAt(index, inst)
                    const box = boards.geometry.boundingBox.clone().applyMatrix4(inst)
                    if (Math.max(x-box.min.x, box.max.x-x, z-box.min.z, box.max.z-z) > 0.5001 || box.max.y > 0.0042)
                        throw Error('plank part overlaps neighbor or exceeds shadow clearance')
                    lengths.add(Math.hypot(inst.elements[0], inst.elements[2]).toFixed(4))
                    offsets.add((inst.elements[12] - x).toFixed(4))
                    const lane = Math.floor(inst.elements[14]*4+2)
                    const cut = (3 * Math.floor(inst.elements[12]+.5) + 5 * lane + Math.floor(lane/3)) & 7
                    const uv = boards.geometry.attributes.uv
                    const start = segment(0,0,3+j,x,z).children[0].geometry.drawRange.count
                    for (let k=0;k<uv.count;k++) {
                        if(Math.abs(tile.attributes.uv.getX(start+k)-uv.getX(k))>1e-5 ||
                           Math.abs(tile.attributes.uv.getY(start+k)-uv.getY(k)-(uv.getY(k)>.125 ? cut*112/1024 : 0))>1e-5)
                            throw Error('grain changes on completing plank')
                    }
                    for (let side = 0; side < 2; side++) {
                        ties.getMatrixAt(index*2 + side, inst)
                        const box = ties.geometry.boundingBox.clone().applyMatrix4(inst)
                        if (Math.max(x-box.min.x, box.max.x-x, z-box.min.z, box.max.z-z) > 0.5001 || box.max.y > 0.0042)
                            throw Error('tie overlaps neighbor or exceeds shadow clearance')
                        tieOffsets.add((inst.elements[12] - x).toFixed(3))
                    }
                    const color = boards.material.color.clone()
                    boards.getColorAt(index, color)
                    if (!color.equals(color.clone().fromBufferAttribute(expected, start)))
                        throw Error('construction and finished plank colours differ')
                }
            }
            if (lengths.size <= 4 || offsets.size <= 4 || tieOffsets.size <= 6)
                throw Error('missing salvaged plank or lashing variation')
            if (positions.size !== total || !positions.has('0,0') ||
                (total > 25 && !positions.has('3,0'))) throw Error('incorrect layout')
            const logs=batch.root.getObjectByName('raft/floats')
            if(!logs?.isInstancedMesh || (logGeometry && logGeometry!==logs.geometry))
                throw Error('expected one shared log mesh')
            logGeometry=logs.geometry
            logGeometry.computeBoundingBox()
            const exposed=new Set()
            for(const pos of positions){
                const [x,z]=pos.split(',').map(Number)
                for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
                    if(!positions.has((x+dx)+','+(z+dz))) exposed.add([x,z,dx,dz].join())
                }
            }
            const matrix=logs.matrix.clone()
            for(let i=0;i<logs.count;i++){
                logs.getMatrixAt(i,matrix)
                const e=matrix.elements
                const horizontal=Math.abs(e[0])>.5
                const dx=horizontal?0:Math.sign(e[12]-Math.floor(e[12])-.5)
                const dz=horizontal?Math.sign(e[14]-Math.floor(e[14])-.5):0
                const x=Math.round(e[12]-.5*dx),z=Math.round(e[14]-.5*dz)
                if(!exposed.delete([x,z,dx,dz].join())) throw Error('internal or duplicate log')
                const box=logGeometry.boundingBox.clone().applyMatrix4(matrix)
                if(box.max.y>=0 || box.min.y>=-.222) throw Error('log outside waterline')
                const reach=horizontal ? (dz>0?box.max.z-z:z-box.min.z) : (dx>0?box.max.x-x:x-box.min.x)
                if(reach<.65 || reach>.71) throw Error('unexpected overhang')
            }
            if (exposed.size) throw Error('missing edge log')
            logs.addEventListener('dispose', () => disposed++)
            const caps = batch.root.getObjectByName('raft/floatCaps')
            if (!caps?.isInstancedMesh)
                throw Error('unexpected floatCaps draw count')
            if (capGeometry && caps.geometry !== capGeometry)
                throw Error('floatCaps geometry rebuilt')
            capGeometry = caps.geometry
            capGeometry.computeBoundingBox()
            if (caps.count < 4) throw Error('wrong floatCaps count')
            for (let i = 0; i < caps.count; i++) {
                caps.getMatrixAt(i, matrix)
                const box = capGeometry.boundingBox.clone().applyMatrix4(matrix)
                if (box.max.y >= 0 || box.min.y >= -0.222)
                    throw Error('floatCap outside waterline')
            }
            caps.addEventListener('dispose', () => disposed++)
            const lash = batch.root.getObjectByName('raft/lashings')
            if (!lash?.isInstancedMesh)
                throw Error('unexpected lashings draw count')
            if (lashGeometry && lash.geometry !== lashGeometry)
                throw Error('lashings geometry rebuilt')
            lashGeometry = lash.geometry
            lashGeometry.computeBoundingBox()
            if (lash.count !== logs.count || lashGeometry.boundingBox.max.y >= 0)
                throw Error('wrong lashings count or height')
            lash.addEventListener('dispose', () => disposed++)
            batch.dispose()
            if (disposed !== 6) throw Error('instance buffers retained')
        }
        const {prepareModels} = await import('/src/models/library/index.ts')
        await prepareModels(['raft/floor'])
        const customDeck = deckModels([[0, 3, 0]])
        if (customDeck.root.getObjectByName('raft/floats').count !== 19)
            throw Error('a built-in log crosses the GLB floor')
        if (customDeck.root.getObjectByName('raft/lashings').count !== 19)
            throw Error('a built-in lashing crosses the GLB floor')
        customDeck.dispose()
        const first=segment(0,0,2),next=segment(0,2,4)
        const visible=g=>{const names=[];g.traverseVisible(o=>{if(o.isMesh)names.push(o.name)});return names}
        if(visible(first).join()!=='Part0,Part1' || visible(next).join()!=='Part2,Part3')
            throw Error('GLB isolation failed')
    }""", bounds)
    page.close()


def check(browser, url):
    page = browser.new_page()
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on(
        "request",
        lambda r: requests.append(r.url) if r.resource_type == "fetch" else None,
    )
    # Run the actual world with repeated objects and an already placed floor.
    people = [
        dict(
            health=100,
            hunger=100,
            thirst=100,
            job=0,
            progress=0,
            xp=[0] * 7,
            stamina=100,
            pos=[i - 1, 1],
            cargo=[0] * 15,
            gear=[None] * 5,
        )
        for i in range(3)
    ]
    game = dict(
        sites=[],
        extra=[0] * 9,
        production=[],
        ticks=0,
        stock=[1] * 6,
        people=people,
        buildings=[[4, -1, -1], [0, 3, 0], [0, 4, 0]],
        tech=[False] * 3,
        zone=0,
        voyage=dict(previous=0, next=0, elapsed=0, duration=0, state=0),
        drift_seed=1,
        drift=[0] * 12,
        objects=[dict(x=i * 40, z=300, goods=[1] + [0] * 11) for i in range(12)],
        collected=0,
        log=[],
    )
    page.route("**/api/session",lambda r:r.fulfill(json={"account":1,"binding":"fixture"}))
    page.route(
        "**/api/world",
        lambda route: route.fulfill(
            json={
                "revision": 0,
                "game": game,
                "professions": [dict(id=0, name="Thu gom", icon="hook")],
                "recipes": [],
                "buildable": [0, 4, 5, 6],
                "build": [[0] * 15 for _ in range(7)],
                "research": [[0] * 6 for _ in range(3)],
                "drift_items": [[0, 1, 2, 3, 4, 5, 6, 8, 10] for _ in range(5)],
            }
        ),
    )
    page.add_init_script("window.setInterval=()=>0; window.__VUS_HUD_PROBE__=true")
    page.goto(url, wait_until="networkidle")
    page.click("#play")
    page.wait_for_function("window.__vusHud?.().regions.some(r=>r.id==='cargo')")
    page.wait_for_function("document.querySelector('canvas').dataset.stats")
    assert page.evaluate("""async () => {
        const {customModel,modelSource}=await import('/src/models/library/index.ts')
        const a=customModel('characters/minh'),b=customModel('characters/minh')
        const mesh=g=>g.getObjectByProperty('isMesh',true)
        return a!==b && mesh(a)!==mesh(b) && mesh(a).geometry===mesh(b).geometry
          && modelSource('props/barrel')==='glb'
          && modelSource('props/crate')==='fallback'
          && modelSource('props/plank')==='builtin'
    }""")
    for name in ["barrel", "floor", "minh", "crate"]:
        assert (
            len([u for u in requests if u.split("?")[0].endswith("/" + name + ".glb")])
            == 1
        ), requests
    assert not any("plank.glb" in u for u in requests)
    assert not errors, errors
    page.close()


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    web = Path(tmp) / "web"
    copytree(
        ROOT / "web", web, ignore=ignore_patterns("dist", "node_modules", "assets")
    )
    # The UI has its own source artwork separate from the file models.
    copytree(ROOT / "web/src/ui/assets", web / "src/ui/assets")
    (web.parent / "node_modules").symlink_to(
        ROOT / "node_modules", target_is_directory=True
    )
    inbox = web.parent / "assets/inbox/props"
    inbox.mkdir(parents=True)
    (inbox / "plank.glb").write_bytes(triangle())
    for key in [
        "props/barrel",
        "props/crate",
        "raft/floor",
        "characters/minh",
        "props/plank",
    ]:
        path = web / "assets/models" / (key + ".glb")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(
            b"broken"
            if key == "props/crate"
            else triangle(8 if key == "raft/floor" else 0)
        )
    # Neither a matching inbox filename nor an unbound runtime file may enter production.
    run(
        [ROOT / "node_modules/.bin/vite", "build", web, "--logLevel", "error"],
        cwd=ROOT,
        check=True,
    )
    assert not list((web / "dist").rglob("*.glb"))
    # Simulate a developer explicitly integrating four models in the copy.
    registry = web / "src/models/library/bindings.ts"
    names = ["props/barrel", "props/crate", "raft/floor", "characters/minh"]
    imports = "".join(
        f"import asset{i} from '../../../assets/models/{name}.glb?url&no-inline'\n"
        for i, name in enumerate(names)
    )
    entries = ",".join(f"'{name}':glb(asset{i})" for i, name in enumerate(names))
    parts = [
        "PortLog",
        "StarboardLog",
        "Joists",
        "PlanksA",
        "PlanksB",
        "PlanksC",
        "PlanksD",
        "Fasteners",
    ]
    options = json.dumps({"parts": {name: f"Part{i}" for i, name in enumerate(parts)}})
    entries = entries.replace("glb(asset2)", "glb(asset2," + options + ")")
    registry.write_text(
        imports + registry.read_text().replace(">>> = {}", ">>> = {" + entries + "}")
    )
    run(["node", "scripts/check-architecture.mjs", web / "src"], cwd=ROOT, check=True)
    run([ROOT / "node_modules/.bin/tsc", "-p", web], cwd=ROOT, check=True)
    run(
        [ROOT / "node_modules/.bin/vite", "build", web, "--logLevel", "error"],
        cwd=ROOT,
        check=True,
    )
    published = list((web / "dist").rglob("*.glb"))
    assert published and not any("plank" in p.name for p in published)
    code = """
        import {createServer} from 'vite'
        const vite=await createServer({root:process.argv[1],configFile:false,logLevel:'error',
                                      server:{host:'127.0.0.1',port:0}})
        await vite.listen()
        console.log('http://127.0.0.1:'+vite.httpServer.address().port)
    """
    with Popen(
        ["node", "--input-type=module", "-e", code, str(web)],
        cwd=ROOT,
        stdout=PIPE,
        text=True,
    ) as vite:
        try:
            flags = environ.get(
                "CHROME_FLAGS", "--enable-unsafe-swiftshader --use-angle=swiftshader"
            )
            browser = pw.chromium.launch(
                executable_path=environ.get("CHROME_PATH"), args=flags.split()
            )
            url = vite.stdout.readline().strip()
            check_deck(browser, url)
            check(browser, url)
            browser.close()
            print(
                "Construction stages, deck layouts, GLB replacement, fallback, shared geometry and request counts passed"
            )
        finally:
            vite.terminate()

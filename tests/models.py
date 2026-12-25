"""Exercise real GLB loading in an isolated copy without touching any artist files or saves."""
import json
from os import environ
from pathlib import Path
from shutil import copytree, ignore_patterns
import struct
from subprocess import Popen, PIPE, run
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def triangle(groups=0):
    vertices = struct.pack("<9f", -.25, 0, 0, .25, 0, 0, 0, .75, 0)
    descriptor = {
        "asset": {"version": "2.0"},
        "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0}}]}],
        "buffers": [{"byteLength": len(vertices)}],
        "bufferViews": [{"buffer": 0, "byteLength": len(vertices)}],
        "accessors": [{"bufferView": 0, "componentType": 5126, "count": 3, "type": "VEC3",
                       "min": [-.25, 0, 0], "max": [.25, .75, 0]}],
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
    page.route("**/deck-test", lambda route: route.fulfill(content_type="text/html", body="<html></html>"))
    page.goto(url + "/deck-test")
    page.evaluate("""async () => {
        const {deckModels} = await import('/src/models/buildings/registry.ts')
        const {buildingIds} = await import('/src/models/library/catalog.ts')
        const {plans,segment,previewModel,siteGuides}=await import('/src/models/buildings/stages.ts')
        const {workSites}=await import('/src/scene/sites.ts')
        const Group=segment(0,0,1).constructor
        const {installed}=await import('/src/game/sites.ts')
        const costs=[[4,1,0],[6,2,3],[5,3,1],[8,2,4]]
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
            const cost=costs[kind],total=[20,32,28,40][kind]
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
        const extra = []
        for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++)
            if (Math.max(Math.abs(x), Math.abs(z)) > 2) extra.push([0, x, z])
        let shared
        for (const tiles of [[], [[0,3,0],[1,3,0]], extra, []]) {
            const batch = deckModels(tiles)
            const parts = batch.root.getObjectByName('raft/floor').children
            const total = 25 + tiles.filter(([kind]) => !kind).length
            if (parts.length !== 2) throw Error('unexpected floor draw count')
            const [boards,nails] = parts
            if (shared && shared !== boards.geometry) throw Error('tile geometry rebuilt')
            shared = boards.geometry
            let disposed = 0
            for (const part of parts) {
                if (!part.isInstancedMesh || part.count !== total) throw Error('wrong floor count')
                part.geometry.computeBoundingBox()
                const {min,max} = part.geometry.boundingBox
                if (Math.max(-min.x, max.x, -min.z, max.z) > 0.5) throw Error('overlapping cells')
                part.addEventListener('dispose', () => disposed++)
            }
            const positions = new Set()
            for (let i = 0; i < total; i++) {
                const matrix = boards.matrix.clone()
                boards.getMatrixAt(i, matrix)
                const other = nails.matrix.clone()
                nails.getMatrixAt(i, other)
                if (!matrix.equals(other)) throw Error('misaligned fasteners')
                positions.add(matrix.elements[12] + ',' + matrix.elements[14])
            }
            if (positions.size !== total || !positions.has('0,0') ||
                (total > 25 && !positions.has('3,0'))) throw Error('incorrect layout')
            const rim = batch.root.getObjectByName('raft/rim').children
            if (rim.length !== 3) throw Error('unexpected rim draw count')
            const expectedEdges = total === 25 ? 20 : total === 26 ? 22 : 44
            const expectedCorners = total === 26 ? 6 : 4
            if (rim[0].count + rim[1].count !== expectedEdges || rim[2].count !== expectedCorners)
                throw Error('wrong rim count: ' + rim.map(p => p.count).join(','))
            for (const part of rim) part.addEventListener('dispose', () => disposed++)
            batch.dispose()
            if (disposed !== 5) throw Error('instance buffers retained')
        }
        const {prepareModels}=await import('/src/models/library/index.ts')
        await prepareModels(['raft/floor'])
        const first=segment(0,0,2),next=segment(0,2,4)
        const visible=g=>{const names=[];g.traverseVisible(o=>{if(o.isMesh)names.push(o.name)});return names}
        if(visible(first).join()!=='Part0,Part1' || visible(next).join()!=='Part2,Part3')
            throw Error('GLB isolation failed')
    }""")
    page.close()


def check(browser, url):
    page = browser.new_page()
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: requests.append(r.url) if r.resource_type == "fetch" else None)
    # Run the actual world with repeated objects and an already placed floor.
    people = [{"health": 100, "job": i} for i in range(3)]
    game = dict(sites=[], ticks=0, stock=[1]*6, people=people, buildings=[[0, 3, 0], [0, 4, 0]],
                tech=[False]*3, zone=0, drift=[0]*12, collected=0, log=[])
    page.route("**/api/world/*", lambda route: route.fulfill(json={"revision": 0, "game": game}))
    page.add_init_script("window.setInterval=()=>0")
    page.goto(url, wait_until="networkidle")
    page.wait_for_selector("#quest")
    page.wait_for_function("document.querySelector('canvas').dataset.stats")
    assert page.evaluate("""async () => {
        const {customModel,modelSource}=await import('/src/models/library/index.ts')
        const a=customModel('characters/minh'),b=customModel('characters/minh')
        const mesh=g=>g.getObjectByProperty('isMesh',true)
        return a!==b && mesh(a)!==mesh(b) && mesh(a).geometry===mesh(b).geometry
          && modelSource('props/barrel')==='glb'
          && modelSource('props/crate')==='fallback'
          && modelSource('props/planks')==='builtin'
    }""")
    for name in ["barrel", "floor", "minh", "crate"]:
        assert len([u for u in requests if u.split("?")[0].endswith("/" + name + ".glb")]) == 1, requests
    assert not any("planks.glb" in u for u in requests)
    assert not errors, errors
    page.close()


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    web = Path(tmp) / "web"
    copytree(ROOT / "web", web, ignore=ignore_patterns("dist", "node_modules", "assets"))
    # The UI has its own source artwork separate from the file models.
    copytree(ROOT / "web/src/ui/assets", web / "src/ui/assets")
    (web.parent / "node_modules").symlink_to(ROOT / "node_modules", target_is_directory=True)
    inbox = web.parent / "assets/inbox/props"
    inbox.mkdir(parents=True)
    (inbox / "planks.glb").write_bytes(triangle())
    for key in ["props/barrel", "props/crate", "raft/floor", "characters/minh", "props/planks"]:
        path = web / "assets/models" / (key + ".glb")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(b"broken" if key == "props/crate" else triangle(8 if key == "raft/floor" else 0))
    # Neither a matching inbox filename nor an unbound runtime file may enter production.
    run([ROOT / "node_modules/.bin/vite", "build", web, "--logLevel", "error"], cwd=ROOT, check=True)
    assert not list((web / "dist").rglob("*.glb"))
    # Simulate a developer explicitly integrating four models in the copy.
    registry = web / "src/models/library/bindings.ts"
    names = ["props/barrel", "props/crate", "raft/floor", "characters/minh"]
    imports = "".join(f"import asset{i} from '../../../assets/models/{name}.glb?url&no-inline'\n"
                      for i, name in enumerate(names))
    entries = ",".join(f"'{name}':glb(asset{i})" for i, name in enumerate(names))
    parts = ["PortLog", "StarboardLog", "Joists", "PlanksA", "PlanksB", "PlanksC", "PlanksD", "Fasteners"]
    options = json.dumps({"parts": {name: f"Part{i}" for i, name in enumerate(parts)}})
    entries = entries.replace("glb(asset2)", "glb(asset2," + options + ")")
    registry.write_text(imports + registry.read_text().replace('>>> = {}', '>>> = {' + entries + '}'))
    run(["node", "scripts/check-architecture.mjs", web / "src"], cwd=ROOT, check=True)
    run([ROOT / "node_modules/.bin/tsc", "-p", web], cwd=ROOT, check=True)
    run([ROOT / "node_modules/.bin/vite", "build", web, "--logLevel", "error"], cwd=ROOT, check=True)
    published = list((web / "dist").rglob("*.glb"))
    assert published and not any("planks" in p.name for p in published)
    code = """
        import {createServer} from 'vite'
        const vite=await createServer({root:process.argv[1],configFile:false,logLevel:'error',
                                      server:{host:'127.0.0.1',port:0}})
        await vite.listen()
        console.log('http://127.0.0.1:'+vite.httpServer.address().port)
    """
    with Popen(["node", "--input-type=module", "-e", code, str(web)], cwd=ROOT,
               stdout=PIPE, text=True) as vite:
        try:
            flags = environ.get("CHROME_FLAGS", "--enable-unsafe-swiftshader --use-angle=swiftshader")
            browser = pw.chromium.launch(executable_path=environ.get("CHROME_PATH"), args=flags.split())
            url = vite.stdout.readline().strip()
            check_deck(browser, url)
            check(browser, url)
            browser.close()
            print("Construction stages, deck layouts, GLB replacement, fallback, shared geometry and request counts passed")
        finally:
            vite.terminate()

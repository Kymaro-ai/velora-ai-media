# Records the REAL app (local copy of the live worker) as a phone screen recording: CDP screencast frames + timestamps.
import asyncio, base64, os, sys, json, time
from playwright.async_api import async_playwright
REG="(async(e)=>{const j=(m,b)=>({method:m,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});await fetch('/api/auth/logout',j('POST',{}));let r=await fetch('/api/auth/register',j('POST',{email:e,password:'password123'}));if(!r.ok)await fetch('/api/auth/login',j('POST',{email:e,password:'password123'}));await fetch('/api/settings',j('PATCH',{onboarding_completed:true,language:'en',preferred_name:'Alex'}));})"
TAPS="""(()=>{const st=document.createElement('style');st.textContent='.__tap{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 0 2px rgba(255,255,255,.35);pointer-events:none;z-index:999999;animation:__t .5s ease-out forwards}@keyframes __t{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.3);opacity:0}}';document.head.append(st);
addEventListener('pointerdown',e=>{const d=document.createElement('div');d.className='__tap';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.append(d);setTimeout(()=>d.remove(),600)},true)})()"""
name=sys.argv[1]
async def main():
    out=f"/home/claude/ig/rec/{name}"; os.makedirs(out,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=3,locale="en-GB",timezone_id="Asia/Nicosia",has_touch=False)
        pg=await ctx.new_page()
        await pg.clock.set_fixed_time("2026-11-29T23:47:00+02:00")
        await pg.add_init_script("sessionStorage.setItem('velora_intro_seen','1')")
        await pg.goto("http://localhost:8787/")
        await pg.evaluate(REG, f"alex.{name}@demo.app"); await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.evaluate(TAPS)
        cdp=await ctx.new_cdp_session(pg); frames=[]
        def on(f):
            frames.append((f["metadata"]["timestamp"],f["data"])); asyncio.ensure_future(cdp.send("Page.screencastFrameAck",{"sessionId":f["sessionId"]}))
        cdp.on("Page.screencastFrame",on)
        await cdp.send("Page.startScreencast",{"format":"jpeg","quality":92,"maxWidth":1170,"maxHeight":2532,"everyNthFrame":1})
        # keep the page repainting so idle moments still produce frames
        await pg.evaluate("(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;z-index:99999';document.body.append(d);let k=0;setInterval(()=>{d.style.transform='translateX('+(k++%2)+'px)'},33)})()")
        async def tap(loc):
            box=await loc.bounding_box(); x=box["x"]+box["width"]/2; y=box["y"]+box["height"]/2
            await pg.mouse.move(x,y,steps=6); await pg.mouse.down(); await pg.wait_for_timeout(90); await pg.mouse.up()
        async def type_(sel,text):
            await tap(pg.locator(sel)); 
            for ch in text: await pg.keyboard.type(ch); await pg.wait_for_timeout(55)
        await pg.wait_for_timeout(1200)
        if name=="quiz":
            await tap(pg.locator("#veloraAttach")); await pg.wait_for_timeout(800)
            async with pg.expect_file_chooser() as fc:
                await tap(pg.locator(".veloraAttachChoice").nth(1))
            await (await fc.value).set_files("/tmp/Cell_Biology_Ch4.pdf"); await pg.wait_for_timeout(900)
            await type_("#prompt","Quiz me on this — 3 questions"); await pg.wait_for_timeout(400)
            await tap(pg.locator("#send")); await pg.wait_for_timeout(4200)
            await pg.evaluate("document.activeElement && document.activeElement.blur()")
            opt=pg.locator(".veloraStudyOption").nth(1); await opt.scroll_into_view_if_needed(); await pg.wait_for_timeout(1200)
            await tap(opt); await pg.wait_for_timeout(1300)
            await pg.evaluate("(()=>{const m=document.getElementById('msgs');const a=m.scrollTop,b=m.scrollHeight;let i=0;const t=setInterval(()=>{i++;m.scrollTop=a+(b-a)*Math.min(1,i/20);if(i>=20)clearInterval(t)},30)})()")
            await pg.wait_for_timeout(2500)
        elif name=="plan":
            await type_("#prompt","Plan my Monday: exam at 10, gym, call Mum"); await pg.wait_for_timeout(400)
            await tap(pg.locator("#send")); await pg.wait_for_timeout(6500)
        await cdp.send("Page.stopScreencast"); await b.close()
    t0=frames[0][0]; meta=[]
    for i,(ts,d) in enumerate(frames):
        open(f"{out}/{i:05d}.jpg","wb").write(base64.b64decode(d)); meta.append(ts-t0)
    json.dump(meta,open(f"{out}/times.json","w")); print(name,len(frames),"frames",round(meta[-1],2),"s")
asyncio.run(main())

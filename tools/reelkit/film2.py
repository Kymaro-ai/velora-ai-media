# film2.py <html> <END> [t ...]  — renders render(t) frames at 30fps into ./frames (or check_*.jpg for given times)
import asyncio, os, sys
from playwright.async_api import async_playwright
html=os.path.abspath(sys.argv[1]); END=float(sys.argv[2]); only=[float(x) for x in sys.argv[3:]]
async def main():
    os.makedirs("frames",exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--autoplay-policy=no-user-gesture-required"])
        pg=await b.new_page(viewport={"width":1080,"height":1920})
        await pg.goto("file://"+html); await pg.wait_for_timeout(1200)
        await pg.evaluate("window.ready?window.ready():0")
        times=only or [f/30 for f in range(int(round(END*30)))]
        for i,t in enumerate(times):
            await pg.evaluate(f"render({t:.4f})"); await pg.wait_for_timeout(10)
            await pg.screenshot(path=(f"check_{t:05.2f}.jpg" if only else f"frames/{i:05d}.jpg"),type="jpeg",quality=92)
        await b.close()
asyncio.run(main())

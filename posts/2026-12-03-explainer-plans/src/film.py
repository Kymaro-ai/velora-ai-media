# film.py <html> <v|h> <out_dir> [start end] | --check t1 t2 ...
import asyncio, os, sys
from playwright.async_api import async_playwright
html=os.path.abspath(sys.argv[1]); o=sys.argv[2]; out=sys.argv[3]; rest=sys.argv[4:]
W,H=(1080,1920) if o=="v" else (1920,1080)
async def main():
    os.makedirs(out,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":W,"height":H})
        await pg.goto("file://"+html+("?h" if o=="h" else "")); await pg.wait_for_timeout(1200)
        dur=await pg.evaluate("window.DUR")
        if rest and rest[0]=="--check":
            for t in rest[1:]:
                await pg.evaluate(f"render({float(t)})"); await pg.screenshot(path=f"{out}/check_{o}_{float(t):06.2f}.jpg",type="jpeg",quality=85)
        else:
            a,z=(int(rest[0]),int(rest[1])) if rest else (0,int(round(dur*30)))
            for i in range(a,min(z,int(round(dur*30)))):
                await pg.evaluate(f"render({i/30:.4f})")
                await pg.screenshot(path=f"{out}/{i:05d}.jpg",type="jpeg",quality=92)
        print("DUR",dur)
        await b.close()
asyncio.run(main())

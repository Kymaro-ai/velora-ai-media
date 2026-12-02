import asyncio, os
from playwright.async_api import async_playwright
OUT=os.path.abspath('..')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for ids,h,d in [(["c1","c2","c3","c4","c5"],1350,"carousel"),(["s1","s2","s3"],1920,"stories")]:
            pg=await b.new_page(viewport={"width":1080,"height":h}); await pg.goto("file://"+os.path.abspath("slides.html")); await pg.wait_for_timeout(800)
            await pg.evaluate("document.fonts.ready")
            os.makedirs(f"{OUT}/{d}",exist_ok=True)
            for i,s in enumerate(ids):
                await pg.evaluate(f"show('{s}')"); await pg.wait_for_timeout(150)
                await pg.screenshot(path=f"{OUT}/{d}/{i+1}.jpg",type="jpeg",quality=93)
        await b.close()
asyncio.run(main())

import asyncio,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={"width":1080,"height":6000})
        await pg.goto("file://"+os.path.abspath("page.html")); await pg.wait_for_timeout(1500)
        for i in range(1,7): await pg.locator(f"#c{i}").screenshot(path=f"../carousel/{i}.jpg",type="jpeg",quality=93)
        for i in (1,2,3): await pg.locator(f"#st{i}").screenshot(path=f"../stories/{i}.jpg",type="jpeg",quality=93)
        await b.close()
asyncio.run(main())

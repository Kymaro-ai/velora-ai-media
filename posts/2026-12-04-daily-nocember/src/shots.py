import asyncio,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg=await b.new_page(viewport={"width":1080,"height":13000})
        await pg.goto("file://"+os.path.abspath("slides.html")); await pg.wait_for_timeout(1500)
        os.makedirs("../carousel",exist_ok=True); os.makedirs("../stories",exist_ok=True)
        for i in range(1,6): await pg.locator(f"#c{i}").screenshot(path=f"../carousel/{i}.jpg",type="jpeg",quality=94)
        for i in (1,2,3): await pg.locator(f"#st{i}").screenshot(path=f"../stories/{i}.jpg",type="jpeg",quality=94)
        await b.close()
asyncio.run(main())

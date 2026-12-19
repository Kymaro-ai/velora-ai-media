import asyncio,os
from playwright.async_api import async_playwright
async def main():
    os.makedirs("../frames",exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={"width":1080,"height":16000})
        await pg.goto("file://"+os.path.abspath("page.html")); await pg.wait_for_timeout(1500)
        for i in range(8): await pg.locator(f"#f{i}").screenshot(path=f"../frames/{i}.png")
        await b.close()
asyncio.run(main())

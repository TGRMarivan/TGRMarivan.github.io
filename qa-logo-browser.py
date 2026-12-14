import json, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
out=Path("qa-output");out.mkdir(exist_ok=True)
async def main():
  results=[]
  async with async_playwright() as pw:
    browser=await pw.chromium.launch(headless=True)
    for w,h,touch in [(360,800,True),(390,844,True),(768,1024,True),(980,1000,True),(1440,900,False),(1920,1080,False)]:
      ctx=await browser.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch and w<=760,device_scale_factor=1)
      page=await ctx.new_page()
      await page.goto("http://127.0.0.1:8000/",wait_until="domcontentloaded")
      await page.locator("#home .dots button").nth(6).wait_for()
      await page.locator("#home .slideshow-pause").click()
      for i in range(7):
        await page.locator("#home .dots button").nth(i).click()
        await page.wait_for_function("""i=>{const s=[...document.querySelectorAll('#home .slides>.slide')];return s[i].classList.contains('is-active')&&Number(getComputedStyle(s[i]).opacity)>.999&&s.every((v,j)=>j===i||Number(getComputedStyle(v).opacity)<.001)&&document.querySelectorAll('#home .dots button')[i].getAttribute('aria-current')==='true'}""",arg=i,timeout=5000)
        img=page.locator("#home .slides>.slide").nth(i).locator("img")
        await img.evaluate("(im)=>im.decode()")
        m=await img.evaluate("""im=>({src:im.getAttribute('src'),loaded:im.complete&&im.naturalWidth>0,fit:getComputedStyle(im).objectFit})""")
        assert m["loaded"] and (i<3 or ("official-logo.webp" in m["src"] and m["fit"]=="contain")),m
        results.append({"width":w,"slide":i+1,**m})
        if w in (390,980,1440) and i>=3:
          await page.locator("#home").screenshot(path=str(out/f"slide-{w}-{i+1}.png"))
      await page.locator("#home .slider-btn.next").click()
      await page.wait_for_function("document.querySelectorAll('#home .slides>.slide')[0].classList.contains('is-active')")
      await page.locator("#home .slider-btn.prev").click()
      await page.wait_for_function("document.querySelectorAll('#home .slides>.slide')[6].classList.contains('is-active')")
      await ctx.close()
    await browser.close()
  (out/"interaction-report.json").write_text(json.dumps(results,indent=2))
  print(f"{len(results)} actual dot selections passed; next/previous passed at all six widths.")
asyncio.run(main())

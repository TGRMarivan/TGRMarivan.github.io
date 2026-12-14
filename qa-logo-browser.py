import json, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
paths=["","company/","fields/","forms/","guides/","help/","media/","partnerships/","trade/","auto/","auto/catalogue/","auto/guide/","auto/magazine/","auto/plates/"]
sizes=[(360,800,True),(390,844,True),(768,1024,True),(980,1000,True),(1440,900,False),(1920,1080,False)]
out=Path("qa-output")
async def main():
  results=[]; issues=[]
  async with async_playwright() as pw:
    browser=await pw.chromium.launch(headless=True)
    for w,h,touch in sizes:
      ctx=await browser.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch and w<=760,device_scale_factor=1)
      page=await ctx.new_page()
      for p in paths:
        try:
          response=await page.goto("http://127.0.0.1:8000/"+p,wait_until="domcontentloaded",timeout=20000)
          await page.locator(".trade-header .topbar").wait_for(timeout=10000)
          await page.evaluate("Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))])")
          await page.locator(".trade-header .topbar img").first.evaluate("(im)=>im.decode()")
          m=await page.evaluate("""() => {let bar=document.querySelector('.trade-header .topbar'), row=bar.querySelector('.identity-stack'), logo=row.querySelector('img'), brand=row.querySelector('.brand,.identity'), lang=row.querySelector('.lang-picker'), title=brand.querySelector('.wordmark')||brand.querySelector(':scope > span');let a=logo.getBoundingClientRect(),b=brand.getBoundingClientRect(),c=lang.getBoundingClientRect(),d=row.getBoundingClientRect(),e=title.getBoundingClientRect();return {barHeight:bar.getBoundingClientRect().height,logoWidth:a.width,logoHeight:a.height,logoLoaded:logo.complete&&logo.naturalWidth>0,logoSrc:logo.getAttribute('src'),rowOverflow:Math.max(0,d.left-Math.min(b.left,c.left),Math.max(b.right,c.right)-d.right),overlap:Math.max(0,Math.min(b.right,c.right)-Math.max(b.left,c.left)),nameWidth:e.width,nameOverflow:title.scrollWidth-title.clientWidth,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth}}""")
          m.update(path=p or "/",width=w,status=response.status)
          results.append(m)
          if response.status!=200 or not m["logoLoaded"] or abs(m["logoWidth"]-m["logoHeight"])>1.5 or m["rowOverflow"]>3 or m["overlap"]>2 or m["nameOverflow"]>3:issues.append(m)
          if w in (390,1440):
            await page.locator(".trade-header").screenshot(path=str(out/f"header-{w}-{p.replace('/','-') or 'home'}.png"),timeout=10000)
          if p=="":
            # Exercise actual carousel via dots if available, then inspect each corrected slide.
            for i in range(3,7):
              await page.evaluate("""i=>{const s=[...document.querySelectorAll('#home .slides>.slide')];s.forEach((v,j)=>v.classList.toggle('is-active',j===i));}""",i)
              img=page.locator("#home .slides>.slide").nth(i).locator("img")
              await img.evaluate("(im)=>im.decode()")
              m2=await img.evaluate("""im=>({src:im.getAttribute('src'),loaded:im.complete&&im.naturalWidth>0,fit:getComputedStyle(im).objectFit,box:im.getBoundingClientRect().toJSON()})""")
              if not m2["loaded"] or "official-logo.webp" not in m2["src"] or m2["fit"]!="contain":issues.append({"slide":i+1,"width":w,**m2})
              if w in (390,980,1440):
                await page.locator("#home").screenshot(path=str(out/f"slide-{w}-{i+1}.png"),timeout=10000)
        except Exception as e: issues.append({"path":p,"width":w,"error":str(e)})
      await ctx.close()
    await browser.close()
  report={"header_checks":len(results),"expected":len(paths)*len(sizes),"issues":issues,"results":results}
  (out/"browser-report.json").write_text(json.dumps(report,indent=2))
  print(json.dumps({"header_checks":len(results),"expected":len(paths)*len(sizes),"issues":issues},indent=2))
  if len(results)!=len(paths)*len(sizes) or issues: raise SystemExit(1)
asyncio.run(main())

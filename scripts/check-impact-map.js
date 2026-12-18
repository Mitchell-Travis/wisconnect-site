// Run through Playwright MCP against the local Next.js preview.
async (page, site = 'http://127.0.0.1:3000/') => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const browser = page.context().browser();
  const context = await browser.newContext({hasTouch:true, viewport:{width:1440,height:900}});
  const p = await context.newPage();
  const errors = [];
  p.on('pageerror', error => errors.push(error.message));
  const results = [];
  try {
    await p.goto(site,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#top[data-hero-motion=true]');
    const pins = p.locator('#impact-map [data-place]');
    const panel = p.locator('#impact-map dialog[open]');
    const places = ['Chicago','Brazil','Liberia','Ghana','Vietnam'];
    assert(await pins.count() === places.length, 'All five locations are present');
    for (const [width,height] of [[1440,900],[390,844],[320,568]]) {
      const mobile = width < 761;
      await p.emulateMedia({reducedMotion:mobile ? 'reduce' : 'no-preference'});
      await p.setViewportSize({width,height});
      await p.waitForTimeout(500);
      await p.locator('#impact-map').evaluate(el => el.scrollIntoView({behavior:'instant', block:'center'}));
      await p.waitForTimeout(500);
      const rects = await pins.evaluateAll(nodes => nodes.map(el=>el.getBoundingClientRect().toJSON()));
      assert(rects.every((r,i)=>r.width>=44 && r.height>=44 && rects.slice(0,i).every(prev =>
        r.left>=prev.right || r.right<=prev.left || r.top>=prev.bottom || r.bottom<=prev.top)), 'Separate 44px targets');
      const world = await p.locator('#impact-map > img').boundingBox();
      assert(world.x>=0 && world.x+world.width<=width, 'Show the full world without panning');
      const controls = p.getByRole('group', {name:'Browse map locations'});
      assert(await controls.isVisible() === mobile, 'Location controls only on narrow maps');
      if (mobile) {
        const initial = await pins.evaluateAll(nodes=>nodes.findIndex(node=>node.dataset.active==='true'));
        for (const step of [1,-1]) {
          const x=world.x+world.width/2, y=world.y+world.height*.24;
          await p.mouse.move(x,y);
          await p.mouse.down();
          await p.mouse.move(x-step*90,y,{steps:6});
          await p.mouse.up();
          const expected = places[step===1 ? (initial+1)%places.length : initial];
          await controls.getByRole('button',{name:new RegExp(expected)}).waitFor({timeout:1500});
          assert(!await panel.count(),'Swiping should not open a location');
        }
        await controls.locator('[aria-haspopup="dialog"]').tap();
        await panel.waitFor({timeout:2000});
        assert(await panel.locator('h3').innerText()===places[initial], 'Open highlighted location');
        await panel.getByRole('button',{name:'Close location'}).tap();
      }
      for (const [i,name] of places.entries()) {
        const pin = pins.nth(i);
        if (mobile) await pin.tap({timeout:4000});
        else await pin.click({timeout:4000});
        await panel.waitFor({timeout:3000});
        if (!mobile) await p.waitForTimeout(460);
        assert(await panel.locator('h3').innerText()===name, 'Wrong panel for '+name);
        assert(await panel.evaluate(el=>el.clientWidth===el.scrollWidth && el.contains(document.activeElement)), 'Focus or overflow in '+name);
        const images = panel.locator('img');
        assert(await images.count()>=2, 'Missing outline or location image for '+name);
        await images.last().scrollIntoViewIfNeeded();
        await images.evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
        const links = await panel.locator('a').evaluateAll(anchors=>anchors.map(a=>a.pathname));
        if (name==='Chicago' || name==='Liberia') {
          assert(links.length>0 && links.every(link=>link.includes('/businesses/')), 'Expected business links in '+name);
        } else {
          assert(links.every(link=>!link.includes('/businesses/')), 'Unverified businesses in '+name);
        }
        if (mobile) await panel.getByRole('button',{name:'Close location'}).tap();
        else if (i===0) await p.mouse.click(50,300);
        else await p.keyboard.press('Escape');
        await panel.waitFor({state:'detached',timeout:2000});
        if (!mobile) await p.waitForTimeout(460);
      }
      await pins.first().focus();
      await p.keyboard.press('Enter');
      await panel.waitFor({timeout:3000});
      await p.keyboard.press('Escape');
      assert(await pins.first().evaluate(el=>el===document.activeElement), 'Focus returns to the marker');
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'Page overflow');
      results.push(width);
    }
    assert(!errors.length, errors.join('\n'));
  } finally { await context.close(); }
  return {passedWidths:results,errors};
}

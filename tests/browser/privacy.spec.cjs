const {test,expect}=require('@playwright/test');
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(__dirname,'../..');
const origin='https://drbeyazesyaservisi.com';
const key='dr-privacy-choice';

async function productionFixture(page){
  const measurement=[];
  await page.route('https://drbeyazesyaservisi.com/**',async route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()) return route.fulfill({status:404,body:'Not found'});
    await route.fulfill({path:file});
  });
  await page.route(/googletagmanager\.com|google-analytics\.com|doubleclick\.net/,async route=>{
    measurement.push(route.request().url());
    await route.fulfill({contentType:'application/javascript',body:'window.__measurementStubLoaded=true;'});
  });
  return measurement;
}

test('No measurement before permission; rejection persists and contacts remain available',async({page,context})=>{
  const requests=await productionFixture(page);
  await context.addCookies([{name:'_ga',value:'old-identifier',domain:'.drbeyazesyaservisi.com',path:'/',secure:true}]);
  await page.goto(origin+'/index.html');
  await expect(page.locator('.dr-privacy-banner')).toBeVisible();
  expect(requests).toEqual([]);
  expect(await page.evaluate(()=>window.DR_ANALYTICS_DISABLED)).toBe(true);
  expect((await context.cookies()).filter(c=>c.name.startsWith('_ga'))).toEqual([]);
  await page.getByRole('button',{name:'Yalnızca gerekli',exact:true}).click();
  await expect(page.locator('.dr-privacy-banner')).toBeHidden();
  await expect(page.locator('.hero-actions a[href="tel:+905428912225"]').first()).toBeVisible();
  await page.reload();
  await expect(page.locator('.dr-privacy-banner')).toBeHidden();
  expect(requests).toEqual([]);
});

test('Permission starts measurement once, strips private URL data and can be withdrawn',async({page})=>{
  const requests=await productionFixture(page);
  await page.goto(origin+'/iletisim.html?telefon=SECRET&marka=PRIVATE&cihaz=Buzdolab%C4%B1#randevu');
  await page.getByRole('button',{name:'Ölçüme izin ver',exact:true}).click();
  await expect.poll(()=>requests.length).toBe(1);
  const commands=await page.evaluate(()=>window.dataLayer.map(args=>Array.from(args)));
  const config=commands.find(x=>x[0]==='config');
  expect(config[2].page_location).toBe(origin+'/iletisim.html');
  expect(config[2].allow_google_signals).toBe(false);
  expect(commands.find(x=>x[0]==='consent'&&x[1]==='update')[2]).toMatchObject({analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  await page.locator('footer [data-privacy-open]').click();
  await page.getByRole('button',{name:'Ölçüme izin ver',exact:true}).click();
  expect(requests).toHaveLength(1);
  await page.reload();
  await expect.poll(()=>requests.length).toBe(2);
  await expect(page.locator('.dr-privacy-banner')).toBeHidden();
  await page.locator('footer [data-privacy-open]').click();
  await page.getByRole('button',{name:'Yalnızca gerekli',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>window.DR_ANALYTICS_DISABLED)).toBe(true);
  await expect(page.locator('.dr-privacy-banner')).toBeHidden();
  expect(requests).toHaveLength(2);
});

test('Google Business Profile tags survive only after consent and private data stays out',async({page})=>{
  const requests=await productionFixture(page);
  const tags='utm_source=google&utm_medium=organic&utm_campaign=gbp';
  await page.goto(origin+'/?'+tags+'&utm_content=website&utm_term=PRIVATE&telefon=SECRET&gclid=CLICKID#PRIVATE');
  expect(requests).toEqual([]);
  await page.getByRole('button',{name:'Ölçüme izin ver',exact:true}).click();
  await expect.poll(()=>requests.length).toBe(1);
  const locationForAnalytics=()=>page.evaluate(()=>window.dataLayer.find(x=>x[0]==='config')[2].page_location);
  expect(await locationForAnalytics()).toBe(origin+'/?'+tags+'&utm_content=website');
  await page.goto(origin+'/?'+tags+'&utm_content=PRIVATE');
  expect(await locationForAnalytics()).toBe(origin+'/?'+tags);
  await page.goto(origin+'/?'+tags+'&utm_campaign=PRIVATE&utm_content=website');
  expect(await locationForAnalytics()).toBe(origin+'/');
  await page.goto(origin+'/?utm_source=other&utm_medium=organic&utm_campaign=gbp');
  expect(await locationForAnalytics()).toBe(origin+'/');
});

test('Expired permission and unavailable storage fail closed',async({page})=>{
  const requests=await productionFixture(page);
  await page.addInitScript(({key})=>localStorage.setItem(key,JSON.stringify({version:1,analytics:true,savedAt:Date.now()-181*86400000})),{key});
  await page.goto(origin+'/cerez-politikasi.html');
  await expect(page.locator('.dr-privacy-banner')).toBeVisible();
  expect(requests).toEqual([]);
  await page.addInitScript(()=>{Storage.prototype.getItem=function(){throw new Error('storage blocked');};Storage.prototype.setItem=function(){throw new Error('storage blocked');};});
  await page.reload();
  await expect(page.locator('.dr-privacy-banner')).toBeVisible();
  await page.getByRole('button',{name:'Yalnızca gerekli',exact:true}).click();
  expect(requests).toEqual([]);
});

test('Shared privacy links and policy pages are readable on small screens and dark theme',async({page},testInfo)=>{
  await page.addInitScript(({key})=>{localStorage.setItem(key,JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));localStorage.setItem('dr-theme','dark');},{key});
  for(const file of ['gizlilik-politikasi.html','kvkk-aydinlatma-metni.html','cerez-politikasi.html','en/index.html','blog/buzdolabi-neden-sogutmaz.html']){
    // Blog filenames are checked separately by the complete static link audit.
    if(!fs.existsSync(path.join(root,file))) continue;
    await page.goto('/'+file);
    await expect(page.locator('footer .dr-legal-links a')).toHaveCount(3);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    if(file==='cerez-politikasi.html'){
      await expect(page.locator('[data-privacy-status]')).toContainText('Ölçüm kapalı');
      await page.locator('footer [data-privacy-open]').click();
      await expect(page.getByRole('button',{name:'Yalnızca gerekli',exact:true})).toBeFocused();
      const contrast=await page.locator('.dr-privacy-banner').evaluate(panel=>{
        const luminance=color=>{
          const c=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4));
          return c[0]*0.2126+c[1]*0.7152+c[2]*0.0722;
        };
        const bg=luminance(getComputedStyle(panel).backgroundColor);
        const fg=luminance(getComputedStyle(panel.querySelector('h2')).color);
        return (Math.max(bg,fg)+0.05)/(Math.min(bg,fg)+0.05);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      await page.screenshot({path:testInfo.outputPath('privacy-preferences.png')});
      await page.getByRole('button',{name:'Yalnızca gerekli',exact:true}).press('Escape');
      await expect(page.locator('footer [data-privacy-open]')).toBeFocused();
    }
  }
});

const { Given, When, Then, Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, expect } = require('@playwright/test');
const { createServer } = require('node:http');
const { readFile, mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const target = process.env.ECOLOOP_TARGET || 'app';
assert.ok(['app','web'].includes(target), 'ECOLOOP_TARGET deve ser app ou web');
let browser, server, base;
setDefaultTimeout(30000);
BeforeAll(async function () {
  await mkdir(path.join(root, 'reports'), { recursive: true });
  server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      let file = path.resolve(root, '.' + pathname);
      if (pathname.endsWith('/')) file = path.join(file, 'index.html');
      if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
      const types = { '.html':'text/html; charset=utf-8', '.js':'application/javascript', '.png':'image/png', '.css':'text/css' };
      const data = await readFile(file);
      res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'}).end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  base = 'http://127.0.0.1:' + server.address().port + '/' + target + '/';
  browser = await chromium.launch();
});
AfterAll(async function () {
  try { if (browser) await browser.close(); }
  finally { if (server) await new Promise(resolve => server.close(resolve)); }
});
Before(async function () {
  this.context = await browser.newContext({ viewport: target === 'app' ? {width:390,height:844} : {width:1440,height:900} });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(8000);
  await this.page.goto(base);
});
After(async function ({ pickle, result }) {
  const status = result?.status || 'UNKNOWN';
  const id = (pickle.name.match(/BDD-\d+/) || ['scenario'])[0];
  try {
    if (this.page && status !== Status.PASSED) {
      const png = await this.page.screenshot({fullPage:true});
      await writeFile(path.join(root,'reports',target+'-'+id+'-failure.png'),png);
      await this.attach(png,'image/png');
    }
    await this.attach(JSON.stringify({target,scenario:pickle.name,status,message:result?.message || null}), 'application/json');
  } finally { if (this.context) await this.context.close(); }
});
const act = (w, name) => w.page.locator('button[data-act="'+name+'"]').first();
async function click(w, name) { await act(w,name).click(); }
async function login(w, role='empresa') {
  await w.page.goto(base);
  await click(w,'login');
  await w.page.locator('#role').selectOption(role);
  await click(w,'loginSubmit');
}
async function form(w) { await login(w); await click(w,'new'); }
async function matches(w) { await form(w); await click(w,'classify'); await click(w,'match'); }
async function records(w) { return w.page.evaluate(() => JSON.parse(localStorage.getItem('ecoloop-records') || '[]')); }
Given('que o usuário cadastrou 0 kg', async function () { await form(this); await this.page.locator('#qty').fill('0'); });
When('tentar avançar', async function () { await click(this,'classify'); });
Then('o sistema bloqueia o cadastro e orienta a correção', async function () {
  await expect(this.page.getByRole('alert')).toContainText('Informe uma quantidade maior que zero');
  await expect(this.page.locator('#qty')).toBeVisible();
  assert.equal((await records(this)).length,0);
});
Given('que a confiança da classificação é baixa', async function () { await form(this); await this.page.locator('#low').check(); });
When('o material for analisado', async function () { await click(this,'classify'); });
Then('o sistema oferece revisão manual', async function () {
  await expect(this.page.getByText('Confiança insuficiente.',{exact:false})).toBeVisible();
  await expect(this.page.locator('#manual')).toBeVisible();
  await click(this,'manual'); await expect(act(this,'match')).toBeVisible();
});
Given('que não existem parceiros no raio informado', async function () { await matches(this); await this.page.locator('#range').selectOption('5'); });
When('o usuário buscar correspondências', async function () { await expect(this.page.locator('#range')).toHaveValue('5'); });
Then('o sistema informa a ausência e oferece ampliação da busca', async function () {
  await expect(this.page.getByText('Nenhum parceiro compatível nesta região.',{exact:false})).toBeVisible();
  await expect(act(this,'book')).toHaveCount(0);
  await click(this,'expand'); await expect(this.page.locator('[data-partner]').first()).toBeVisible();
});
Given('que ocorreu falha de conexão', async function () { await matches(this); await this.page.locator('#fail').check(); });
When('o usuário solicitar coleta', async function () { await click(this,'book'); });
Then('nenhum registro será criado e será possível tentar novamente sem duplicação', async function () {
  await expect(this.page.getByRole('alert')).toContainText('Falha de conexão');
  assert.equal((await records(this)).length,0);
  await this.page.locator('#fail').uncheck();
  await click(this,'book');
  await expect(this.page.getByRole('heading',{name:'Coleta registrada!'})).toBeVisible();
  await expect(act(this,'book')).toHaveCount(0);
  assert.equal((await records(this)).length,1);
  await click(this,'logistics'); assert.equal(await this.page.locator('[data-cert]').count(),1);
});
Given('que o usuário selecionou um parceiro compatível', async function () { await matches(this); await this.page.locator('[data-partner]').first().click(); });
When('solicitar a coleta e a cooperativa aceitar e agendar', async function () {
  await click(this,'book');
  await expect(this.page.getByRole('heading',{name:'Coleta registrada!'})).toBeVisible();
  assert.equal((await records(this))[0].status,'Solicitada');
  await login(this,'coop');
  await click(this,'accept:0');
  assert.equal((await records(this))[0].status,'Aceita');
  await click(this,'schedule:0');
});
Then('o sistema gera um registro rastreável com status Agendada', async function () {
  const rs = await records(this);
  assert.equal(rs.length,1); assert.equal(rs[0].status,'Agendada'); assert.match(rs[0].id,/^ECO-\d+$/);
  await expect(this.page.getByText(rs[0].id,{exact:true}).first()).toBeVisible();
});
Given('que a destinação ainda não foi concluída', async function () {
  await matches(this); await click(this,'book'); await click(this,'logistics');
});
When('o usuário consultar o comprovante', async function () { await this.page.locator('[data-cert]').first().click(); });
Then('o sistema impede a emissão até a confirmação', async function () {
  await expect(this.page.getByText('Destinação pendente.',{exact:false})).toBeVisible();
  await expect(act(this,'print')).toHaveCount(0);
  await login(this,'coop'); await click(this,'accept:0'); await click(this,'schedule:0'); await click(this,'receive:0');
  await login(this); await click(this,'logistics'); await this.page.locator('[data-cert]').first().click();
  await expect(act(this,'print')).toBeVisible();
  assert.equal((await records(this))[0].status,'Concluída');
});

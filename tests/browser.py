"""Run after npm run build. Requires Python Playwright and its Chromium.
Serves the release at a repository subpath and shuts down after the checks.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
import json,os
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass

def run_checks():
 with TemporaryDirectory() as root:
  os.symlink(str(Path('dist').resolve()),root+'/planner')
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root));Thread(target=server.serve_forever,daemon=True).start()
  url='http://127.0.0.1:'+str(server.server_port)+'/planner/'
  with sync_playwright() as p:
   b=p.chromium.launch(args=['--no-sandbox']); ctx=b.new_context(viewport={'width':1280,'height':900},reduced_motion='reduce');page=ctx.new_page();errors=[];external=[]
   page.on('pageerror',lambda e:errors.append(str(e))); page.on('request',lambda r:external.append(r.url) if not r.url.startswith('http://127.0.0.1') and not r.url.startswith('data:') else None)
   page.goto(url);page.wait_for_load_state('networkidle'); expect(page.get_by_text('2,180',exact=True)).to_be_visible();nav=lambda i:page.get_by_role('tab').nth(i).click()
   for width in [320,360,390,412,600,768,820,1024,1280,1440,1920]:
    page.set_viewport_size({'width':width,'height':900});
    for i in range(6):
     nav(i);page.wait_for_timeout(40);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'Overflow at {width}px tab {i}'
   for w,h in [(844,390),(600,320),(640,450)]:
    page.set_viewport_size({'width':w,'height':h});nav(0);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   print('PASS: all 66 width/tab combinations and landscape layouts; repository subpath')
   page.set_viewport_size({'width':1280,'height':900});nav(0);page.get_by_role('button',name='Reducer',exact=True).click();page.get_by_label('Goal weight',exact=False).fill('60');expect(page.locator('.metric').first).to_contain_text('108');page.get_by_role('button',name='Balanced',exact=True).click()
   age=page.locator('.field-pair input').first;age.fill('17');expect(page.get_by_text('Your wellbeing comes first.')).to_be_visible()
   for i in range(1,6):nav(i);expect(page.get_by_text('Your wellbeing comes first.')).to_be_visible();assert page.locator('.ring,.metric,.food-row,.big-stat').count()==0
   nav(0);age.fill('22');page.locator('.check-label input').check();nav(4);expect(page.get_by_text('Your wellbeing comes first.')).to_be_visible();nav(0);page.locator('.check-label input').uncheck();print('PASS: calculation changes and global safety gates')
   nav(1);page.get_by_role('button',name='2,200',exact=False).click();page.get_by_role('button',name='Day 7').click();expect(page.get_by_role('button',name='Build a flex meal')).to_be_visible();page.get_by_role('button',name='Log this day',exact=True).click();expect(page.get_by_role('heading',name='Food diary',exact=True)).to_be_visible();assert page.locator('.logged-food').count()>0
   nav(2);page.locator('.grocery-row input').first.check();page.reload();nav(2);expect(page.locator('.grocery-row input').first).to_be_checked();print('PASS: plan logging and persistent groceries')
   nav(3);page.get_by_role('button',name='Add 1 Pizza slice',exact=True).click();expect(page.locator('.soft-note')).to_contain_text('Fits your flex meal');page.get_by_role('button',name='Log this flex meal').click();expect(page.locator('.logged-food').filter(has_text='Pizza slice')).to_be_visible();page.get_by_label('Search foods',exact=True).fill('dahi');expect(page.locator('.food-row').first).to_contain_text('Curd');page.get_by_role('button',name='Add Curd (dahi) to Breakfast',exact=True).click();page.get_by_label('Search foods',exact=True).fill('');page.get_by_role('button',name='Add your own food',exact=True).click();page.get_by_label('Food name',exact=True).fill('Home dal');page.get_by_label('Serving label',exact=True).fill('1 small bowl');page.get_by_label('Calories per serving').fill('120');page.get_by_label('Protein (g)',exact=True).fill('8');page.get_by_role('button',name='Save food',exact=True).click();page.get_by_role('button',name='Add Home dal to Breakfast',exact=True).click();assert page.locator('.logged-food').filter(has_text='Home dal').count()==1
   page.locator('.food-row').filter(has_text='Home dal').get_by_role('button',name='Edit',exact=True).click();page.get_by_label('Protein (g)',exact=True).fill('9');page.get_by_role('button',name='Save food',exact=True).click();page.get_by_label('Weight (kg)',exact=True).fill('68.1');page.get_by_role('button',name='Save weigh-in').click();print('PASS: cravings, search, custom food create/edit/log and weigh-in')
   nav(5);page.get_by_label('Use my diary weigh-ins').uncheck();page.get_by_label('Previous week',exact=True).fill('68, 68.1');page.get_by_label('Latest week',exact=True).fill('68, 67.9');expect(page.locator('.soft-note')).to_contain_text('Change nothing.');page.get_by_label('Latest week',exact=True).fill('12, bad');expect(page.get_by_text('Use comma-separated weights',exact=False)).to_be_visible();print('PASS: weekly check and invalid-list validation')
   nav(0);page.get_by_role('button',name='Switch to dark mode').click();assert page.locator('html').get_attribute('data-theme')=='dark';page.get_by_role('button',name='Switch to light mode').click();page.get_by_role('tab').first.focus();page.keyboard.press('ArrowRight');expect(page.get_by_role('tab').nth(1)).to_have_attribute('aria-selected','true');print('PASS: dark mode and keyboard tablist')
   page.get_by_role('button',name='Data & backups').click();
   with page.expect_download() as dl:page.get_by_role('button',name='Export JSON',exact=True).click()
   filename=root+'/backup.json';dl.value.save_as(filename);backup=json.load(open(filename));assert len(backup['entries'])>0
   with page.expect_download() as csv:page.get_by_role('button',name='Export CSV',exact=True).click()
   csv.value.save_as(root+'/report.csv');assert '"date","slot","food"' in open(root+'/report.csv').read()
   page.get_by_role('button',name='Clear my data',exact=True).click();page.get_by_role('button',name='Keep my data').click();page.locator('input[type=file]').set_input_files(filename);expect(page.get_by_text('Preview your backup')).to_be_visible();page.get_by_role('button',name='Merge backup').click();saved=page.evaluate("JSON.parse(localStorage.getItem('fit-without-saying-no:v1'))");assert len(saved['entries'])==len(backup['entries']);print('PASS: JSON/CSV download, backup preview and idempotent merge')
   page.get_by_role('button',name='Clear my data',exact=True).click();page.get_by_role('button',name='Yes, clear my data').click();assert page.evaluate("JSON.parse(localStorage.getItem('fit-without-saying-no:v1')).entries.length")==0
   page.evaluate('navigator.serviceWorker.ready');ctx.set_offline(True);page.reload();nav(4);expect(page.get_by_role('heading',name='Food diary',exact=True)).to_be_visible();page.get_by_label('Search foods',exact=True).fill('dahi');expect(page.locator('.food-row').first).to_contain_text('Curd');ctx.set_offline(False);print('PASS: confirmed clear and fully offline lazy diary')
   nav(0);page.set_viewport_size({'width':1440,'height':1000});page.screenshot(path='/tmp/planner-final-desktop.png');page.set_viewport_size({'width':390,'height':844});page.screenshot(path='/tmp/planner-final-mobile.png');assert not errors,errors;assert not external,external
   restricted=b.new_context();restricted.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('Unavailable')}})");rp=restricted.new_page();rp.goto(url);expect(rp.get_by_text('Browser storage is unavailable.',exact=False)).to_be_visible();expect(rp.get_by_text('2,180',exact=True)).to_be_visible();print('PASS: storage-unavailable fallback, no external requests, no page exceptions');b.close()
  server.shutdown()
if __name__=='__main__':run_checks()

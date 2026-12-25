"""Run against an existing static server with Python Playwright and Chromium."""
from shutil import which
from sys import argv
from playwright.sync_api import sync_playwright, expect

url = argv[1] if len(argv) > 1 else 'http://127.0.0.1:3000/'
errors = []


def start(browser, width, height, touch=False):
    page = browser.new_page(viewport={'width': width, 'height': height},
                            has_touch=touch, reduced_motion='reduce')
    page.set_default_timeout(3500)
    page.on('pageerror', lambda error: errors.append(str(error)))
    return page


def open_menu(t):
    t.locator('#menu').click()
    expect(t.locator('dialog')).to_be_visible()


def theme(t, name):
    open_menu(t)
    t.locator('[data-page="themes"]').click()
    t.locator(f'[data-theme-id="{name}"]').click()


def scene(t, name):
    expect(t.locator('body')).to_have_attribute('data-scene', name)
    expect(t.locator('#world')).to_be_visible()


def tour(b):
    t = start(b, 1366, 768)
    fetched = []
    t.on('request', lambda r: fetched.append(r.url.split('/')[-1]))
    t.goto(url)
    scene(t, 'town')
    expect(t.locator('.intro')).to_have_count(0)
    assert 'town.webp' in fetched and not {'gallery.webp', 'lab.webp', 'archive.webp', 'hill.webp'} & set(fetched)
    t.locator('.door.gallery').hover()
    expect(t.locator('.gallery .tip')).to_be_visible()
    t.locator('.gallery').click()
    scene(t, 'gallery')
    t.locator('.project').click()
    expect(t.locator('article')).to_contain_text('Unity')
    t.locator('article a[href="#/archive"]').click()
    scene(t, 'archive')
    t.locator('.row').last.click()
    expect(t.locator('article')).to_contain_text('旧博客')
    article = t.url
    for key in ('night', 'dawn', 'adventure'):
        theme(t, key)
        expect(t.locator('body')).to_have_attribute('data-theme', key)
        expect(t.locator('article')).to_contain_text('旧博客')
        assert t.url == article
        t.reload()
        scene(t, 'archive')
        expect(t.locator('body')).to_have_attribute('data-theme', key)
    t.locator('article a[href="#/hill"]').click()
    scene(t, 'hill')
    t.locator('.memory a').click()
    scene(t, 'town')
    t.locator('.lab').click()
    scene(t, 'lab')
    expect(t.locator('.empty')).to_have_text('魔法实验正在筹备中')
    for _ in range(10):
        t.locator('.momo').click()
    expect(t.locator('.bubble')).to_contain_text('恭喜')
    t.locator('#back').click()
    scene(t, 'town')
    open_menu(t)
    t.keyboard.press('Escape')
    expect(t.locator('dialog')).to_be_hidden()
    open_menu(t)
    t.mouse.click(10, 10)
    expect(t.locator('dialog')).to_be_hidden()
    open_menu(t)
    t.locator('[data-page="settings"]').click()
    t.locator('[data-motion="quiet"]').click()
    t.keyboard.press('Escape')
    t.emulate_media(reduced_motion='no-preference')
    t.reload()
    scene(t, 'town')
    assert not t.locator('body.light').count()
    open_menu(t)
    t.locator('[data-page="settings"]').click()
    t.locator('[data-motion="light"]').click()
    expect(t.locator('body.light')).to_have_count(1)
    t.keyboard.press('Escape')
    open_menu(t)
    t.locator('[data-page="hide"]').click()
    expect(t.locator('#menu')).to_be_hidden()
    expect(t.locator('.marker').first).to_be_hidden()
    t.keyboard.press('Escape')
    expect(t.locator('#menu')).to_be_visible()
    t.locator('.door.hill').click()
    scene(t, 'hill')
    t.locator('.distant').click()
    scene(t, 'town')
    t.close()


def mobile(b):
    t = start(b, 390, 844, True)
    t.goto(url)
    scene(t, 'town')
    expect(t.locator('.hint')).to_be_visible()
    expect(t.locator('.lab .tip')).to_be_visible()
    street = t.locator('.street')
    pos = street.evaluate('s=>s.scrollLeft')
    assert pos > 0
    # Send a touch drag through the central building, not a scripted scroll.
    session = t.context.new_cdp_session(t)
    for event, xs in [('touchStart', [340]), ('touchMove', range(330, 25, -20)), ('touchEnd', [0])]:
        for x in xs:
            session.send('Input.dispatchTouchEvent', {'type': event, 'touchPoints': [{'x': x, 'y': 390}] if x else []})
    t.wait_for_function("x=>document.querySelector('.street').scrollLeft>x+100", arg=pos)
    street.evaluate('s=>s.scrollLeft=s.scrollWidth')
    t.locator('.door.archive').tap()
    scene(t, 'archive')
    t.locator('#back').tap()
    scene(t, 'town')
    expect(t.locator('.hint')).to_have_count(0)
    open_menu(t)
    t.locator('dialog a[href="#/gallery"]').tap()
    scene(t, 'gallery')
    t.set_viewport_size({'width':844,'height':390})
    t.locator('.project').tap()
    expect(t.locator('article')).to_be_visible()
    t.close()


def fallback(b):
    t = start(b, 1024, 768)
    t.goto(url)
    scene(t, 'town')
    theme(t, 'night')
    t.route('**/scenes/town.webp', lambda r: r.abort())
    theme(t, 'adventure')
    expect(t.locator('#message')).to_contain_text('保留原主题')
    expect(t.locator('body')).to_have_attribute('data-theme', 'night')
    t.close()
    t = start(b, 768, 1024)
    t.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})")
    t.route('**/scenes/archive.webp', lambda r: r.abort())
    t.goto(url + '#/archive/0.1.0')
    expect(t.locator('body')).to_have_attribute('data-theme', 'night')
    expect(t.locator('article')).to_contain_text('委托')
    t.close()


def sizes(b):
    t = start(b, 320, 568)
    t.goto(url)
    scene(t, 'town')
    for width, height in [(320,568),(390,844),(768,1024),(568,320),(1024,768),(1440,900),(2560,1080)]:
        t.set_viewport_size(dict(width=width, height=height))
        for key in ('gallery/foli', 'lab', 'archive', 'hill', 'town'):
            t.goto(url + '#/' + key)
            scene(t, key.split('/')[0])
            if key == 'gallery/foli':
                expect(t.locator('article')).to_be_visible()
            t.evaluate("document.fonts.ready")
            assert t.evaluate("""() => {
              const panel = document.querySelector('.board')
              const paper = document.querySelector('.paper')
              if (!panel) return document.documentElement.scrollWidth <= innerWidth
              const rect = panel.getBoundingClientRect()
              const momo = document.querySelector('.momo').getBoundingClientRect()
              return rect.top >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth &&
                (rect.bottom <= momo.top || rect.right <= momo.left) &&
                paper.scrollWidth <= paper.clientWidth + 1
            }"""), (width, height, key)
    t.close()


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'))
    for check in (tour, mobile, fallback, sizes):
        check(browser)
        print(check.__name__, 'passed')
    assert not errors, errors
    browser.close()

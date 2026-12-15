"""Browser smoke test for a local server or the live GitHub Pages site.
Install Playwright and Chromium, or set CHROMIUM to a Chromium executable.
Usage: python tests/smoke.py https://example.github.io/bobo-game/
"""
import os, sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8787/"
with sync_playwright() as p:
    flags = ["--enable-webgl", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    chrome = os.getenv("CHROMIUM")
    browser = p.chromium.launch(executable_path=chrome or None, args=flags)
    for device in ("desktop", "mobile"):
        mobile = device == "mobile"
        ctx = browser.new_context(**(p.devices["Pixel 7"] if mobile else {"viewport": {"width": 1000, "height": 680}}))
        page = ctx.new_page()
        errors, requests = [], {}
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("requestfailed", lambda request: errors.append(f"{request.url}: {request.failure}") if request.failure != "net::ERR_ABORTED" else None)
        page.on("response", lambda response: requests.update({response.url: response.status}))
        page.goto(url, wait_until="domcontentloaded", timeout=60000)
        expect(page).to_have_title("BOBO — Beyond the Stars / Nightfall V9.0", timeout=60000)
        page.wait_for_function("document.body.dataset.assets", timeout=60000)
        assets = page.evaluate("assetStatus")
        assert len(assets) == 21 and set(assets.values()) == {"ready"}, assets
        assert page.evaluate("r.getContext().getParameter(r.getContext().VERSION)").startswith("WebGL")
        page.locator("#start").click()
        page.wait_for_function("!score.paused && !narration.paused && score.currentTime > 0 && narration.currentTime > 0", timeout=15000)
        page.locator("#snd").click()
        assert page.evaluate("score.paused && narration.paused && muted")
        page.locator("#snd").click()
        page.wait_for_function("!score.paused", timeout=10000)
        if mobile:
            expect(page.locator("#stick")).to_be_visible()
            expect(page.locator("#act")).to_be_visible()
            # Send physical touch events via CDP so pointer capture matches a touchscreen.
            ses = ctx.new_cdp_session(page)
            def touch(kind, points):
                ses.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y} for x, y in points]})
            before = page.evaluate("cam.position.z")
            stick = page.locator("#stick").bounding_box()
            x, y = stick["x"] + stick["width"]/2, stick["y"] + stick["height"]/2
            touch("touchStart", [(x,y)]); touch("touchMove",[(x,y-38)])
            page.wait_for_function("z=>cam.position.z<z-.05",arg=before,timeout=10000)
            touch("touchEnd", [])
            before = page.evaluate("yaw")
            touch("touchStart",[(210,350)]);touch("touchMove",[(263,350)]);touch("touchEnd",[])
            assert abs(page.evaluate("yaw") - before) > .1
        else:
            before = page.evaluate("cam.position.z")
            page.keyboard.down("w")
            page.wait_for_function("z=>cam.position.z<z-.05",arg=before,timeout=10000)
            page.keyboard.up("w")
            page.mouse.move(520,360);page.mouse.down();page.mouse.move(565,360);page.mouse.up()
            assert abs(page.evaluate("yaw")) > .1

        # Position and aim only; actual investigation still goes through the live raycast and input.
        def approach(id):
            xyz = {
                "letter": [-2.80,1.65,-2.78], "portrait":[3.8,1.65,-5.22],
                "music":[4.20,1.65,-.70], "safe":[3.80,1.65,-4.18],
                "astro":[0,1.65,-3.24], "door":[0,1.65,5.7]
            }[id]
            page.evaluate("""([id, xyz])=>{
                cam.position.set(...xyz);
                const union=new THREE.Box3();
                for(const o of objects.filter(o=>o.userData.id===id))union.union(new THREE.Box3().setFromObject(o));
                const center=union.getCenter(new THREE.Vector3());
                const dir=center.sub(cam.position).normalize();
                yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(dir.y);
            }""",[id,xyz])
            page.wait_for_function("id=>target?.userData?.id===id",arg=id,timeout=12000)
            if mobile: page.locator("#act").tap()
            else: page.keyboard.press("e")
            expect(page.locator("#panel")).to_be_visible()
        def leave():
            page.get_by_role("button",name="返回探索").click()
        def answer(s, button):
            page.locator("#answer").fill(s)
            page.get_by_role("button",name=button).click()
        approach("door")
        expect(page.get_by_role("button",name="回应 BOBO")).to_have_count(0)
        leave()
        approach("safe");answer("0719","解锁")
        expect(page.locator("#feedback")).to_contain_text("校准失败");leave()
        approach("letter"); expect(page.locator("#content")).to_contain_text("七月十九日");leave()
        approach("portrait");expect(page.locator("#content")).to_contain_text("猎户座")
        page.wait_for_function("document.querySelector('#portrait').naturalWidth>0")
        leave()
        approach("music")
        page.wait_for_function("!musicBox.paused && musicBox.currentTime > 0", timeout=10000)
        leave()
        approach("safe");answer("0000","解锁");expect(page.locator("#feedback")).to_contain_text("校准失败")
        answer("0719","解锁");expect(page.locator("#content")).to_contain_text("猎户座，213");leave()
        approach("astro");answer("天琴座123","校准");expect(page.locator("#feedback")).to_contain_text("校准失败")
        answer("猎户座213","校准");expect(page.locator("#content")).to_contain_text("返回地球");leave()
        expect(page.locator("#goal")).to_contain_text("5 / 5")
        approach("door");page.get_by_role("button",name="回应 BOBO").click()
        expect(page.locator("#panel")).to_contain_text("TRUE END")
        bad = {k:v for k,v in requests.items() if "/assets/" in k and v >= 400}
        assert not bad, bad
        assert not errors, errors
        print(f"{device}: {len(assets)} scene loads, audio/mute, physical controls, 5 clues and true ending: PASS", flush=True)
        ctx.close()
    browser.close()

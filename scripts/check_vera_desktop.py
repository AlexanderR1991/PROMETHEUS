"""Exercise the built desktop with local Chromium, without a test dependency."""
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import shutil
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import unquote, urlsplit

from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / "dist"
PREFIX = "/PROMETHEUS/"
HARNESS = r"""<!doctype html><meta charset="utf-8">
<body data-result="pending">
<iframe data-shell="de" width="1366" height="768" src="index.html"></iframe>
<iframe data-shell="en" width="320" height="640" src="index.html?lang=en"></iframe>
<iframe width="1366" height="850" src="de/vera-os/"></iframe>
<iframe width="390" height="810" src="en/vera-os/"></iframe>
<iframe width="320" height="700" src="de/vera-os/"></iframe>
<iframe data-link="neustart" width="320" height="700" src="de/vera-os/#neustart"></iframe>
<iframe data-link="raum" width="390" height="810" src="en/vera-os/#raum"></iframe>
<iframe data-link="schreibtisch" width="1366" height="850" src="de/vera-os/#schreibtisch"></iframe>
<script>
window.onload=async()=>{
  const results=[];
  try {
    for(const frame of document.querySelectorAll("iframe")){
      const doc=frame.contentDocument, w=frame.contentWindow;
      const one=q=>doc.querySelector(q), click=q=>one(q).click();
      const all=q=>[...doc.querySelectorAll(q)];
      const check=(v,name)=>{if(!v) throw Error(frame.width+" "+name)};
      const id=frame.dataset.link, de=doc.documentElement.lang==="de";
      if(frame.dataset.shell){
        check(doc.documentElement.lang===frame.dataset.shell, "desktop language");
        const mode=()=>doc.body.dataset.mode;
        const apps=["studio","notes","terminal","updates","access","lab","share"];
        const launch=app=>click('.node[data-launch="'+app+'"]');
        check(mode()==="orbit" && !one(".window"),"start on the orbit without open windows");
        const sky=one("canvas#horizon");
        check(sky && sky.width && sky.height && sky.clientWidth && sky.clientHeight,"visible horizon");
        check(all(".node[data-launch]").length===apps.length,"seven orbit targets");
        function reachable(selector){
          const button=one(selector);
          check(button && button.tabIndex>=0 && !button.matches(":disabled"),selector+" focusable");
          const r=button.getBoundingClientRect();
          check(r.width>0 && r.height>0 && r.left>=-1 && r.top>=-1 &&
            r.right<=w.innerWidth+1 && r.bottom<=w.innerHeight+1,selector+" fits viewport");
          const hit=doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
          check(button.contains(hit),selector+" unobstructed");
        }
        for(const app of apps)reachable('.node[data-launch="'+app+'"]');
        reachable("#core");
        click("#core");
        const palette=one("#palette");
        check(palette.open && palette.contains(doc.activeElement),"core opens the command palette");
        // Request the same cancelable close as Escape. Synthetic key events do not trigger it.
        palette.requestClose();
        check(!palette.open && mode()==="orbit","dismiss the palette without opening a window");
        launch("studio");
        check(mode()==="work" && one(".win-studio.active"),"open the studio from the orbit");
        check(all("[data-app]").length===7,"seven working app launchers");
        click("[data-value=dock]");
        click("[data-value=ice]");
        click("[data-app=notes]");
        const note=one("textarea");
        note.value="test-private-note";
        note.dispatchEvent(new w.Event("input"));
        click(".brand");
        check(mode()==="orbit" && one(".win-studio") && one(".win-notes"),"home keeps workspace windows");
        launch("notes");
        check(mode()==="work" && one(".win-notes.active textarea")===note &&
          note.value==="test-private-note","resume the same note from the orbit");
        check(all(".win-notes").length===1,"resume without duplicate windows");
        click("[data-app=share]");
        const url=new URL(one("[data-share-url]").value);
        const data=JSON.parse(new URLSearchParams(url.hash.slice(1)).get("profile"));
        check(data.accent==="ice" && data.layout==="dock" && !url.href.includes(note.value),"only display preferences travel");
        check(new URL(one("[data-issue]").href).searchParams.get("body").includes(url.href),"proposal is reproducible");
        click("[data-app=updates]");
        click("[data-control=reset]");
        click("[data-control=fault]");
        click("[data-control=stage]");
        click("[data-control=boot]");
        check(one(".pl-failed") && one(".pl-live"),"previous version preserved");
        click("[data-app=access]");
        click(".win-access [data-control=reset]");
        click("[data-control=open]");
        click("[data-control=once]");
        click("[data-control=open]");
        check(one("[data-control=grant]"),"one-time grant expires");
        click("[data-control=deny]");
        click("[data-app=studio]");
        click("[data-value=tile]");
        if(+frame.width>700)check(all(".tiled").length>1,"windows tile");
        click("[data-value=bar]");
        check(doc.body.dataset.layout==="bar","switch panel");
        check(one(".win-studio .content").scrollWidth<=one(".win-studio .content").clientWidth,"controls fit");
        const stored=()=>w.localStorage.getItem("prometheus.desktop");
        const before=stored();
        const link=wall=>{
          w.history.replaceState(null,"","#profile="+encodeURIComponent(JSON.stringify({...data,wall})));
          w.dispatchEvent(new w.HashChangeEvent("hashchange"));
          check(doc.body.dataset.wall===wall && !one(".shared").hidden,"preview "+wall);
        };
        link("ember");
        link("iris");
        click(".brand");
        click("[data-form=bloom]");
        check(stored()===before,"changing a shared scene does not overwrite local settings");
        launch("studio");
        click(".shared .quiet");
        check(doc.body.dataset.layout==="bar" && !w.location.hash,"restore local settings");
        link("sphere");
        click(".shared .action");
        check(JSON.parse(stored()).wall==="sphere" && !w.location.hash,"save only on confirmation");
        results.push("orbit + shell "+frame.width);
        continue;
      }
      check(one("[data-playground]").href===new URL(de?"../../":"../../?lang=en",doc.URL).href,"playground link");
      if(id) {
        const panel=one("#"+id);
        check(panel.getBoundingClientRect().height>0,"deep link visible: "+id);
        check(one("[data-language]").hash==="#"+id,"language keeps section: "+id);
        results.push(id);
        continue;
      }
      check(one("[data-unity][data-vu-ready]"),"unity mounted");
      check(!one("#vorschau").open && !one("#entwicklung").open,"short first view");
      const total=()=>one("[data-vu-total]").textContent;
      const chosen=()=>one('[data-vu-option][aria-current="true"]').dataset.vuOption;
      const missing=()=>doc.querySelectorAll("[data-vu-row][data-missing]").length;
      check(total()==="5 / 5" && chosen()==="7" && !missing(),"first match");
      click('[data-vu-rule="one"]');
      check(total()==="3 / 5" && chosen()==="2" && missing()===2,"one interface");
      check(one("[data-vu-current]").textContent===one('[data-vu-rule="one"] span').textContent,"table rule");
      check(one('[data-vu-line="4"][data-missing]') && one('[data-vu-arc="0"][data-missing]'),"broken paths");
      click('[data-vu-rule="many"]');
      click('[data-vu-pick="3"]');
      check(total()==="4 / 5" && missing()===1 && one('[data-vu-row="2"][data-missing]'),"other stays open");
      click(".vu-math > summary");
      check(one(".vu-math").open && chosen()==="5" && one('[data-vu-option="7"] td').textContent==="4 / 5","live proof");
      for(const q of [".vu-wrap",".vu-choice",".vu-decision",".vu-math",".vu-network"]){
        check(one(q).scrollWidth<=one(q).clientWidth+2,q+" overflow");
      }
      for(const i of [0,2]){
        click('[data-vu-pick="'+i+'"]');
        check(total()==="5 / 5" && chosen()==="5" && !missing(),"fewest desktops");
      }
      if(frame.width==="320"){
        click('[data-vu-rule="one"]');
        doc.documentElement.style.fontSize="20px";
        for(const row of doc.querySelectorAll("[data-vu-row]")){
          check(row.scrollHeight<=row.clientHeight+1,"profile height at larger font");
        }
        check(one(".vu-wrap").scrollWidth<=one(".vu-wrap").clientWidth+2,"trial at larger font");
        doc.documentElement.style.removeProperty("font-size");
        click('[data-vu-rule="many"]');
      }
      click('[data-vu-pick="1"]');
      click(".vu-math > summary");
      click("#vorschau > summary");
      click("#entwicklung > summary");
      check(one(".vs-ready"),"workspace mounted");
      const room=one("[data-space]");
      const get=q=>room.querySelector(q);
      const touch=q=>get(q).click();
      const notes=()=>room.querySelectorAll("[data-slot]:not([hidden])").length;
      check(room.dataset.mode==="time" && !get("[data-flow]").hidden,"product first");
      check(get("[data-formula]").textContent==="25 + 55 = 80 min","live calculation");
      check(get("[data-tasks]").children.length===5&&get("[data-strip]").children.length===2,"timeline");
      const fits=q=>get(q).scrollWidth<=get(q).clientWidth+2;
      for(const q of [".vf-screen",".vf-main",".vf-card",".vf-dock",".vf-method"])check(fits(q),q+" overflow");
      touch("[data-propose]");
      check(get("[data-amount]").textContent==="30"&&get("[data-strip]").children.length===3,"next meaningful change");
      touch("[data-revert]");
      check(get("[data-amount]").textContent==="25","undo time");
      touch('[data-view="lens"]');
      check(get("[data-mean]").textContent==="16"&&get("[data-median]").textContent==="15","note statistics");
      touch("[data-low]");
      check(get("[data-value]").textContent==="5","inspect minimum");
      check(get("[data-comparison]").textContent==="5 − 16 ≈ -11","live distance to mean");
      check(get(".vf-about-data").offsetWidth>0&&!get("[data-formula]").offsetWidth,"data explanation");
      touch("[data-high]");
      check(get("[data-value]").textContent==="30","inspect maximum");
      for(const q of [".vf-data",".vf-chart",".vf-stats"])check(fits(q),q+" overflow");
      touch('[data-view="pins"]');
      check(!get(".vs-stage").hidden,"alternate pinboard");
      check(notes()===5 && room.querySelectorAll("[data-chosen]").length===2,"example");
      check(get("[data-result]").textContent.includes("25 min"),"time allocation");
      for(const q of [".vs-head",".vs-bottom",".vs-stage",".vs-centre",".vs-tools"]){
        const el=get(q);
        check(el.scrollWidth<=el.clientWidth+2,q+" overflow");
      }
      check(get(".vs-earth").getBoundingClientRect().width>55,"visual pin");
      const scrub=get("[data-scrub]");
      const adjust=value=>{scrub.value=value;scrub.dispatchEvent(new w.Event("input"));};
      adjust(5);
      check(get("[data-budget]").textContent==="5" && get('[data-slot="4"]').hasAttribute("data-chosen"),"minute input");
      adjust(25);
      touch('[data-slot="1"] [data-pin]');
      check(room.hasAttribute("data-short")&&get("[data-begin]").disabled,"required 30 minutes");
      touch('[data-delta="5"]');
      check(!room.hasAttribute("data-short")&&get("[data-budget]").textContent==="30","update plan");
      const now=w.Date.now;
      let moment=100000;
      w.Date.now=()=>moment;
      touch("[data-begin]");
      check(get(".vs-paper").open && get("[data-left]").textContent==="30:00","focus starts");
      moment+=93000;
      touch("[data-pause]");
      check(get("[data-left]").textContent==="28:27","elapsed focus time");
      moment+=60000;
      touch("[data-close]");
      check(get("[data-result]").textContent.includes("29 min"),"paused note rounds up");
      touch('[data-slot="1"] [data-edit]');
      touch("[data-here]");
      check(get("[data-left]").textContent==="28:27" && !get(".vs-form aside").offsetWidth,"resume in place");
      touch("[data-close]");
      w.Date.now=now;
      touch("[data-reason]");
      check(get(".vs-read").open && get("[data-list]").children.length===5,"explanation");
      get(".vs-read").close();
      touch("[data-switch]");
      check(!notes(),"separate personal space");
      touch("[data-new]");
      get("[data-title]").value="Test <em>note</em>";
      get("[data-body]").value="Stored as text";
      get("[data-duration]").value=12;
      touch("[data-close]");
      check(notes()===1 && !get(".vs-name em") && get(".vs-name").textContent.includes("<em>"),"new plain note");
      check(get("[data-formula]").textContent==="12 + 0 = 12 min","personal calculation");
      touch('[data-view="lens"]');
      check(get("[data-mean]").textContent==="12","personal data isolated");
      touch('[data-view="pins"]');
      touch("[data-immersive]");
      check(one(".vs-theatre").open,"large space");
      touch('[data-slot="0"] [data-edit]');
      check(get("[data-body]").value==="Stored as text","reopen");
      touch("[data-here]");
      check(get("[data-left]").textContent==="12:00","independent note clock");
      touch("[data-finish]");
      check(get("[data-begin]").disabled,"completion");
      touch("[data-immersive]");
      touch("[data-switch]");
      check(notes()===5 && !one(".vs-theatre").open,"back to example");
      click(".window-edition > summary");
      check(one(".desk-ready"),"mount");
      check(one(".vdesk-sky").naturalWidth===1920,"wallpaper");
      check(one('meta[property="og:image"]').content.endsWith("/images/vera-humanity.png"),"link preview");
      const inside=(a,b)=>a.left>=b.left-1 && a.right<=b.right+1 && a.top>=b.top-1 && a.bottom<=b.bottom+1;
      const bounds=q=>one(q).getBoundingClientRect();
      check(one(".humanity-sky img").naturalWidth===1983,"opening image");
      check(inside(bounds(".humanity-star"),bounds(".humanity-sky")),"central star");
      for(const q of [".humanity-type",".humanity-action",".vdesk-angle",".assembly-grid"]) {
        const el=one(q);
        check(el.scrollWidth<=el.clientWidth+1,q+" horizontal overflow");
      }
      for(const id of ["01","02","03","04"]){
        const selector='[data-stage="'+id+'"]';
        click(selector+" summary");
        check(one(selector).open && w.getComputedStyle(one('[data-plate="'+id+'"]')).color!==
          w.getComputedStyle(one(".assembly svg")).color,"blueprint "+id);
      }
      for(const angle of [0,37,73]){
        click('.vdesk-angle [data-tilt="'+angle+'"]');
        const src=one(".vdesk-sky").src;
        check(src.endsWith("vera-eclipse-"+angle+".png") && one("[data-wallpaper]").href===src &&
          one("[data-plate-download]").href===src,"camera angle and download "+angle);
      }
      const screen=bounds(".vdesk-frame");
      check(inside(bounds(".vdesk-dock"),screen),"dock bounds");
      function active(id){
        const win=one("[data-top][data-window]");
        check(win && !win.hidden && win.dataset.window===id,id+" active");
        check(inside(win.getBoundingClientRect(),screen),id+" bounds");
        const body=win.querySelector(".vdesk-body");
        check(body.scrollWidth<=body.clientWidth+1,id+" horizontal overflow");
      }
      active("vera");
      check(inside(bounds("[data-open=orbit]"),screen),"first action");
      check(inside(bounds("[data-open=settings]"),screen),"settings action");
      check(inside(bounds("[data-expand]"),screen),"expand action");
      click("[data-open=orbit]");
      active("orbit");
      click('[data-path="37"]');
      check(!one('[data-route-view="37"]').hidden,"orbit");
      click("[data-app=files]");
      active("files");
      one("#desk-note").value="Vera";
      click("[data-file=profile]");
      check(one("[data-profile]").textContent.includes("plasma"),"profile");
      click("[data-app=terminal]");
      active("terminal");
      one("#desk-command").value="37";
      one("[data-prompt]").requestSubmit();
      check(one("[data-output]").textContent.includes("reached=1200 cycles=1"),"terminal");
      click("[data-top] [data-action=max]");
      check(one("[data-top]").hasAttribute("data-full"),"maximise");
      click("[data-top] [data-action=min]");
      active("files");
      click("[data-file=note]");
      check(one("#desk-note").value==="Vera","preserve note after minimising terminal");
      click("[data-app=settings]");
      active("settings");
      click("[data-colour=nova]");
      check(w.getComputedStyle(one(".vdesk-sky")).filter!=="none","colour");
      click('.vdesk-settings [data-tilt="37"]');
      check(one(".vdesk-sky").src.endsWith("vera-eclipse-37.png"),"settings angle");
      click("[data-light]");
      if(+frame.width>800){
        click("[data-side]");
        check(bounds(".vdesk-dock").height>bounds(".vdesk-dock").width,"side dock");
      }
      click("[data-restore]");
      check(one(".vdesk-sky").src.endsWith("vera-eclipse-73.png"),"default angle");
      active("vera");
      check(one("#desk-note").value==="Vera","preserve note");
      click("[data-expand]");
      check(one(".vdesk-shell dialog").open,"large view");
      click("[data-collapse]");
      check(!one(".vdesk-shell dialog").open,"exit");
      click('[data-world="2"] summary');
      check(w.getComputedStyle(one('[data-piece="2"] use')).opacity==="1" &&
        Number(w.getComputedStyle(one('[data-piece="1"] use')).opacity)<.3,"thread highlight");
      results.push(frame.width+"px "+doc.documentElement.lang);
    }
    document.body.dataset.result="ok";
  }catch(e){results.push(String(e));document.body.dataset.result="failed"}
  document.body.textContent=results.join(" / ");
};
</script>"""


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if not path.startswith(PREFIX):
            return self.send_error(404)
        if path == PREFIX:
            data, kind = HARNESS.encode(), "text/html"
        else:
            file = (DIST / path[len(PREFIX):]).resolve()
            if file.is_dir():
                file = (file / "index.html").resolve()
            if not file.is_relative_to(DIST.resolve()) or not file.is_file():
                return self.send_error(404)
            data = file.read_bytes()
            kind = mimetypes.guess_type(file)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Content-Security-Policy", "default-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'")
        self.end_headers()
        self.wfile.write(data)


def check_desktop():
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome:
        print("Desktop browser test skipped, Chrome not installed")
        return
    with TemporaryDirectory() as profile, ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            url = f"http://127.0.0.1:{server.server_port}{PREFIX}"
            result = subprocess.run([chrome, "--headless", "--no-first-run",
                "--disable-background-networking", "--disable-extensions",
                "--user-data-dir="+profile, "--virtual-time-budget=7000", "--dump-dom", url],
                timeout=45, capture_output=True, text=True,
                env={k:os.environ[k] for k in ("PATH","HOME","LANG","TMPDIR") if k in os.environ})
        finally:
            server.shutdown()
        if result.returncode or 'data-result="ok"' not in result.stdout:
            raise RuntimeError("Desktop browser test failed "+result.stdout[:350]+" "+result.stderr[-500:])
        print("PROMETHEUS desktop OK · orbit and resume DE 1366px / EN 320px · lab DE 1366px / EN 390px / DE 320px · deep links, preferences, planner, workspace, blueprint, console, themes and windows")


if __name__ == "__main__":
    check_desktop()

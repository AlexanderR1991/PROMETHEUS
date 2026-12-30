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
PREFIX = "/Singularity/"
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
      const vera=one(".brand + a.vera-project");
      check(vera && vera.href==="https://alexanderr1991.github.io/Vera/"+doc.documentElement.lang+"/","localised Vera link");
      check(vera.getAttribute("aria-label")==="a Vera Project" && vera.clientHeight>=40,"Vera label and touch target");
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
        reachable(".vera-project");
        check(doc.title==="Singularity","single product title");
        check(one(".edition").href==="https://github.com/AlexanderR1991/Singularity","repository link");
        check(one("meta[property='og:image']").content==="https://alexanderr1991.github.io/Singularity/singularity.jpg","preview URL");
        reachable("#core");
        click("#core");
        const palette=one("#palette");
        check(palette.open && palette.contains(doc.activeElement),"core opens the command palette");
        // Request the same cancelable close as Escape. Synthetic key events do not trigger it.
        palette.requestClose();
        check(!palette.open && mode()==="orbit","dismiss the palette without opening a window");
        check(one('.readout').textContent.includes('23°') && one('.readout').textContent.includes('67%'),"default view");
        check(!one('script[src*="profiles"],[data-choice],[data-layout],[data-form]'),"single identity");
        click(".guide");
        reachable(".vera-project");
        check(mode()==="work" && one(".win-studio h1"),"guide opens the studio");
        check(one(".win-studio a[href*='0001-wayland.md']"),"open proposal");
        check(one(".win-studio a[href*='vera-os/']").href===new URL(de?"de/vera-os/":"en/vera-os/",doc.URL).href,"blueprint");
        check(all("[data-app]").length===7,"seven tool shortcuts");
        click("[data-app=notes]");
        const note=one("textarea");
        note.value="test-private-note";
        note.dispatchEvent(new w.Event("input"));
        click(".brand");
        check(mode()==="orbit" && !w.location.hash,"back to orbit");
        launch("notes");
        check(one(".win-notes textarea")===note && note.value==="test-private-note","same note");
        click("[data-app=updates]");
        click(".win-updates [data-control=reset]");
        click("[data-control=fault]");
        click("[data-control=stage]");
        click("[data-control=boot]");
        check(one(".pl-failed") && one(".pl-live"),"previous version preserved");
        click("[data-control=stage]");
        click("[data-control=boot]");
        click("[data-control=rollback]");
        check(one(".pl-live .pl-version").textContent==="v1.0","rollback");
        click("[data-app=access]");
        click(".win-access [data-control=reset]");
        click("[data-control=open]");
        click("[data-control=once]");
        click("[data-control=open]");
        check(one("[data-control=grant]"),"one-time grant expires");
        click("[data-control=grant]");
        const getAccess=()=>w.sessionStorage.getItem("singularity.lab.v1.access");
        const before=getAccess();
        click("[data-app=lab]");
        for(const [key,n] of [["access",9],["updates",4]]){
          click('[data-run="'+key+'"]');
          const trial=one('[data-run="'+key+'"]').closest('section');
          check(trial.querySelectorAll('[data-result=pass] li').length===n,"browser trial "+key);
          const draft=trial.querySelector('[data-issue]').href;
          const body=new URL(draft).searchParams.get("body");
          check(body.includes((de?"/":"?lang=en")+"#"+key) && !body.includes(note.value),"public steps only "+key);
        }
        check(before && getAccess()===before,"lab is isolated");
        click("[data-app=access]");
        click("[data-control=revoke]");
        click("[data-control=open]");
        click("[data-control=deny]");
        check(!one(".win-access .pl-status").textContent.includes(".jpg"),"data hidden");
        click("[data-app=terminal]");
        const form=one(".win-terminal form");
        for(const cmd of ["37","test updates"]){
          form.querySelector("input").value=cmd;
          form.requestSubmit();
        }
        check(one(".win-terminal pre").textContent.includes("reached=1200 cycles=1") &&
          one(".win-terminal pre").textContent.includes("✓"),"terminal");
        click("[data-app=share]");
        check(all(".win-share details").length===3 && !one("[data-share-url]"),"contributor tasks");
        click(".win-share summary");
        check(all("[data-issue]").every(a=>a.href.startsWith("https://github.com/AlexanderR1991/Singularity/issues/new?") &&
          !decodeURIComponent(a.href).includes(note.value)),"drafts exclude notes");
        if(+frame.width>700){
          click(".space:nth-child(2)");
          check(mode()==="orbit","fresh workspace");
          launch("updates");
          click(".space:first-child");
          check(w.location.hash==="#share","workspace resumes the task");
        }
        for(const app of apps){
          click('[data-app="'+app+'"]');
          const page=one('.win-'+app);
          check(all(".view:not([hidden])").length===1 && !page.hidden,app+" single page");
          check(page.clientWidth && page.scrollWidth<=page.clientWidth+1,app+" fits");
          check(w.location.hash==="#"+app,app+" direct link");
        }
        w.history.replaceState(null,"","#profile=retired");
        w.dispatchEvent(new w.HashChangeEvent("hashchange"));
        check(!w.location.hash && mode()==="orbit" && !one("[data-choice]"),"retired links lead to orbit");
        results.push("orbit + shell "+frame.width);
        continue;
      }
      check(one("[data-playground]").href===new URL(de?"../../":"../../?lang=en",doc.URL).href,"playground link");
      check(one("[data-handbook]") && !one("[data-unity],.vdesk-shell,iframe"),"single handbook");
      check(doc.documentElement.scrollWidth<=w.innerWidth+1,"handbook fits");
      for(const key of "test vorschau entwicklung raum rechenweg schreibtisch bauplan universum einheit vollkommen profil desktop neustart rueckweg mitbauen welten".split(" ")){
        const target=one("#"+key);
        check(target && target.getBoundingClientRect().height>0,"visible chapter "+key);
      }
      if(id)check(one("[data-language]").hash==="#"+id,"language keeps section: "+id);
      for(const key of ["updates","access","notes","lab","share"]){
        check(all("a").some(a=>a.href===one("[data-playground]").href+"#"+key),"tool link "+key);
      }
      results.push(id || frame.width+"px "+doc.documentElement.lang);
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
        print("Singularity desktop OK · one horizon DE 1366px / EN 320px · tasks, trials, isolation, notes, terminal and handbook anchors DE/EN")


if __name__ == "__main__":
    check_desktop()

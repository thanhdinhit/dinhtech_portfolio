#!/usr/bin/env python3
"""Đưa web Next.js hoặc React (Vite, Create React App) lên GitHub Pages, từ cài công cụ đến khi trang chạy.

    deploy.bat                          hỏi thư mục web rồi làm hết các bước
    deploy.bat D:\\web-cua-toi           chỉ định thư mục web (kéo thả thư mục vào deploy.bat cũng được)
    deploy.bat D:\\web --repo ten/repo   chỉ định luôn repo
    deploy.bat D:\\web --test            build, kiểm tra và xem thử trên máy, không đụng tới GitHub
    deploy.bat D:\\web --check           kiểm tra trang đang chạy trên mạng
    deploy.bat --setup                  chỉ cài công cụ và đăng nhập GitHub

Web được build trên máy này. Chỉ kết quả build được đẩy lên nhánh gh-pages, mã nguồn không rời khỏi máy.
Chỉ dùng thư viện có sẵn của Python 3.9 trở lên. Chạy trên macOS, Linux: python3 deploy.py
"""
from __future__ import annotations

import argparse
import contextlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

HERE = Path(__file__).resolve().parent
SAVED = HERE / "saved.json"  # nhớ repo của từng thư mục web
WINDOWS = os.name == "nt"
BRANCH = "gh-pages"
MARK = "Deploy-Tool: github-pages-tool"  # nằm trong lời nhắn commit, để nhận ra nhánh do công cụ này tạo
SKIP = {"node_modules", ".git", ".next", "out", "dist", "build", "coverage", ".turbo", ".vercel"}


class Stop(Exception):
    """Dừng lại với lời giải thích cho người dùng."""


# ---------------------------------------------------------------- hỏi, đáp, chạy lệnh

AUTO = False  # --yes


def say(text):
    print(f"\n> {text}", flush=True)


def note(text):
    print(f"  {text}", flush=True)


def ask(text, default=""):
    if AUTO:
        return default
    try:
        return input(f"  {text}: ").strip() or default
    except EOFError:
        return default


def agree(text, risky=False):
    """Hỏi có/không. Việc rủi ro thì --yes không tự đồng ý thay người dùng."""
    if AUTO:
        return not risky
    try:
        return input(f"  {text} (c = có, k = không): ").strip().lower() in ("c", "co", "có", "y", "yes")
    except EOFError:
        return False


def run(*cmd, cwd=None, env=None, text=None, show=False):
    """Chạy lệnh. show=True thì hiện thẳng ra màn hình, ngược lại thì trả về kết quả."""
    exe = shutil.which(cmd[0]) or cmd[0]
    pipe = {} if show else {"stdout": subprocess.PIPE, "stderr": subprocess.PIPE}
    if text is not None:
        pipe["input"] = text
    elif not show:
        pipe["stdin"] = subprocess.DEVNULL
    try:
        return subprocess.run([exe, *map(str, cmd[1:])], cwd=cwd, env=env, encoding="utf-8", errors="replace", **pipe)
    except OSError as e:
        return subprocess.CompletedProcess(cmd, 127, "", str(e))


def run_log(*cmd, cwd, env):
    """Vừa hiện ra màn hình vừa giữ lại nội dung để giải thích lỗi."""
    exe, lines = shutil.which(cmd[0]) or cmd[0], []
    with subprocess.Popen([exe, *map(str, cmd[1:])], cwd=cwd, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT, encoding="utf-8", errors="replace") as p:
        for line in p.stdout:
            line = re.sub(r"\x1b\[[\d;?]*[A-Za-z]", "", line)  # bỏ mã màu, cửa sổ cũ của Windows hiện thành ký tự lạ
            print("  | " + line.rstrip(), flush=True)
            lines.append(line)
    return p.returncode, "".join(lines)


# ---------------------------------------------------------------- bước 1: công cụ và tài khoản

TOOLS = {
    "node": ("Node.js", "OpenJS.NodeJS.LTS", "node", "https://nodejs.org"),
    "git": ("Git", "Git.Git", "git", "https://git-scm.com"),
    "gh": ("GitHub CLI", "GitHub.cli", "gh", "https://cli.github.com"),
}


def refresh_path():
    """Phần mềm vừa cài thêm thư mục vào PATH của Windows, cửa sổ đang mở chưa biết."""
    if not WINDOWS:
        return
    import winreg
    now = os.environ["PATH"].split(os.pathsep)
    for root, key in ((winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"), (winreg.HKEY_CURRENT_USER, "Environment")):
        with contextlib.suppress(OSError), winreg.OpenKey(root, key) as k:
            for part in os.path.expandvars(winreg.QueryValueEx(k, "Path")[0]).split(os.pathsep):
                if part and part not in now:
                    now.append(part)
    os.environ["PATH"] = os.pathsep.join(now)


def need(tool, optional=False):
    if shutil.which(tool):
        return True
    name, winget, brew, link = TOOLS[tool]
    installer = ["winget", "install", "--id", winget, "-e", "--source", "winget"] if WINDOWS and shutil.which("winget") else ["brew", "install", brew] if shutil.which("brew") else None
    if installer and agree(f"Máy chưa có {name}. Cài ngay bằng {installer[0]}?"):
        run(*installer, show=True)
        refresh_path()
        if shutil.which(tool):
            return True
        note(f"Chưa tìm thấy {name}. Nếu vừa cài xong, hãy đóng cửa sổ này rồi chạy lại.")
    if optional:
        return False
    raise Stop(f"Cần {name}. Tải tại {link}, cài xong thì mở cửa sổ mới và chạy lại.")


def check_node():
    need("node")
    version = run("node", "--version").stdout.strip()
    major, minor = (int(x) for x in re.findall(r"\d+", version)[:2])
    if (major, minor) < (20, 9):
        raise Stop(f"Node.js đang là {version}. Next.js và Vite bản mới cần 20.19 trở lên, tải tại https://nodejs.org")
    note(f"Node.js {version}")


def login():
    """Trả về tên tài khoản GitHub, hoặc "" nếu làm thủ công (không có GitHub CLI)."""
    if not need("gh", optional=True):
        note("Không có GitHub CLI: việc tạo repo và bật Pages sẽ làm bằng tay trên trình duyệt, có hướng dẫn từng bước.")
        return ""
    if run("gh", "auth", "status", "--hostname", "github.com").returncode != 0:
        say("Đăng nhập GitHub")
        note("Trình duyệt sẽ mở. Nhập mã hiện bên dưới để cho phép.")
        run("gh", "auth", "login", "--hostname", "github.com", "--git-protocol", "https", "--web", show=True)
    me = run("gh", "api", "user")
    if me.returncode != 0:
        raise Stop("Chưa đăng nhập được GitHub. Chạy lại, hoặc tự gõ: gh auth login")
    name = json.loads(me.stdout)["login"]
    note(f"Tài khoản GitHub: {name}")
    return name


def api(path, method="GET", body=None):
    """Gọi GitHub qua gh. Trả về (thành công, dữ liệu, thông báo lỗi)."""
    r = run("gh", "api", "-X", method, path, *(["--input", "-"] if body is not None else []), text=None if body is None else json.dumps(body))
    try:
        data = json.loads(r.stdout or "null")
    except ValueError:
        data = None
    return r.returncode == 0, data, (r.stderr or "").strip()


# ---------------------------------------------------------------- bước 2: dự án và repo

class Project:
    def __init__(self, folder):
        self.dir = Path(folder).expanduser().resolve()
        file = self.dir / "package.json"
        if not file.is_file():
            inner = [p.parent.name for p in sorted(self.dir.glob("*/package.json"))] if self.dir.is_dir() else []
            raise Stop(f"Không thấy package.json trong {self.dir}." + (f" Có phải bạn muốn chọn thư mục con: {', '.join(inner)}?" if inner else ""))
        try:
            self.pkg = json.loads(file.read_text(encoding="utf-8-sig"))
        except ValueError as e:
            raise Stop(f"package.json bị lỗi cú pháp: {e}")
        deps = {**self.pkg.get("dependencies", {}), **self.pkg.get("devDependencies", {})}
        for lib, name in (("@react-router/dev", "React Router (framework)"), ("@remix-run/dev", "Remix"), ("astro", "Astro"), ("gatsby", "Gatsby"), ("@tanstack/react-start", "TanStack Start")):
            if lib in deps:
                raise Stop(f"Dự án dùng {name}, công cụ này chưa hỗ trợ. Chỉ hỗ trợ Next.js, Vite và Create React App.")
        self.kind = "next" if "next" in deps else "cra" if "react-scripts" in deps else "vite" if "vite" in deps else ""
        if not self.kind:
            raise Stop("Không nhận ra loại dự án. Công cụ hỗ trợ Next.js, React + Vite và Create React App.")
        self.label = {"next": "Next.js", "vite": "Vite", "cra": "Create React App"}[self.kind]
        self.script = self.pkg.get("scripts", {}).get("build", "")
        self.bad, self.warn = {}, {}  # điều cần báo thêm khi kiểm tra
        if self.kind == "next":
            for f in (f"{d}{n}.{e}" for d in ("", "src/") for n in ("middleware", "proxy") for e in ("ts", "js", "mjs")):
                if (self.dir / f).is_file():
                    self.bad["Middleware/proxy không chạy trên GitHub Pages. Nếu nó dùng để chặn trang riêng tư, các trang đó sẽ công khai"] = f

    def slug(self):
        name = self.pkg.get("name") or self.dir.name
        return re.sub(r"[^A-Za-z0-9._-]+", "-", name.split("/")[-1]).strip("-.") or "web"

    def sources(self):
        """Các tệp mã nguồn, để chỉ ra chỗ cần sửa."""
        for top, dirs, files in os.walk(self.dir):
            dirs[:] = [d for d in dirs if d not in SKIP and Path(top, d) != HERE]
            for f in files:
                if self.kind == "vite" and Path(top, f) == self.dir / "index.html":
                    continue  # Vite tự thêm tiền tố trong tệp này
                if f.endswith((".js", ".jsx", ".ts", ".tsx", ".mjs", ".css", ".scss", ".html", ".mdx", ".vue")):
                    yield Path(top, f)

    def find(self, needle, limit=3):
        hits = []
        for f in self.sources():
            with contextlib.suppress(OSError):
                for n, line in enumerate(f.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
                    if needle in line:
                        hits.append(f"{f.relative_to(self.dir).as_posix()}:{n}")
                        if len(hits) == limit:
                            return hits
        return hits


def parse_repo(text, owner=""):
    """Nhận ten/repo, link GitHub (https, ssh), link github.io, hoặc chỉ tên repo khi đã biết tài khoản."""
    t = re.sub(r"\.git$", "", text.strip().rstrip("/"))
    m = re.match(r"^(?:https?://)?([\w-]+)\.github\.io(?:/([\w.-]+))?$", t, re.I)
    if m and (m[2] or "/" in t or not owner):
        return m[1], m[2] or f"{m[1]}.github.io"
    m = re.match(r"^(?:(?:https?://)?(?:[^@/\s]+@)?github\.com/|(?:ssh://)?git@github\.com[:/])?([\w-]+)/([\w.-]+)$", t, re.I)
    if m:
        return m[1], m[2]
    return (owner, t) if owner and re.match(r"^[\w.-]+$", t) else None


class Target:
    """Repo đích và địa chỉ trang tương ứng."""

    def __init__(self, owner, repo, domain=""):
        self.owner, self.repo, self.domain = owner, repo, domain
        root = repo.lower() == f"{owner}.github.io".lower()
        self.base = "" if root or domain else f"/{repo}"
        self.origin = f"https://{domain}" if domain else f"https://{owner.lower()}.github.io"
        self.url = f"{self.origin}{self.base}/"
        self.full, self.web = f"{owner}/{repo}", f"https://github.com/{owner}/{repo}"


def load_saved():
    try:
        return json.loads(SAVED.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def choose_repo(project, typed, me):
    remote = run("git", "-C", project.dir, "config", "--get", "remote.origin.url").stdout if shutil.which("git") else ""
    known = load_saved().get(str(project.dir)) or ("/".join(parse_repo(remote) or ()) if remote else "") or (f"{me}/{project.slug()}" if me else "")
    if not typed:
        say("Chọn repo trên GitHub")
        note("Gõ tên repo, hoặc tai-khoan/ten-repo. Repo chưa có sẽ được tạo.")
        note(f"Đặt tên repo là {me or 'tai-khoan'}.github.io nếu muốn trang nằm ngay tại https://{me or 'tai-khoan'}.github.io/")
    while True:
        text = typed or ask(f"Repo (Enter = {known})" if known else "Repo", known)
        found = parse_repo(text, me) if text else None
        if found:
            return found
        if typed or not text or AUTO:
            raise Stop(f'Tên repo "{text}" chưa đúng. Viết dạng tai-khoan/ten-repo.')
        note("Chưa đúng dạng. Ví dụ: tai-khoan/trang-web")


# ---------------------------------------------------------------- bước 3: build

def install(project):
    d = project.dir
    lock = next((d / f for f in ("pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb", "package-lock.json") if (d / f).exists()), None)
    modules = d / "node_modules"
    stamps = [modules / f for f in (".package-lock.json", ".modules.yaml", ".yarn-integrity", ".yarn-state.yml")]
    newest = max([p.stat().st_mtime for p in stamps if p.exists()], default=0)
    if newest and newest + 2 >= (lock or d / "package.json").stat().st_mtime:
        return
    say("Cài các gói của dự án")
    tool = {"pnpm-lock.yaml": "pnpm", "yarn.lock": "yarn", "bun.lock": "bun", "bun.lockb": "bun"}.get(lock.name if lock else "", "npm")
    cmd = [tool] if shutil.which(tool) else ["npx", "--yes", tool]
    env = clean_env()
    if tool == "npm" and lock:
        if run("npm", "ci", "--no-audit", "--no-fund", cwd=d, env=env, show=True).returncode == 0:
            return
        note("package-lock.json không khớp với package.json, chuyển sang npm install.")
    if run(*cmd, "install", *(["--no-audit", "--no-fund"] if tool == "npm" else []), cwd=d, env=env, show=True).returncode != 0:
        raise Stop("Cài gói không thành công. Xem lỗi phía trên, thường là do mạng hoặc phiên bản Node.js.")


def clean_env(**extra):
    env = {k: v for k, v in os.environ.items() if k.upper() not in ("NODE_ENV", "CI")}
    env.update(extra)
    return env


NOTE_TOP = "// TẠM THỜI do github-pages-tool thêm trong lúc build. Bản gốc nằm ở tệp .truoc-deploy cạnh đây và được trả lại khi xong."
WRAP = """
const __pagesWrap = (goc) => async (...a) => {
  const c = { ...((typeof goc === "function" ? await goc(...a) : await goc) ?? {}) };
  delete c.distDir; delete c.assetPrefix;
  return { ...c, output: "export", basePath: %s, trailingSlash: c.trailingSlash ?? true, images: { ...c.images, unoptimized: true } };
};
"""


def restore_next(project):
    """Trả lại next.config gốc, kể cả khi lần chạy trước bị tắt ngang."""
    for old in project.dir.glob("next.config.*.truoc-deploy"):
        os.replace(old, old.with_name(old.name[: -len(".truoc-deploy")]))
    made = project.dir / "next.config.mjs"
    if made.exists() and made.read_text(encoding="utf-8", errors="replace").startswith(NOTE_TOP):
        made.unlink()


@contextlib.contextmanager
def next_for_pages(project, base):
    """Trong lúc build, bật xuất tĩnh và đường dẫn con mà vẫn giữ mọi cấu hình khác của dự án."""
    restore_next(project)
    file = next((project.dir / f"next.config.{e}" for e in ("js", "mjs", "ts", "mts") if (project.dir / f"next.config.{e}").exists()), None)
    wrap = WRAP % json.dumps(base)
    if file:
        code = file.read_text(encoding="utf-8-sig")
        esm = re.compile(r"^([ \t]*)export\s+default\s+", re.M)
        if esm.search(code):
            code = esm.sub(r"\1const __pagesGoc = ", code, count=1) + f"\n;{wrap}export default __pagesWrap(__pagesGoc);\n"
        elif re.search(r"\bmodule\.exports\b", code):
            code += f"\n;{wrap}module.exports = __pagesWrap(module.exports);\n"
        else:
            raise Stop(f'Không đọc được {file.name}: cần có "export default" hoặc "module.exports".')
        shutil.copy2(file, file.with_name(file.name + ".truoc-deploy"))
    else:
        file, code = project.dir / "next.config.mjs", f"{wrap}export default __pagesWrap({{}});\n"
    try:
        file.write_text(f"{NOTE_TOP}\n// @ts-nocheck\n{code}", encoding="utf-8")
        yield
    finally:
        restore_next(project)


HINTS = (
    (r"generateStaticParams|getStaticPaths", "Trang có đường dẫn động như [id] cần liệt kê sẵn các giá trị bằng generateStaticParams (hoặc getStaticPaths với fallback: false)."),
    (r"API Routes cannot be used|force-static|force-dynamic", "GitHub Pages không chạy được API. Chuyển phần API sang dịch vụ khác, hoặc bỏ phần đó khỏi bản này."),
    (r"(?:Middleware|Proxy) cannot be used", "GitHub Pages không chạy được middleware/proxy. Bỏ tệp đó khỏi bản này."),
    (r"Server Actions", 'GitHub Pages không chạy được Server Actions ("use server"). Gửi dữ liệu tới một API bên ngoài thay cho chúng.'),
    (r"getServerSideProps|ISR cannot be used", "Trang phải dựng sẵn lúc build: dùng getStaticProps không có revalidate thay cho getServerSideProps hoặc ISR."),
    (r"couldn't be rendered statically|Dynamic server usage", "Có trang đọc cookies, headers hoặc dữ liệu theo từng lượt truy cập. Chuyển phần đó sang chạy trong trình duyệt."),
    (r"export-no-i18n", "Phần i18n của next.config không dùng được với trang tĩnh."),
    (r"useSearchParams\(\) should be wrapped", "Bọc component dùng useSearchParams() trong <Suspense>."),
    (r"Module not found|Cannot find module|Failed to resolve|Can't resolve", "Có tệp hoặc gói không tìm thấy. Kiểm tra tên tệp và chữ hoa, chữ thường trong câu import."),
    (r"heap out of memory", "Máy thiếu bộ nhớ khi build. Đóng bớt chương trình rồi chạy lại."),
)


def build(project, target, site):
    """Build đúng đường dẫn của trang đích, chép kết quả vào thư mục tạm `site`."""
    say(f"Build {project.label} cho {target.url}")
    npm_build, d = ["npm", "run", "build"], project.dir
    if project.kind == "next":
        # Hai biến này để mã nguồn tự thêm tiền tố cho ảnh trong thư mục public, nếu cần
        env = clean_env(NEXT_PUBLIC_BASE_PATH=target.base, NEXT_PUBLIC_SITE_URL=target.origin)
        with next_for_pages(project, target.base):
            code, log = run_log(*(npm_build if "next build" in project.script else ["npx", "next", "build"]), cwd=d, env=env)
        made = d / "out"
    elif project.kind == "vite":
        made, flags = site.with_name("vite"), [f"--base={target.base}/", "--outDir", site.with_name("vite").as_posix(), "--emptyOutDir"]
        # Tham số chỉ nối được vào lệnh cuối của script build
        last = re.search(r"\bvite build\b[^&|;]*$", project.script)
        code, log = run_log(*([*npm_build, "--", *flags] if last else ["npx", "vite", "build", *flags]), cwd=d, env=clean_env())
    else:
        made = site.with_name("cra")
        env = clean_env(PUBLIC_URL=target.base or "/", BUILD_PATH=str(made), CI="false")
        env.setdefault("GENERATE_SOURCEMAP", "false")  # bản đồ mã sẽ làm lộ mã nguồn
        code, log = run_log(*npm_build, cwd=d, env=env)
    if code != 0:
        tips = [tip for pattern, tip in HINTS if re.search(pattern, log)]
        raise Stop("Build không thành công, chưa có gì được đưa lên GitHub." + "".join(f"\n  Gợi ý: {t}" for t in tips[:3]))
    if project.kind == "next" and "will not automatically work with" in log:
        project.warn["rewrites, redirects, headers trong next.config không có tác dụng trên GitHub Pages"] = ""
    if not (made / "index.html").is_file():
        raise Stop("Build xong nhưng không có trang chủ index.html, nên GitHub Pages không có gì để hiện.")
    shutil.copytree(made, site)
    (site / ".nojekyll").touch()  # không có tệp này GitHub bỏ qua mọi thư mục bắt đầu bằng "_", gồm cả _next
    if project.kind != "next" and not (site / "404.html").exists():
        shutil.copy2(site / "index.html", site / "404.html")  # tải lại trang con của ứng dụng một trang vẫn vào đúng chỗ
    if target.domain:
        (site / "CNAME").write_text(target.domain + "\n", encoding="utf-8")


# ---------------------------------------------------------------- bước 4: kiểm tra

class Links(HTMLParser):
    """Gom đường dẫn trong một trang HTML: assets là thứ trang cần để hiện, pages là link sang trang khác."""

    def __init__(self, html):
        super().__init__()
        self.assets, self.pages, self.css = set(), set(), False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        a = {k: v for k, v in attrs if v}
        self.css = tag == "style"
        if tag == "a" and "href" in a:
            self.pages.add(a["href"])
        if tag == "link" and "href" in a and not re.search(r"canonical|alternate|preconnect|dns-prefetch", a.get("rel", "")):
            self.assets.add(a["href"])
        self.assets.update(a[k] for k in ("src", "poster") if k in a and tag != "iframe")
        self.assets.update(p.split()[0] for k in ("srcset", "imagesrcset") for p in a.get(k, "").split(", ") if p.strip() and not p.startswith("data:"))
        self.assets.update(css_urls(a.get("style", "")))

    def handle_endtag(self, tag):
        self.css = False

    def handle_data(self, data):
        if self.css:
            self.assets.update(css_urls(data))


def css_urls(text):
    return {u.strip() for u in re.findall(r"url\(\s*[\"']?([^\"')]+)", text) if not u.startswith("#")}


class Site:
    """Thư mục đã build, tìm tệp theo đúng cách của GitHub Pages: phân biệt hoa thường, /a -> a.html hoặc a/index.html."""

    def __init__(self, root, base):
        self.root, self.base = root, base
        self.files = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
        self.size = sum((root / f).stat().st_size for f in self.files)

    def lookup(self, path):
        """Đường dẫn trên web -> tên tệp, None nếu không có, "" nếu nằm ngoài trang."""
        path = unquote(path)
        if self.base and path != self.base and not path.startswith(self.base + "/"):
            return ""
        name = path[len(self.base):].strip("/")
        return next((f for f in (name, f"{name}/index.html".lstrip("/"), f"{name}.html") if f in self.files), None)

    def read(self, name):
        return (self.root / name).read_text(encoding="utf-8", errors="replace")


FIX = {
    "next": 'thêm tiền tố: src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ten-anh.png`}, hoặc import ảnh rồi dùng (công cụ tự đặt biến này khi build)',
    "vite": "thêm tiền tố: src={`${import.meta.env.BASE_URL}ten-anh.png`}, hoặc import ảnh rồi dùng",
    "cra": "thêm tiền tố: src={`${process.env.PUBLIC_URL}/ten-anh.png`}, hoặc import ảnh rồi dùng",
}
MEDIA = "png|jpe?g|gif|svg|webp|avif|ico|mp4|webm|mp3|wav|ogg|pdf|json|csv|glb|gltf|hdr|wasm|woff2?|ttf|otf|zip|docx?|xlsx?|pptx?"
KEYS = re.compile(r"gh[pousr]_[A-Za-z0-9]{36}|github_pat_\w{40,}|sk-(?:ant|proj)-[\w-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----")


def secrets(project, site):
    """Khoá bí mật lọt vào bản build thì ai cũng đọc được khi trang lên mạng."""
    public = re.compile(r"^(NEXT_PUBLIC_|VITE_|REACT_APP_)")
    values = {}
    for f in project.dir.glob(".env*"):
        if f.is_file() and "example" not in f.name:
            for k, v in re.findall(r"^\s*(?:export\s+)?(\w+)\s*=\s*(.*)$", f.read_text(encoding="utf-8", errors="replace"), re.M):
                v = v.strip().strip("\"'")
                if len(v) >= 12 and not public.match(k) and not re.match(r"https?://[^@]*$", v):
                    values[v] = f"{k} (trong {f.name})"
    found = set()
    for name in site.files:
        if name.endswith((".js", ".html", ".css", ".json", ".txt", ".map", ".mjs")):
            text = site.read(name)
            found.update(f"giá trị bí mật {label} nằm trong {name}" for v, label in values.items() if v in text)
            if KEYS.search(text):
                found.add(f"có chuỗi giống khoá truy cập trong {name}")
    return sorted(found)


def verify(project, site):
    """Trả về (lỗi, cảnh báo). Lỗi là thứ chắc chắn hỏng khi lên mạng."""
    bad, warn, base = dict(project.bad), dict(project.warn), site.base

    def check(raw, page, strict):
        u = urlsplit(urljoin(f"http://x{base}/{page}", raw.strip()))
        if u.netloc != "x" or u.scheme not in ("http", "https") or not u.path:
            return
        got = site.lookup(u.path)
        if got:
            return
        file = unquote(u.path).strip("/")
        if got == "" and (strict or file in site.files):
            (bad if strict else warn).setdefault(f"{u.path} thiếu tiền tố {base}", page)
        elif got is None:
            same = next((f for f in site.files if f.lower() == unquote(u.path)[len(base):].strip("/").lower()), None)
            (bad if strict else warn).setdefault(f"{u.path} không có" + (f", chỉ có {same} (khác chữ hoa thường)" if same else ""), page)

    for name in sorted(site.files):
        if name.endswith(".html"):
            links = Links(site.read(name))
            # 404.html hiện ở mọi địa chỉ, và là bản sao của trang chủ với ứng dụng một trang
            where = "index.html" if name == "404.html" else name
            for raw in links.assets:
                check(raw, where, True)
            for raw in links.pages:
                check(raw, where, False)
        elif name.endswith(".css"):
            for raw in css_urls(site.read(name)):
                check(raw, name, True)
        elif name.endswith(".js") and base:
            # Ảnh trong thư mục public được viết thẳng "/anh.png" trong mã: chạy trên máy thì được, lên trang con thì mất
            text = site.read(name)
            for m in re.finditer(r"[\"'`](/[^\"'`\s?#\\]+\.(?:%s))[\"'`?#]" % MEDIA, text):
                if unquote(m[1]).strip("/") in site.files and not m[1].startswith(base + "/"):
                    before = text[max(0, m.start() - 16):m.start()]
                    sure = re.search(r"(?:src|href|poster|srcSet)[\"']?\s*:\s*$", before)
                    if sure or not re.search(r"[+,]\s*$|concat\($", before):  # đang được nối với tiền tố thì bỏ qua
                        (bad if sure else warn).setdefault(f"{m[1]} thiếu tiền tố {base}", name)
    if base and project.kind != "next":
        router = project.find("BrowserRouter", 1) or project.find("createBrowserRouter", 1)
        if router and not project.find("basename", 1):
            value = "import.meta.env.BASE_URL" if project.kind == "vite" else "process.env.PUBLIC_URL"
            bad[f"React Router chưa biết trang nằm ở {base}, sẽ hiện trang trắng. Thêm basename={{{value}}}"] = router[0]
    for f in site.files:
        if (site.root / f).stat().st_size > 100 * 1024 * 1024:
            bad[f"{f} lớn hơn 100 MB, GitHub không nhận"] = ""
    if site.size > 1024 ** 3:
        warn["Trang lớn hơn 1 GB, vượt giới hạn của GitHub Pages"] = ""
    return bad, {k: v for k, v in warn.items() if k not in bad}


def review(project, target, site):
    say("Kiểm tra bản build")
    leaks = secrets(project, site)
    if leaks:
        raise Stop("Bản build chứa thông tin bí mật, không đưa lên:\n" + "\n".join(f"  - {x}" for x in leaks[:10]) + "\n  Xoá khỏi mã chạy trong trình duyệt và đổi khoá mới nếu khoá đã từng lên mạng.")
    bad, warn = verify(project, site)
    for title, items in (("Lỗi, sẽ hỏng khi lên mạng:", bad), ("Nên xem lại:", warn)):
        if items:
            note(title)
            for text, page in list(items.items())[:12]:
                where = project.find(text.split(" ")[0]) if text.startswith("/") else []
                note(f"  - {text}" + (f"  ({', '.join(where) or page})" if where or page else ""))
            if len(items) > 12:
                note(f"  và {len(items) - 12} mục khác")
    if any("thiếu tiền tố" in t for t in {**bad, **warn}):
        note(f"Cách sửa: {FIX[project.kind]}.")
        note(f"Hoặc dùng repo tên {target.owner}.github.io: trang nằm ở gốc nên không cần sửa.")
    note(f"{len(site.files)} tệp, {site.size / 1048576:.1f} MB" + ("" if bad else ", đủ tệp và đúng đường dẫn"))
    return not bad


# ---------------------------------------------------------------- xem thử trên máy

def preview(site):
    """Máy chủ nhỏ cư xử như GitHub Pages: đúng đường dẫn con, đúng chữ hoa thường, có trang 404."""

    class Page(BaseHTTPRequestHandler):
        def do_GET(self):
            path = urlsplit(self.path).path
            name = site.lookup(path)
            if name and name.endswith("index.html") and not path.endswith(("/", "index.html")):
                self.send_response(301)
                self.send_header("Location", path + "/")
                self.end_headers()
                return
            status = 200 if name else 404
            file = site.root / (name or "404.html")
            data = file.read_bytes() if file.is_file() else b"404"
            self.send_response(status)
            kind = guess_type(file.name)[0] or "application/octet-stream"
            kind = {".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml"}.get(file.suffix, kind)
            self.send_header("Content-Type", kind + ("; charset=utf-8" if kind.startswith("text/") else ""))
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *a):
            pass

    for port in range(4173, 4223):
        with contextlib.suppress(OSError):
            server = ThreadingHTTPServer(("127.0.0.1", port), Page)
            threading.Thread(target=server.serve_forever, daemon=True).start()
            return server, f"http://localhost:{port}{site.base}/"
    raise Stop("Không mở được cổng nào để xem thử.")


# ---------------------------------------------------------------- bước 5: đưa lên GitHub

def publish(project, target, site, me, work):
    """Tạo một commit chứa đúng nội dung trang rồi đẩy lên nhánh gh-pages. Không bao giờ đẩy đè."""
    say(f"Đẩy trang lên {target.full}, nhánh {BRANCH}")
    env = {**os.environ, "GIT_DIR": str(work / "git"), "GIT_WORK_TREE": str(site.root), "GIT_TERMINAL_PROMPT": "1"}
    # Email trong commit ai cũng xem được, nên dùng địa chỉ ẩn của GitHub
    name = me or target.owner
    for who in ("AUTHOR", "COMMITTER"):
        env[f"GIT_{who}_NAME"], env[f"GIT_{who}_EMAIL"] = name, f"{name}@users.noreply.github.com"
    # Giữ nguyên từng byte, không đổi kiểu xuống dòng
    flags = ["-c", "core.autocrlf=false", "-c", "core.longpaths=true", "-c", "core.excludesFile=", "-c", "core.attributesFile="]
    if me:
        gh = Path(shutil.which("gh")).as_posix()
        flags += ["-c", "credential.helper=", "-c", f"credential.helper=!'{gh}' auth git-credential"]

    def git(*a, show=False):
        return run("git", *flags, *a, env=env, cwd=site.root, show=show)

    def must(*a):
        r = git(*a)
        if r.returncode != 0:
            raise Stop(f"Lệnh git {a[0]} lỗi:\n{r.stderr.strip()}")
        return r.stdout.strip()

    link = f"{target.web}.git"
    must("init", "-q")
    heads = git("ls-remote", "--heads", link, BRANCH)
    if heads.returncode != 0:
        raise Stop(f"Không mở được {target.web}:\n{heads.stderr.strip()}\n  Kiểm tra tên repo, mạng và quyền của tài khoản đang đăng nhập.")
    parent = []
    if heads.stdout.strip():
        must("fetch", "-q", "--depth=1", link, BRANCH)
        head = must("rev-parse", "FETCH_HEAD")
        parent = ["-p", head]
        if MARK not in must("log", "-1", "--format=%B", head) and not agree(f"Nhánh {BRANCH} đang có nội dung không do công cụ này tạo. Thay bằng trang mới? (bản cũ vẫn còn trong lịch sử)", risky=True):
            raise Stop("Đã dừng, chưa thay đổi gì trên GitHub.")
    must("add", "-A", "-f", ".")
    tree = must("write-tree")
    if parent and tree == must("rev-parse", f"{parent[1]}^{{tree}}"):
        note("Nội dung giống hệt bản đang có, không cần đẩy.")
        return parent[1]
    commit = must("commit-tree", tree, *parent, "-m", f"Đăng trang {time.strftime('%d/%m/%Y %H:%M')} ({project.label})", "-m", MARK)
    push = git("push", link, f"{commit}:refs/heads/{BRANCH}")
    if push.returncode != 0:
        if re.search(r"rejected|fetch first", push.stderr):
            raise Stop(f"Nhánh {BRANCH} vừa có thay đổi từ nơi khác. Chạy lại để lấy bản mới nhất.")
        raise Stop(f"Không đẩy được lên GitHub:\n{push.stderr.strip()}")
    note("Đã đẩy xong.")
    return commit


def find_repo(target):
    """Xem repo và Pages hiện có gì. Trả về (repo hoặc None, pages hoặc None)."""
    ok, repo, err = api(f"repos/{target.full}")
    if not ok:
        if "404" not in err:
            raise Stop(f"Không hỏi được GitHub về {target.full}:\n{err}")
        return None, None
    ok, pages, _ = api(f"repos/{target.full}/pages")
    return repo, pages if ok else None


def enable_pages(target, pages):
    want = {"build_type": "legacy", "source": {"branch": BRANCH, "path": "/"}}
    if pages and pages.get("build_type") != "workflow" and pages.get("source") == want["source"]:
        return
    if pages and not agree(f"Pages của repo này đang lấy từ {'GitHub Actions' if pages.get('build_type') == 'workflow' else (pages.get('source') or {}).get('branch', 'nguồn khác')}. Chuyển sang nhánh {BRANCH}?", risky=True):
        raise Stop(f"Trang đã nằm ở nhánh {BRANCH} nhưng chưa được đăng. Đổi tại {target.web}/settings/pages")
    ok, _, err = api(f"repos/{target.full}/pages", "PUT" if pages else "POST", want)
    if not ok and not pages and "409" in err:
        # GitHub có thể tự bật Pages ngay sau lần đẩy đầu tiên, và có khi chọn nhánh khác
        ok, _, err = api(f"repos/{target.full}/pages", "PUT", want)
    if not ok and "409" not in err:
        if "plan" in err or "upgrade" in err.lower():
            raise Stop(f"Repo đang ở chế độ riêng tư, tài khoản miễn phí chỉ có Pages với repo công khai.\n  Đổi tại {target.web}/settings, hoặc chạy lại với một repo khác.")
        raise Stop(f"Không bật được GitHub Pages:\n{err}\n  Bật bằng tay tại {target.web}/settings/pages: chọn Deploy from a branch, nhánh {BRANCH}.")
    note("Đã bật GitHub Pages.")


def fetch(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "Mozilla/5.0"}), timeout=20) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, b""
    except OSError as e:
        return 0, str(e).encode()


def check_live(url):
    """Tải trang chủ và mọi tệp nó cần từ mạng. Trả về (số tệp, danh sách lỗi)."""
    status, home = fetch(url)
    if status != 200:
        return 0, [f"{url}: " + (f"mã {status}" if status else f"không kết nối được ({home.decode(errors='replace')})")]
    todo = {urljoin(url, a) for a in Links(home.decode("utf-8", "replace")).assets if not a.startswith("data:")}
    todo = {u for u in todo if urlsplit(u).netloc == urlsplit(url).netloc}
    with ThreadPoolExecutor(8) as pool:
        got = list(pool.map(lambda u: (u, fetch(u)[0]), sorted(todo)))
    return len(got) + 1, [f"{u}: mã {s}" for u, s in got if s != 200]


def wait_live(target, site, commit, me, minutes=10, pause=8):
    say(f"Chờ GitHub đăng trang tại {target.url} (thường 1 đến 3 phút)")
    home, start, asked = (site.root / "index.html").read_bytes(), time.time(), False
    while time.time() - start < minutes * 60:
        if fetch(f"{target.url}?v={commit[:12]}")[1] == home:
            print()
            count, bad = check_live(target.url)
            if bad:
                raise Stop("Trang đã lên nhưng thiếu tệp:\n" + "\n".join(f"  - {b}" for b in bad[:10]))
            note(f"Trang chủ và {count - 1} tệp đi kèm đều tải được.")
            return
        if me:
            ok, last, _ = api(f"repos/{target.full}/pages/builds/latest")
            mine = ok and (last or {}).get("commit") == commit
            if mine and last.get("status") == "errored":
                raise Stop(f"GitHub báo lỗi khi đăng: {(last.get('error') or {}).get('message')}\n  Xem tại {target.web}/actions")
            if not mine and not asked and time.time() - start > 30:
                asked = True
                api(f"repos/{target.full}/pages/builds", "POST")  # nhắc GitHub nếu nó chưa tự chạy
        print(".", end="", flush=True)
        time.sleep(pause)
    raise Stop(f"Đã đẩy xong nhưng sau {minutes} phút trang chưa hiện bản mới.\n  Xem tiến trình tại {target.web}/actions, rồi chạy lại với --check.")


# ---------------------------------------------------------------- ghép các bước

def by_hand(target, step):
    """Dùng khi không có GitHub CLI."""
    if step == "repo":
        note("Nếu chưa có repo, trình duyệt sẽ mở trang tạo repo. Giữ nguyên tên, chọn Public, không tích ô nào khác, bấm Create repository.")
        link = f"https://github.com/new?name={target.repo}&visibility=public"
    else:
        note(f"Trình duyệt sẽ mở phần Pages. Mục Source chọn Deploy from a branch, Branch chọn {BRANCH} và / (root), rồi bấm Save.")
        link = f"{target.web}/settings/pages"
    note(link)
    if not AUTO:
        webbrowser.open(link)
        ask("Xong thì nhấn Enter")


def main():
    global AUTO
    p = argparse.ArgumentParser(prog="deploy.bat", description="Đưa web Next.js hoặc React lên GitHub Pages.")
    p.add_argument("folder", nargs="?", help="thư mục web, nơi có package.json")
    p.add_argument("--repo", default="", help="tai-khoan/ten-repo")
    p.add_argument("--test", action="store_true", help="build, kiểm tra và xem thử trên máy, không đụng tới GitHub")
    p.add_argument("--check", action="store_true", help="kiểm tra trang đang chạy trên mạng")
    p.add_argument("--setup", action="store_true", help="chỉ cài công cụ và đăng nhập GitHub")
    p.add_argument("--yes", action="store_true", help="không hỏi lại, trừ những việc ghi đè")
    o = p.parse_args()
    AUTO = o.yes

    say("Kiểm tra công cụ")
    check_node()
    me = ""
    if not o.test and not o.check:
        need("git")
        me = login()
    if o.setup:
        note("Máy đã sẵn sàng.")
        return

    folder = (o.folder or "").strip(' "')
    if not folder:
        near = next((d for d in (Path.cwd(), HERE.parent) if (d / "package.json").is_file()), None)
        folder = ask(f"Thư mục web (Enter = {near})" if near else "Thư mục web", str(near or "")).strip(' "')
        if not folder:
            raise Stop("Chưa chọn thư mục web.")
    project = Project(folder)
    note(f"Dự án {project.label}: {project.dir}")

    if o.test and not o.repo and str(project.dir) not in load_saved():
        owner, repo = "ten-cua-ban", project.slug()
    else:
        owner, repo = choose_repo(project, o.repo, me)
    cname = project.dir / "public" / "CNAME"
    domain = cname.read_text(encoding="utf-8").strip() if cname.is_file() else ""
    exists = pages = None
    if me:
        exists, pages = find_repo(Target(owner, repo))
        if exists:
            owner, repo = exists["full_name"].split("/")  # đúng chữ hoa thường như trên GitHub
            if exists.get("private") and not agree("Repo này đang riêng tư, chỉ tài khoản trả phí mới bật được Pages cho repo riêng tư. Vẫn tiếp tục?"):
                raise Stop(f"Đổi repo sang công khai tại {exists.get('html_url') or f'https://github.com/{owner}/{repo}'}/settings, hoặc chọn repo khác.")
        domain = (pages or {}).get("cname") or domain
    target = Target(owner, repo, domain)

    if o.check:
        say(f"Kiểm tra {target.url}")
        count, bad = check_live(target.url)
        if bad:
            raise Stop("Trang chưa đúng:\n" + "\n".join(f"  - {b}" for b in bad[:10]))
        note(f"Trang chủ và {count - 1} tệp đi kèm đều tải được.")
        return

    install(project)
    with tempfile.TemporaryDirectory(prefix="pages-", ignore_cleanup_errors=True) if sys.version_info >= (3, 10) else tempfile.TemporaryDirectory(prefix="pages-") as tmp:
        work = Path(tmp).resolve()
        build(project, target, work / "site")
        site = Site(work / "site", target.base)
        good = review(project, target, site)

        if o.test:
            server, link = preview(site)
            say(f"Xem thử tại {link}")
            note("Đường dẫn, chữ hoa thường và trang 404 giống như trên GitHub Pages.")
            if not AUTO:
                webbrowser.open(link)
                ask("Nhấn Enter để kết thúc")
            server.shutdown()
            if not good:
                raise Stop("Còn lỗi cần sửa trước khi đưa lên mạng.")
            return
        if not good and not agree("Vẫn đưa lên dù còn lỗi?", risky=True):
            raise Stop("Chưa có gì được đưa lên GitHub. Sửa các lỗi trên rồi chạy lại.")

        say("Sắp đưa lên mạng, ai cũng xem được")
        note(f"Địa chỉ : {target.url}")
        note(f"Repo    : {target.web}" + ("" if exists or not me else " (sẽ tạo mới, công khai)"))
        note(f"Nội dung: {len(site.files)} tệp đã build. Mã nguồn không được đẩy lên.")
        if not agree("Tiếp tục?"):
            raise Stop("Đã dừng, chưa thay đổi gì trên GitHub.")

        if me and not exists:
            made = run("gh", "repo", "create", target.full, "--public")
            if made.returncode != 0:
                raise Stop(f"Không tạo được repo:\n{made.stderr.strip()}")
            note(f"Đã tạo {target.web}")
        elif not me:
            by_hand(target, "repo")
        commit = publish(project, target, site, me, work)
        saved = load_saved()
        saved[str(project.dir)] = target.full
        SAVED.write_text(json.dumps(saved, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        enable_pages(target, pages) if me else by_hand(target, "pages")
        wait_live(target, site, commit, me)

    say(f"Xong. Trang đang chạy tại {target.url}")
    note("Lần sau sửa web xong, chạy lại đúng lệnh này để cập nhật.")
    if not AUTO:
        webbrowser.open(target.url)


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    try:
        main()
    except Stop as e:
        print(f"\nDừng lại: {e}")
        sys.exit(1)
    except KeyboardInterrupt:
        print("\nĐã huỷ.")
        sys.exit(130)

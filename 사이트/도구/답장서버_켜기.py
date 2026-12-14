"""범이 답장 서버 켜기 (사이트 폴더의 '답장서버_켜기.bat' 을 더블클릭하면 실행돼요)

1. Claude SDK(anthropic)가 없으면 설치해요.
2. 클립보드에 복사해 둔 API 키(sk-ant- 로 시작)를 읽어요. 키는 화면에 보여 주지 않고, 파일에도 저장하지 않아요.
3. 빈 포트를 찾아 답장 서버를 켜고, 브라우저로 소원길을 열어요.
이 창을 닫으면 서버가 꺼져요.
"""
import importlib.util
import os
import runpy
import socket
import subprocess
import sys
import threading
import webbrowser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
SERVER = SITE / "도구" / "답장_서버.py"


def say(msg=""):
    print(msg, flush=True)


def stop(msg):
    say("\n[안내] " + msg)
    input("\nEnter 를 누르면 창이 닫혀요...")
    sys.exit(1)


# 1) Claude SDK 확인·설치
if importlib.util.find_spec("anthropic") is None:
    say("Claude SDK 를 설치하고 있어요. 1분쯤 걸려요...")
    r = subprocess.run([sys.executable, "-m", "pip", "install", "--user", "-q", "anthropic"])
    if r.returncode != 0 or importlib.util.find_spec("anthropic") is None:
        stop("설치에 실패했어요. 인터넷 연결을 확인해 주세요.")
    say("설치 끝!\n")


# 2) 클립보드에서 키 읽기
def clipboard():
    try:
        out = subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"],
                             capture_output=True, text=True, encoding="utf-8", timeout=10)
        return (out.stdout or "").strip()
    except Exception:
        return ""


key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
if not key.startswith("sk-ant-"):
    key = clipboard()
while not key.startswith("sk-ant-"):
    say("클립보드에 API 키가 없어요.")
    say("  1) Claude Console 에서 키(sk-ant- 로 시작)를 Ctrl+C 로 복사하고")
    say("  2) 이 창으로 돌아와 Enter 를 눌러 주세요.  (그만두려면 창을 닫으면 돼요)")
    try:
        input()
    except EOFError:
        sys.exit(1)
    key = clipboard()

os.environ["ANTHROPIC_API_KEY"] = key
subprocess.run(["powershell", "-NoProfile", "-Command", "Set-Clipboard -Value ' '"], capture_output=True)  # 다른 곳에 실수로 붙여 넣지 않게
say(f"키를 넣었어요 (앞부분 {key[:11]}…, 길이 {len(key)}).")


# 3) 빈 포트 찾기 → 브라우저 열기 → 서버 켜기
def free_port(start=8790):
    for p in range(start, start + 20):
        with socket.socket() as s:
            try:
                s.bind(("127.0.0.1", p))
                return p
            except OSError:
                continue
    stop("쓸 수 있는 포트를 찾지 못했어요.")


port = free_port()
url = f"http://localhost:{port}/"
say(f"\n소원길 주소: {url}")
say("이 창을 닫으면 범이 답장 서버도 꺼져요. 발표가 끝날 때까지 켜 두세요.\n")
threading.Timer(1.5, lambda: webbrowser.open(url)).start()

os.chdir(SITE)
sys.argv = [str(SERVER), str(port)]
runpy.run_path(str(SERVER), run_name="__main__")

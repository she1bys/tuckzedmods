#!/usr/bin/env python3
"""Static dev server for tuckzed mods.

Mirrors the GitHub Pages hosting behaviour used in production:
  * serves files from the repository root
  * resolves extensionless "clean" URLs (e.g. /admin -> admin.html)
  * falls back to 404.html for unknown paths

Usage: python3 .cursor/dev-server.py [port]
"""

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


class CleanURLHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        local = super().translate_path(path)
        if os.path.isdir(local):
            return local
        if os.path.exists(local):
            return local
        _, ext = os.path.splitext(local)
        if not ext:
            html = local + ".html"
            if os.path.exists(html):
                return html
        return local

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            fallback = os.path.join(ROOT, "404.html")
            if os.path.exists(fallback):
                try:
                    with open(fallback, "rb") as fh:
                        body = fh.read()
                    self.send_response(404)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
                except OSError:
                    pass
        super().send_error(code, message, explain)


if __name__ == "__main__":
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("0.0.0.0", PORT), CleanURLHandler)
    print(f"tuckzed mods dev server running at http://localhost:{PORT} (root: {ROOT})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()

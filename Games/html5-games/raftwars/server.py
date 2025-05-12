from http.server import SimpleHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, unquote
import os

class NoCacheHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlparse(self.path).path
        self.path = unquote(path)  # Remove query string
        return super().do_GET()

if __name__ == "__main__":
    PORT = 8080
    with HTTPServer(('', PORT), NoCacheHandler) as httpd:
        print(f"Serving on http://localhost:{PORT}")
        httpd.serve_forever()

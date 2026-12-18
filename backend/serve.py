"""Serve both Railway's IPv4 health checks and IPv6 private traffic."""
import os
import socket

import uvicorn


def main():
    port = int(os.getenv("PORT", "8000"))
    # asyncio's host="::" listener is IPv6-only. An explicit dual-stack
    # socket also accepts the platform's IPv4 readiness requests.
    with socket.create_server(("::", port), family=socket.AF_INET6,
                              dualstack_ipv6=True) as listener:
        uvicorn.run("backend.app.main:app", fd=listener.fileno(),
                    proxy_headers=False, access_log=False)


if __name__ == "__main__":
    main()

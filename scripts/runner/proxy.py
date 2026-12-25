"""CONNECT only. No TLS termination, private destinations, redirects or HTTP logs."""
import asyncio
import ipaddress
import re
import socket
import sys

HOSTS = {
    "github.com", "api.github.com", "codeload.github.com", "objects.githubusercontent.com",
    "objects-origin.githubusercontent.com", "github-releases.githubusercontent.com",
    "github-registry-files.githubusercontent.com", "release-assets.githubusercontent.com",
    "legislatie.just.ro", "pypi.org", "files.pythonhosted.org"
}


def allowed(name):
    return bool(re.fullmatch(r"[a-z0-9-]+(?:\.[a-z0-9-]+)+", name)) and (
        name in HOSTS or name.endswith((".actions.githubusercontent.com", ".blob.core.windows.net")))


async def relay(reader, writer):
    while chunk := await reader.read(65536):
        writer.write(chunk)
        await writer.drain()


async def proxy(client, sink):
    server = None
    tasks = set()
    try:
        req = await asyncio.wait_for(client.readuntil(b"\r\n\r\n"), 12)
        match = re.fullmatch(rb"CONNECT ([a-z0-9.-]{1,253}):443 HTTP/1\.[01]", req.split(b"\r\n", 1)[0], re.I)
        name = match[1].decode("ascii").lower() if match else ""
        if not allowed(name):
            sink.write(b"HTTP/1.1 403 Forbidden\r\n\r\n")
            await sink.drain()
            return
        loop = asyncio.get_running_loop()
        addresses = await loop.getaddrinfo(name, 443, family=socket.AF_INET, type=socket.SOCK_STREAM)
        for record in addresses:
            dest = ipaddress.ip_address(record[-1][0])
            if not dest.is_global or dest.is_multicast:
                continue
            try:
                source, server = await asyncio.wait_for(asyncio.open_connection(str(dest), 443), 8)
                break
            except OSError:
                continue
        if not server:
            raise OSError("Unreachable")
        sink.write(b"HTTP/1.1 200 Connection Established\r\n\r\n")
        await sink.drain()
        tasks = {asyncio.create_task(relay(client, server)), asyncio.create_task(relay(source, sink))}
        await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
    except (OSError, EOFError, asyncio.LimitOverrunError):
        if not server:
            sink.write(b"HTTP/1.1 502 Bad Gateway\r\n\r\n")
    finally:
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
        if server:
            server.close()
        sink.close()


async def main():
    address = socket.gethostbyname(sys.argv[1])
    service = await asyncio.start_server(proxy, address, 8181, limit=16384)
    async with service:
        await service.serve_forever()


if __name__ == "__main__":
    asyncio.run(main())

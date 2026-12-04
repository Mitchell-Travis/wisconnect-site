"""Separate hosted HTTPS configuration from the opt-in local/LAN pilot."""
import os
from ipaddress import ip_address, ip_network
from urllib.parse import urlsplit

LOCAL_ORIGIN = 'http://localhost:3000'
HOSTED = os.getenv('WISCONNECT_ENV') == 'production'
LAN_ORIGIN = os.getenv('WISCONNECT_LAN_ORIGIN', '')
LAN_NETWORK = None
LAN_HOST = None


def validate_lan(origin, network):
    parsed = urlsplit(origin)
    address = ip_address(parsed.hostname or '')
    subnet = ip_network(network, strict=True)
    private = [ip_network(value) for value in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16')]
    if (parsed.scheme != 'http' or parsed.username or parsed.password
            or parsed.path or parsed.query or parsed.fragment or not parsed.port
            or address.version != 4 or subnet.version != 4
            or not any(subnet.subnet_of(block) for block in private)
            or subnet.prefixlen < 24 or address not in subnet
            or address in {subnet.network_address, subnet.broadcast_address}
            or origin != f'http://{address}:{parsed.port}'):
        raise ValueError('Use an exact HTTP private IPv4 origin and its /24 or smaller local subnet.')
    return str(address), subnet


if LAN_ORIGIN:
    if os.getenv('WISCONNECT_LOCAL_AUTH') != '1':
        raise ValueError('Mobile preview requires the explicit local authentication pilot.')
    LAN_HOST, LAN_NETWORK = validate_lan(LAN_ORIGIN, os.getenv('WISCONNECT_LAN_CIDR', ''))

ORIGIN = LAN_ORIGIN or LOCAL_ORIGIN
GATEWAY_SECRET = ''
ALLOWED_HOSTS = [LAN_HOST] if LAN_HOST else ['localhost', '127.0.0.1']
if HOSTED:
    if LAN_ORIGIN or os.getenv('WISCONNECT_LOCAL_AUTH') == '1':
        raise ValueError('Hosted services cannot enable the local authentication pilot.')
    ORIGIN = os.environ['WISCONNECT_PUBLIC_ORIGIN']
    parsed = urlsplit(ORIGIN)
    if (parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password
            or parsed.path or parsed.query or parsed.fragment or parsed.port
            or ORIGIN != f'https://{parsed.hostname}' or '.' not in parsed.hostname):
        raise ValueError('Set one exact HTTPS public origin without a path or port.')
    GATEWAY_SECRET = os.environ['WISCONNECT_GATEWAY_SECRET']
    if len(GATEWAY_SECRET) < 32:
        raise ValueError('Use a randomly generated gateway secret of at least 32 characters.')
    api_host = os.environ['WISCONNECT_API_HOST']
    if not api_host or any(c not in 'abcdefghijklmnopqrstuvwxyz0123456789.-' for c in api_host):
        raise ValueError('Set the exact private API hostname.')
    ALLOWED_HOSTS = [api_host, 'healthcheck.railway.app']
    if not os.getenv('DATABASE_URL'):
        raise ValueError('Hosted services require an explicit DATABASE_URL.')


def allowed_client(host):
    try:
        return ip_address(host) in LAN_NETWORK if LAN_NETWORK else host in {'127.0.0.1', '::1'}
    except ValueError:
        return False

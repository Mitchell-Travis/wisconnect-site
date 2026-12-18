"""Readiness checks for the local regression servers."""
from collections.abc import Callable
from subprocess import Popen
from time import monotonic, sleep
from urllib.error import URLError


def wait_for_server(process: Popen, probe: Callable[[], int], expected: int = 200) -> None:
    # Cold imports can take over ten seconds on a busy developer machine.
    # Only retry connection failures. A bad response is a failed check.
    deadline = monotonic() + 30
    while True:
        if process.poll() is not None:
            raise AssertionError(f"Test server exited before readiness (code {process.returncode})")
        try:
            status = probe()
        except URLError as error:
            if monotonic() >= deadline:
                raise AssertionError("Test server did not become reachable in 30 seconds") from error
            sleep(0.1)
            continue
        if status != expected:
            raise AssertionError(f"Test server returned HTTP {status}, expected {expected}")
        return

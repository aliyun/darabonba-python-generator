"""Exercise the generated ECS package after release metadata changes."""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
env = dict(os.environ, NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")


def run(*args, cwd=None):
    subprocess.run(list(map(str, args)), cwd=cwd, env=env, check=True)


def check(version, *args):
    env["ECS_EXPECTED_PV"] = version
    run("node", here / "header.js", *sys.argv[1:], *args)


with tempfile.TemporaryDirectory() as folder:
    temp = Path(folder)
    product = temp / "product"
    shutil.copytree(here.parent / "output/pop-ecs", product,
                    ignore=shutil.ignore_patterns("vendor", "bin", "obj", ".build", ".git"))

    lib = product / "alibabacloud_ecs20140526"
    for version in ("6.1.2", "6.1.3"):
        (lib / "__init__.py").write_text('__version__ = "' + version + '"\n')
        site = temp / version
        run(sys.executable, "-m", "pip", "install", "--no-build-isolation",
            "--no-deps", "--target", site, product)
        env["PYTHONPATH"] = str(site) + os.pathsep + os.environ.get("PYTHONPATH", "")
        check(version, sys.executable, here / "main.py")
    env["PYTHONPATH"] = str(product) + os.pathsep + os.environ.get("PYTHONPATH", "")
    check("6.1.3", sys.executable, here / "main.py")

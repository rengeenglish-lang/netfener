"""Verify Cambridge access against a new disposable local database only."""
import getpass
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import quote, urlparse
from uuid import uuid4

project = Path(__file__).resolve().parents[2]
report_path = Path(__file__).with_name("access-database-test-result.json")
log_path = Path(__file__).with_name("access-database-test.log")
db_name = "netfener_yle_access_" + uuid4().hex[:16] + "_test"
db_role = getpass.getuser()
if not re.fullmatch(r"netfener_yle_access_[0-9a-f]{16}_test", db_name):
    raise RuntimeError("Unexpected database name")
database_url = f"postgresql://{quote(db_role, safe='')}@localhost:5432/{db_name}"
target = urlparse(database_url)
if target.hostname != "localhost" or target.path != "/" + db_name or not db_name.endswith("_test"):
    raise RuntimeError("Only the new isolated localhost database is allowed")
unused_passfile = Path(__file__).with_name(db_name + ".pgpass")
if unused_passfile.exists():
    raise RuntimeError("Refusing to use an existing password file")

# Do not inherit connection settings, service files or database credentials.
test_env = {key: os.environ[key] for key in ("PATH", "HOME", "USER", "LOGNAME", "TMPDIR", "LANG", "LC_ALL") if key in os.environ}
test_env.update({
    "DATABASE_URL": database_url,
    "DATABASE_URL_UNPOOLED": database_url,
    "CI": "true",
    "NODE_ENV": "test",
    "PGHOST": "localhost",
    "PGPORT": "5432",
    "PGUSER": db_role,
    "PGDATABASE": "postgres",
    "PGPASSFILE": str(unused_passfile),
})
connection = ["--host=localhost", "--port=5432", "--username=" + db_role, "--maintenance-db=postgres"]
result = {"database": db_name, "host": "localhost", "created": False, "schemaInitialized": False, "testsPassed": False, "cleanedUp": False}
log_path.write_text("")

def run(stage, args):
    print(stage, flush=True)
    completed = subprocess.run(args, cwd=project, env=test_env, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    with log_path.open("a") as log:
        log.write("\n" + stage + "\n" + completed.stdout)
    if completed.stdout.strip():
        print(completed.stdout, end="", flush=True)
    if completed.returncode:
        raise subprocess.CalledProcessError(completed.returncode, args)
    return completed.stdout

exit_code = 1
try:
    # createdb fails if the unique name already exists. Never reuse an existing DB.
    run("Create isolated local database", ["/opt/homebrew/bin/createdb", *connection, "--template=template0", db_name])
    result["created"] = True
    run("Initialize empty test schema", [str(project / "node_modules/.bin/prisma"), "db", "push", "--schema=prisma/schema.prisma"])
    result["schemaInitialized"] = True
    run("Run ESOL, Cambridge result and Kids database tests", [
        "node", "--import", "tsx", "--conditions=react-server", "--test",
        "tests/esol-database.test.ts",
        "tests/cambridge-results-database.test.ts",
        "tests/kids-database.test.ts",
    ])
    result["testsPassed"] = True
    exit_code = 0
except Exception as error:
    result["error"] = str(error)
    print(type(error).__name__ + ": " + str(error), flush=True)
finally:
    if result["created"]:
        try:
            # Cleanup is restricted to the exact name created successfully above.
            run("Drop only this run's temporary database", ["/opt/homebrew/bin/dropdb", *connection, db_name])
            output = run("Verify temporary database was removed", [
                "/opt/homebrew/bin/psql", "--host=localhost", "--port=5432",
                "--username=" + db_role, "--dbname=postgres", "--no-psqlrc", "--tuples-only", "--no-align",
                "--command=SELECT count(*) FROM pg_database WHERE datname = '" + db_name + "';",
            ])
            result["cleanedUp"] = output.splitlines()[-1].strip() == "0"
            if not result["cleanedUp"]:
                exit_code = 1
        except Exception as error:
            result["cleanupError"] = str(error)
            exit_code = 1
    report_path.write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps(result), flush=True)
sys.exit(exit_code)

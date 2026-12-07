#!/usr/bin/env python3
"""Build one December verified row from saved SQLite and completed collection evidence."""
import contextlib
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import signal
import sqlite3
import stat
import subprocess
import sys
import tempfile
import time

ACTIVE = {"가평글램핑", "포천글램핑", "경남글램핑", "사천글램핑", "서울근교글램핑", "대전글램핑"}
REPORT_MONTH = "2026-12"
LAST_REPORT_DAY = "2026-12-31"
LAST_CAPTURE_DAY = "2027-01-01"
KST = dt.timezone(dt.timedelta(hours=9))
MIB = 1024 * 1024
SAFE_RUN = re.compile(r"[A-Za-z0-9][A-Za-z0-9_-]{0,239}")
SHA = re.compile(r"[a-f0-9]{64}")
CORE = (
    ("company_master/companies.json", 192),
    ("company_integrated/capacity-bases.json", 64),
    ("company_integrated/capacity-history-index.json", 64),
)


def need(condition, code):
    if not condition:
        raise ValueError(code)


def timestamp(value):
    need(isinstance(value, str) and len(value) <= 40, "INVALID_CLOCK")
    parsed = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
    need(parsed.tzinfo is not None, "INVALID_CLOCK")
    return parsed


def date_of(value):
    return value.astimezone(KST).date().isoformat()


def sha(value):
    return hashlib.sha256(value).hexdigest()


def signature(st):
    return st.st_size, st.st_mtime_ns, st.st_ctime_ns, st.st_ino, st.st_dev, st.st_nlink


def regular(filename, bound):
    st = filename.lstat()
    need(filename.resolve(strict=True) == filename and stat.S_ISREG(st.st_mode)
         and st.st_nlink == 1 and 0 < st.st_size <= bound, "INPUT_FILE_BOUND")
    return st


def unchanged(filename, before):
    need(signature(filename.lstat()) == signature(before), "INPUT_FILE_CHANGED")


def file_read(filename, size):
    before = regular(filename, size)
    with os.fdopen(os.open(filename, os.O_RDONLY | os.O_NOFOLLOW), "rb") as handle:
        need(signature(os.fstat(handle.fileno())) == signature(before), "INPUT_FILE_CHANGED")
        raw = handle.read(size + 1)
        need(len(raw) == before.st_size and signature(os.fstat(handle.fileno())) == signature(before),
             "INPUT_FILE_CHANGED")
    unchanged(filename, before)
    return raw


def copy_core(source, destination, size):
    before = regular(source, size)
    destination.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with os.fdopen(os.open(source, os.O_RDONLY | os.O_NOFOLLOW), "rb") as reader, destination.open("xb") as writer:
        need(signature(os.fstat(reader.fileno())) == signature(before), "CORE_SOURCE_CHANGED")
        shutil.copyfileobj(reader, writer, MIB)
        need(writer.tell() == before.st_size and signature(os.fstat(reader.fileno())) == signature(before),
             "CORE_SOURCE_CHANGED")
    unchanged(source, before)
    return before


def read_evidence(data, keyword, rid, expected_time):
    file = data / "history/collection_postprocess/runs" / (sha(rid.encode()) + ".json")
    receipt = json.loads(file_read(file, 128 * 1024))
    match = re.fullmatch(r"rotation_(2026-12-\d\d)_([1-6])", str(receipt.get("scheduleOccurrenceId")))
    need(receipt.get("version") == 1 and receipt.get("runId") == rid and receipt.get("status") == "complete"
         and match and "2026-12-01" <= match[1] <= min(date_of(expected_time), LAST_REPORT_DAY)
         and timestamp(receipt.get("finishedAt")) == expected_time, "DB_RECEIPT_NOT_BOUND")
    raw = file_read(data / "outputs" / rid / "manifest.json", MIB)
    manifest = json.loads(raw)
    need(sha(raw) == receipt.get("result", {}).get("sourceManifestSha256")
         and manifest.get("keyword") == keyword and manifest.get("trigger") == "scheduled"
         and manifest.get("collectionQuality", {}).get("status") == "complete", "MANIFEST_NOT_BOUND")


def source_stamp(file):
    before = file.lstat()
    need(file.resolve(strict=True) == file and stat.S_ISREG(before.st_mode) and before.st_nlink == 1,
         "HISTORY_SOURCE_NOT_REGULAR")
    s = signature(before)
    return before, ":".join(str(v) for v in s[:5])


def capture(data, work, keyword, rid, ready_at, gate_at, allowed, max_deadline):
    original = data / "history/observations.jsonl"
    original_stat, source_signature = source_stamp(original)
    db = data / "history/indexes/observations.sqlite"
    db_stat = regular(db, 8 * 1024 * MIB)
    if shutil.disk_usage(work).free < 384 * MIB:
        raise ValueError("SCRATCH_SPACE_BOUND")
    history = work / "data/history/observations.jsonl"
    history.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    deadline = min(max_deadline, time.monotonic() + 70)
    digest = hashlib.sha256()
    seen, consumed, written, matching, prior = 0, 0, 0, 0, 0
    with contextlib.closing(sqlite3.connect(db.as_uri() + "?mode=ro", uri=True, timeout=2)) as connection:
        connection.execute("PRAGMA query_only=ON")
        need(connection.execute("PRAGMA query_only").fetchone()[0] == 1, "DB_NOT_READ_ONLY")
        connection.execute("PRAGMA cache_size=-8192")
        connection.set_progress_handler(lambda: time.monotonic() > deadline, 5000)
        connection.execute("BEGIN")
        captured_at = dt.datetime.now(dt.timezone.utc)
        need(captured_at >= ready_at and date_of(captured_at) <= LAST_CAPTURE_DAY, "INVALID_CAPTURE_CLOCK")
        metadata = connection.execute("select payload,checksum from metadata where id=1").fetchone()
        need(metadata and 0 < len(metadata[0]) < 65536 and sha(metadata[0].encode()) == metadata[1]
             and json.loads(metadata[0])["source"]["signature"] == source_signature, "HISTORY_INDEX_UNVERIFIED")
        expected = connection.execute(
            "select count(*) from physical_rows indexed by history_month where monthly_month=?", (REPORT_MONTH,)
        ).fetchone()[0]
        need(0 < expected <= 150000, "INDEX_ROW_BOUND")
        with history.open("xb") as writer:
            for ordinal, raw, row_sha, run_id in connection.execute(
                "select ordinal,cast(rawline as blob),line_hash,run_id from physical_rows indexed by history_month"
                " where monthly_month=? order by ordinal", (REPORT_MONTH,)
            ):
                need(ordinal > prior and 0 < len(raw) <= MIB and time.monotonic() < deadline, "INDEX_ROW_BOUND")
                prior, seen, consumed = ordinal, seen + 1, consumed + len(raw)
                need(consumed <= 900 * MIB, "INDEX_BYTES_BOUND")
                row = json.loads(raw)
                if row.get("keyword") != keyword:
                    continue
                line = raw.rstrip(b"\n") + b"\n"
                need(sha(line) == row_sha and (not row.get("runId") or row["runId"] == run_id), "INDEX_ROW_UNVERIFIED")
                observed_at = timestamp(row.get("collectedAt"))
                if observed_at > gate_at and (observed_at > ready_at or run_id not in allowed):
                    continue
                writer.write(line)
                digest.update(line)
                written += len(line)
                matching += run_id == rid
                need(written <= 180 * MIB, "KEYWORD_INPUT_BOUND")
        need(seen == expected, "INDEX_COUNT_CHANGED")
        connection.rollback()
    unchanged(original, original_stat)
    current = db.lstat()
    need((current.st_ino, current.st_dev) == (db_stat.st_ino, db_stat.st_dev), "INDEX_FILE_CHANGED")
    return {
        "sourceSha256": digest.hexdigest(),
        "indexedRows": seen,
        "inputBytes": written,
        "candidateRows": matching,
        "capturedAt": captured_at.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
    }, original_stat


def run():
    deadline = time.monotonic() + 145
    need(len(sys.argv) == 4, "ARGS")
    data, code = Path(sys.argv[1]), Path(sys.argv[2])
    need(data.is_absolute() and data.is_dir() and data.resolve() == data
         and code.is_absolute() and code.is_dir() and code.resolve() == code, "PATH")
    need(len(sys.argv[3].encode()) <= 16384, "REQUEST_BOUND")
    request = json.loads(sys.argv[3])
    need(set(request) == {"keyword", "runId", "dbCompletedAt", "initialCapturedAt", "allowedRunIds"}, "REQUEST_FIELDS")
    rid, keyword = request["runId"], request["keyword"]
    allowed = request["allowedRunIds"]
    need(keyword in ACTIVE and isinstance(rid, str) and SAFE_RUN.fullmatch(rid)
         and isinstance(allowed, list) and 1 <= len(allowed) <= 31
         and all(isinstance(r, str) and SAFE_RUN.fullmatch(r) for r in allowed)
         and len(set(allowed)) == len(allowed) and rid in allowed, "REQUEST_SCOPE")
    ready_at, gate_at = timestamp(request["dbCompletedAt"]), timestamp(request["initialCapturedAt"])
    need("2026-12-01" <= date_of(ready_at) <= LAST_CAPTURE_DAY and date_of(gate_at).startswith(REPORT_MONTH),
         "REQUEST_CLOCK")
    read_evidence(data, keyword, rid, ready_at)
    os.umask(0o077)
    with tempfile.TemporaryDirectory(prefix="sa-december-verify-", dir="/tmp") as scratch:
        work = Path(scratch)
        evidence, original_stat = capture(data, work, keyword, rid, ready_at, gate_at, set(allowed), deadline)
        result = {key: request[key] for key in ("keyword", "runId", "dbCompletedAt")}
        result.update({key: evidence[key] for key in ("capturedAt", "sourceSha256", "indexedRows")})
        if evidence["candidateRows"] == 0:
            return {**result, "adopted": False, "products": None, "auditChecks": 0}
        signatures = {name: copy_core(data / name, work / "data" / name, size * MIB) for name, size in CORE}
        # The child has no copied credentials, write permission to live data, or provider path.
        token = {**request, **evidence, "asOfDay": min(date_of(ready_at), LAST_REPORT_DAY)}
        (work / "request.json").write_text(json.dumps(token, ensure_ascii=False), encoding="utf-8")
        node = shutil.which("node")
        need(node, "NODE_REQUIRED")
        args = [
            str(Path(node).resolve(strict=True)), "--no-warnings", "--permission", "--expose-internals", "--max-old-space-size=640",
            "--allow-fs-read=" + str(code), "--allow-fs-read=" + str(work),
            "--allow-fs-read=" + str(data / "outputs"), "--allow-fs-read=/sys/fs/cgroup", "--allow-fs-read=/proc/meminfo",
            "--allow-fs-write=" + str(work), str(code / "scripts/replay_december_verified_scope.cjs"),
            str(work), str(code), str(data / "outputs"),
        ]
        remaining = deadline - time.monotonic()
        need(remaining >= 5, "REPLAY_TIME_BUDGET")
        with (work / "worker.log").open("xb") as log:
            completed = subprocess.run(args, cwd=code, stdout=log, stderr=log, timeout=remaining,
                                       check=False, env={"PATH": os.defpath, "TZ": "UTC"})
        if completed.returncode != 0:
            with (work / "worker.log").open("rb") as log:
                diagnostic = re.search(rb"DECEMBER_REPLAY [A-Z0-9_]{1,100}", log.read(8192))
            raise ValueError(diagnostic[0].decode().replace(" ", "_") if diagnostic else "REPLAY_FAILED")
        for name, before in signatures.items():
            unchanged(data / name, before)
        unchanged(data / "history/observations.jsonl", original_stat)
        read_evidence(data, keyword, rid, ready_at)
        child = json.loads(file_read(work / "result.json", 32768))
        need(set(child) == {"adopted", "auditChecks", "products"} and isinstance(child["adopted"], bool)
             and isinstance(child["auditChecks"], int) and child["auditChecks"] > 0
             and (child["products"] is None) == (not child["adopted"]), "REPLAY_RESPONSE")
        return {**result, **child}


def terminate(_signal, _frame):
    raise SystemExit(143)


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, terminate)
    try:
        print(json.dumps(run(), ensure_ascii=False, separators=(",", ":")))
    except Exception as fault:
        message = str(fault)
        detail = message if re.fullmatch(r"[A-Z0-9_]{1,80}", message) else type(fault).__name__.upper()
        print("KEYWORD_VERIFIED_DECEMBER_" + detail,
              file=sys.stderr)
        sys.exit(1)

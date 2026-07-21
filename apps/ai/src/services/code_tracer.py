"""Step-by-step Python code tracer for educational visualization."""

from __future__ import annotations

import asyncio
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

from pydantic import BaseModel, Field

from src.logging_config import get_logger

logger = get_logger(__name__)

DEFAULT_MAX_STEPS = 200
MAX_STEPS_LIMIT = 500
DEFAULT_TIMEOUT_MS = 12000
MAX_SOURCE_CHARS = 50000


def _build_runner(source: str, trace_path: str, max_steps: int) -> str:
    escaped_source = json.dumps(source)
    escaped_trace = json.dumps(trace_path)
    return f'''import io
import json
import sys
from collections import Counter

MAX_STEPS = {max_steps}
TRACE_PATH = {escaped_trace}
USER_SOURCE = {escaped_source}

steps = []
step_count = 0
stdout_buf = io.StringIO()
stderr_buf = io.StringIO()
heap_registry = {{}}
call_names = []
loop_counters = Counter()
prev_line = None


def safe_repr(val, limit=160):
    try:
        text = repr(val)
    except Exception:
        text = "<" + type(val).__name__ + ">"
    return text if len(text) <= limit else text[: limit - 3] + "..."


def object_id(val):
    if isinstance(val, (int, float, bool, str, type(None))):
        return None
    return "0x" + format(id(val), "x")


def serialize_var(name, val):
    oid = object_id(val)
    entry = {{
        "name": name,
        "type": type(val).__name__,
        "value": safe_repr(val),
        "repr": safe_repr(val),
        "objectId": oid,
    }}
    if oid:
        if oid in heap_registry:
            heap_registry[oid]["refs"] = list(set(heap_registry[oid]["refs"] + [name]))
        else:
            heap_registry[oid] = {{
                "id": oid,
                "type": type(val).__name__,
                "value": safe_repr(val, 200),
                "refs": [name],
            }}
    return entry


def frame_stack(frame):
    frames = []
    f = frame
    while f is not None:
        locals_snapshot = []
        for k, v in sorted(f.f_locals.items()):
            if k.startswith("__") and k.endswith("__"):
                continue
            locals_snapshot.append(serialize_var(k, v))
        frames.append({{
            "name": f.f_code.co_name or "<module>",
            "line": f.f_lineno,
            "filename": f.f_code.co_filename,
            "variables": locals_snapshot,
        }})
        f = f.f_back
    return list(reversed(frames))


def extract_lists(frame):
    out = []
    for k, v in frame.f_locals.items():
        if k.startswith("__"):
            continue
        if isinstance(v, list):
            items = [safe_repr(x, 80) for x in v[:30]]
            out.append({{"name": k, "items": items, "length": len(v)}})
    return out


def extract_dicts(frame):
    out = []
    for k, v in frame.f_locals.items():
        if k.startswith("__"):
            continue
        if isinstance(v, dict):
            entries = [
                {{"key": safe_repr(key, 60), "value": safe_repr(val, 80)}}
                for key, val in list(v.items())[:30]
            ]
            out.append({{"name": k, "entries": entries, "length": len(v)}})
    return out


def loop_info(frame, lineno):
    key = (frame.f_code.co_name or "<module>") + ":" + str(lineno)
    loop_counters[key] += 1
    return {{"label": key, "iteration": loop_counters[key]}}


def describe(event, frame, lineno, arg):
    fn = frame.f_code.co_name or "<module>"
    if event == "line":
        return "Execute line " + str(lineno) + " in " + fn + "()"
    if event == "call":
        return "Call " + str(arg) + "() at line " + str(lineno)
    if event == "return":
        return "Return from " + fn + "() at line " + str(lineno)
    if event == "exception":
        exc = arg[0] if arg else None
        name = exc.__class__.__name__ if exc else "Error"
        return "Exception " + name + " at line " + str(lineno)
    return event + " at line " + str(lineno)


def tracer(frame, event, arg):
    global step_count, prev_line
    if step_count >= MAX_STEPS:
        return tracer
    if frame.f_code.co_filename != "<user_code>":
        return tracer
    if event not in ("line", "call", "return", "exception"):
        return tracer

    lineno = frame.f_lineno
    if event == "call":
        call_names.append(str(arg))
    elif event == "return" and call_names:
        call_names.pop()

    stack = frame_stack(frame)
    variables = stack[-1]["variables"] if stack else []
    call_stack = [f["name"] for f in stack]
    lists = extract_lists(frame)
    dicts = extract_dicts(frame)

    loop_data = None
    if event == "line" and prev_line == lineno:
        loop_data = loop_info(frame, lineno)
    if event == "line":
        prev_line = lineno

    name_counts = Counter(call_stack)
    is_recursion = any(c > 1 for c in name_counts.values())
    recursion_depth = max(name_counts.values()) if name_counts else 0

    exception_data = None
    if event == "exception" and arg:
        exc = arg[0]
        exception_data = {{
            "type": exc.__class__.__name__,
            "message": str(exc),
            "line": lineno,
        }}

    step_event = "exception" if event == "exception" else ("loop" if loop_data else event)
    step = {{
        "stepIndex": step_count,
        "line": lineno,
        "event": step_event,
        "description": describe(event, frame, lineno, arg),
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "variables": variables,
        "stack": stack,
        "heap": list(heap_registry.values()),
        "objects": list(heap_registry.values()),
        "callStack": call_stack,
        "executionFlow": " -> ".join(call_stack + ["L" + str(lineno)]),
        "functionCalls": list(call_names),
        "loopInfo": loop_data,
        "exception": exception_data,
        "lists": lists,
        "dictionaries": dicts,
        "isRecursion": is_recursion,
        "recursionDepth": recursion_depth,
    }}
    steps.append(step)
    step_count += 1
    return tracer


old_stdout = sys.stdout
old_stderr = sys.stderr
sys.stdout = stdout_buf
sys.stderr = stderr_buf

code_obj = compile(USER_SOURCE, "<user_code>", "exec")
globals_dict = {{"__name__": "__main__"}}

sys.settrace(tracer)
error_msg = None
try:
    exec(code_obj, globals_dict)
except Exception as exc:
    tb = exc.__traceback__
    line_no = tb.tb_lineno if tb else 1
    error_msg = exc.__class__.__name__ + ": " + str(exc)
    steps.append({{
        "stepIndex": step_count,
        "line": line_no,
        "event": "error",
        "description": error_msg,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue() + str(exc),
        "variables": [],
        "stack": [],
        "heap": list(heap_registry.values()),
        "objects": list(heap_registry.values()),
        "callStack": [],
        "executionFlow": error_msg,
        "functionCalls": list(call_names),
        "loopInfo": None,
        "exception": {{
            "type": exc.__class__.__name__,
            "message": str(exc),
            "line": line_no,
        }},
        "lists": [],
        "dictionaries": [],
        "isRecursion": False,
        "recursionDepth": 0,
    }})
finally:
    sys.settrace(None)
    sys.stdout = old_stdout
    sys.stderr = old_stderr

payload = {{
    "language": "python",
    "source": USER_SOURCE,
    "steps": steps,
    "truncated": step_count >= MAX_STEPS,
    "error": error_msg,
}}
with open(TRACE_PATH, "w", encoding="utf-8") as fh:
    json.dump(payload, fh)
'''


class PythonTraceRequest(BaseModel):
    source_code: str = Field(alias='sourceCode', min_length=1, max_length=MAX_SOURCE_CHARS)
    max_steps: int = Field(default=DEFAULT_MAX_STEPS, alias='maxSteps', ge=10, le=MAX_STEPS_LIMIT)
    stdin: str | None = None
    timeout_ms: int = Field(default=DEFAULT_TIMEOUT_MS, alias='timeoutMs', ge=1000, le=30000)

    model_config = {'populate_by_name': True}


class PythonTraceResponse(BaseModel):
    language: str = 'python'
    source: str
    steps: list[dict[str, Any]]
    truncated: bool = False
    error: str | None = None
    duration_ms: int = Field(alias='durationMs')

    model_config = {'populate_by_name': True}


def _run_tracer_sync(source: str, max_steps: int, timeout_ms: int) -> dict[str, Any]:
    if len(source) > MAX_SOURCE_CHARS:
        raise ValueError(f'Source exceeds {MAX_SOURCE_CHARS} characters')

    with tempfile.TemporaryDirectory(prefix='lv-trace-') as tmp:
        trace_file = Path(tmp) / 'trace.json'
        runner = Path(tmp) / 'runner.py'
        runner.write_text(_build_runner(source, str(trace_file), max_steps), encoding='utf-8')

        started = time.perf_counter()
        proc = subprocess.run(
            [sys.executable, str(runner)],
            capture_output=True,
            text=True,
            timeout=timeout_ms / 1000,
            cwd=tmp,
        )
        duration_ms = int((time.perf_counter() - started) * 1000)

        if proc.returncode != 0 and not trace_file.exists():
            stderr = (proc.stderr or proc.stdout or 'Tracer failed')[:4000]
            return {
                'language': 'python',
                'source': source,
                'steps': [],
                'truncated': False,
                'error': stderr,
                'durationMs': duration_ms,
            }

        if not trace_file.exists():
            return {
                'language': 'python',
                'source': source,
                'steps': [],
                'truncated': False,
                'error': 'Trace output missing',
                'durationMs': duration_ms,
            }

        payload = json.loads(trace_file.read_text(encoding='utf-8'))
        payload['durationMs'] = duration_ms
        return payload


async def trace_python(request: PythonTraceRequest) -> PythonTraceResponse:
    loop = asyncio.get_running_loop()
    try:
        result = await loop.run_in_executor(
            None,
            _run_tracer_sync,
            request.source_code,
            request.max_steps,
            request.timeout_ms,
        )
    except subprocess.TimeoutExpired:
        logger.warning('Python trace timed out')
        return PythonTraceResponse(
            source=request.source_code,
            steps=[],
            error='Trace timed out',
            duration_ms=request.timeout_ms,
        )
    except Exception as exc:
        logger.exception('Python trace failed')
        return PythonTraceResponse(
            source=request.source_code,
            steps=[],
            error=str(exc),
            duration_ms=0,
        )

    return PythonTraceResponse(
        source=result.get('source', request.source_code),
        steps=result.get('steps', []),
        truncated=bool(result.get('truncated')),
        error=result.get('error'),
        duration_ms=int(result.get('durationMs', 0)),
    )

"""Sandboxed code execution for Python, JavaScript, TypeScript, and SQL."""

from __future__ import annotations

import asyncio
import os
import re
import sqlite3
import subprocess
import tempfile
import time
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field

from src.logging_config import get_logger

logger = get_logger(__name__)

Language = Literal['python', 'javascript', 'typescript', 'sql']
DEFAULT_TIMEOUT_MS = 8000
MAX_OUTPUT_CHARS = 32000


class PlaygroundFileInput(BaseModel):
    name: str
    language: str
    content: str = Field(alias='content')
    is_entry: bool | None = Field(default=None, alias='isEntry')

    model_config = {'populate_by_name': True}


class CodeExecuteRequest(BaseModel):
    language: Language
    source_code: str = Field(alias='sourceCode', min_length=1, max_length=100000)
    timeout_ms: int = Field(default=DEFAULT_TIMEOUT_MS, alias='timeoutMs', ge=500, le=30000)
    files: list[PlaygroundFileInput] | None = None
    stdin: str | None = None

    model_config = {'populate_by_name': True}


class CodeExecuteResponse(BaseModel):
    stdout: str
    stderr: str
    exit_code: int = Field(alias='exitCode')
    duration_ms: int = Field(alias='durationMs')
    preview_html: str | None = Field(default=None, alias='previewHtml')
    table_columns: list[str] | None = Field(default=None, alias='tableColumns')
    table_rows: list[list[str]] | None = Field(default=None, alias='tableRows')

    model_config = {'populate_by_name': True}


def _truncate(text: str) -> str:
    if len(text) <= MAX_OUTPUT_CHARS:
        return text
    return text[:MAX_OUTPUT_CHARS] + '\n...[truncated]'


def _split_sql_statements(source: str) -> list[str]:
    statements: list[str] = []
    current: list[str] = []
    for line in source.splitlines():
        stripped = line.strip()
        if stripped.startswith('--'):
            continue
        current.append(line)
        if stripped.endswith(';'):
            statements.append('\n'.join(current).rstrip(';').strip())
            current = []
    if current:
        tail = '\n'.join(current).strip()
        if tail:
            statements.append(tail.rstrip(';').strip())
    return [s for s in statements if s]


def _format_sql_table(columns: list[str], rows: list[tuple]) -> tuple[str, list[str], list[list[str]]]:
    str_rows = [[str(cell) if cell is not None else '' for cell in row] for row in rows]
    col_widths = [len(col) for col in columns]
    for row in str_rows:
        for i, cell in enumerate(row):
            col_widths[i] = max(col_widths[i], len(cell))

    def fmt_row(cells: list[str]) -> str:
        return ' | '.join(cell.ljust(col_widths[i]) for i, cell in enumerate(cells))

    header = fmt_row(columns)
    separator = '-+-'.join('-' * w for w in col_widths)
    body = '\n'.join(fmt_row(row) for row in str_rows)
    return f'{header}\n{separator}\n{body}', columns, str_rows


def _run_python(source_code: str, timeout_sec: float, stdin: str | None = None) -> tuple[str, str, int]:
    with tempfile.TemporaryDirectory() as tmpdir:
        script_path = Path(tmpdir) / 'main.py'
        script_path.write_text(source_code, encoding='utf-8')
        env = {
            'PATH': os.environ.get('PATH', ''),
            'PYTHONIOENCODING': 'utf-8',
            'PYTHONDONTWRITEBYTECODE': '1',
        }
        try:
            completed = subprocess.run(
                ['python', str(script_path)],
                capture_output=True,
                text=True,
                timeout=timeout_sec,
                cwd=tmpdir,
                env=env,
                input=stdin,
            )
            return _truncate(completed.stdout), _truncate(completed.stderr), completed.returncode
        except subprocess.TimeoutExpired as exc:
            stdout = _truncate(exc.stdout or '')
            stderr = _truncate((exc.stderr or '') + '\nExecution timed out')
            return stdout, stderr, 124
        except FileNotFoundError:
            return '', 'Python interpreter not found on server', 127


def _run_javascript(source_code: str, timeout_sec: float, stdin: str | None = None) -> tuple[str, str, int]:
    with tempfile.TemporaryDirectory() as tmpdir:
        script_path = Path(tmpdir) / 'main.js'
        script_path.write_text(source_code, encoding='utf-8')
        env = {'PATH': os.environ.get('PATH', '')}
        try:
            completed = subprocess.run(
                ['node', str(script_path)],
                capture_output=True,
                text=True,
                timeout=timeout_sec,
                cwd=tmpdir,
                env=env,
                input=stdin,
            )
            return _truncate(completed.stdout), _truncate(completed.stderr), completed.returncode
        except subprocess.TimeoutExpired as exc:
            stdout = _truncate(exc.stdout or '')
            stderr = _truncate((exc.stderr or '') + '\nExecution timed out')
            return stdout, stderr, 124
        except FileNotFoundError:
            return '', 'Node.js interpreter not found on server', 127


def _run_typescript(source_code: str, timeout_sec: float, stdin: str | None = None) -> tuple[str, str, int]:
    with tempfile.TemporaryDirectory() as tmpdir:
        script_path = Path(tmpdir) / 'main.ts'
        script_path.write_text(source_code, encoding='utf-8')
        env = {'PATH': os.environ.get('PATH', '')}
        commands = [
            ['node', '--experimental-strip-types', str(script_path)],
            ['npx', '--yes', 'tsx', str(script_path)],
        ]
        last_stderr = ''
        for cmd in commands:
            try:
                completed = subprocess.run(
                    cmd,
                    capture_output=True,
                    text=True,
                    timeout=timeout_sec,
                    cwd=tmpdir,
                    env=env,
                    input=stdin,
                )
                if completed.returncode == 0 or cmd == commands[-1]:
                    return _truncate(completed.stdout), _truncate(completed.stderr), completed.returncode
                last_stderr = completed.stderr
            except subprocess.TimeoutExpired as exc:
                stdout = _truncate(exc.stdout or '')
                stderr = _truncate((exc.stderr or '') + '\nExecution timed out')
                return stdout, stderr, 124
            except FileNotFoundError:
                continue
        return '', _truncate(last_stderr or 'TypeScript runner not available (need Node 22+ or tsx)'), 127


def _run_sql(source_code: str) -> tuple[str, str, int, list[str] | None, list[list[str]] | None]:
    outputs: list[str] = []
    last_columns: list[str] | None = None
    last_rows: list[list[str]] | None = None
    try:
        conn = sqlite3.connect(':memory:')
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()
        for stmt in _split_sql_statements(source_code):
            cur.execute(stmt)
            if cur.description:
                columns = [d[0] for d in cur.description]
                rows = cur.fetchall()
                formatted, last_columns, last_rows = _format_sql_table(columns, rows)
                outputs.append(formatted)
            else:
                outputs.append(f'OK: {cur.rowcount} row(s) affected')
        conn.commit()
        conn.close()
        return '\n\n'.join(outputs), '', 0, last_columns, last_rows
    except sqlite3.Error as exc:
        return '', str(exc), 1, None, None


def _build_web_preview(files: list[PlaygroundFileInput]) -> str:
    html = next((f.content for f in files if f.language == 'html' or f.name.endswith('.html')), '')
    css = next((f.content for f in files if f.language == 'css'), '')
    js = next((f.content for f in files if f.language in ('javascript', 'typescript')), '')

    if not html:
        html = '<!DOCTYPE html><html><body></body></html>'

    if css and '<style' not in html:
        if '</head>' in html:
            html = html.replace('</head>', f'<style>\n{css}\n</style>\n</head>')
        else:
            html = html.replace('<body', f'<style>\n{css}\n</style>\n<body', 1)

    if js and '<script' not in html:
        if '</body>' in html:
            html = html.replace('</body>', f'<script>\n{js}\n</script>\n</body>')
        else:
            html += f'\n<script>\n{js}\n</script>'

    return html


async def execute_code(request: CodeExecuteRequest) -> CodeExecuteResponse:
    """Execute learner code.

    Host-process execution is allowed in development by default.
    Production requires ALLOW_HOST_CODE_EXEC=true (prefer a real container sandbox).
    """
    node_env = os.environ.get('NODE_ENV', 'development').lower()
    allow_host = os.environ.get('ALLOW_HOST_CODE_EXEC', '').lower() in {'1', 'true', 'yes'}
    if node_env == 'production' and not allow_host:
        return CodeExecuteResponse(
            stdout='',
            stderr=(
                'Code execution is disabled in production until a containerized sandbox '
                'is configured. Set ALLOW_HOST_CODE_EXEC=true only for trusted environments.'
            ),
            exit_code=1,
            duration_ms=0,
        )

    timeout_sec = request.timeout_ms / 1000
    started = time.perf_counter()
    preview_html: str | None = None
    table_columns: list[str] | None = None
    table_rows: list[list[str]] | None = None

    if request.language == 'python':
        stdout, stderr, exit_code = await asyncio.to_thread(
            _run_python, request.source_code, timeout_sec, request.stdin,
        )
    elif request.language == 'javascript':
        stdout, stderr, exit_code = await asyncio.to_thread(
            _run_javascript, request.source_code, timeout_sec, request.stdin,
        )
    elif request.language == 'typescript':
        stdout, stderr, exit_code = await asyncio.to_thread(
            _run_typescript, request.source_code, timeout_sec, request.stdin,
        )
    elif request.language == 'sql':
        stdout, stderr, exit_code, table_columns, table_rows = await asyncio.to_thread(
            _run_sql, request.source_code,
        )
    else:
        stdout, stderr, exit_code = '', f'Unsupported language: {request.language}', 1

    if request.files:
        has_html = any(f.language == 'html' for f in request.files)
        if has_html:
            preview_html = _build_web_preview(request.files)

    duration_ms = int((time.perf_counter() - started) * 1000)
    logger.info('Code executed', language=request.language, exit_code=exit_code, duration_ms=duration_ms)

    return CodeExecuteResponse(
        stdout=stdout,
        stderr=stderr,
        exit_code=exit_code,
        duration_ms=duration_ms,
        preview_html=preview_html,
        table_columns=table_columns,
        table_rows=table_rows,
    )

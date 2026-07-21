from src.prompts.templates import build_system_prompt


def test_build_system_prompt_includes_mode_and_level() -> None:
    prompt = build_system_prompt(
        mode='hint',
        explanation_level='beginner',
        lesson_context='Variables in Python',
    )
    assert 'HINT' in prompt
    assert 'BEGINNER' in prompt
    assert 'Variables in Python' in prompt


def test_build_system_prompt_formats_context() -> None:
    prompt = build_system_prompt(
        mode='code_explain',
        explanation_level='advanced',
        context={'code': 'print(1)', 'language': 'python'},
    )
    assert 'Code: print(1)' in prompt
    assert 'ADVANCED' in prompt

"""Сборка публичных безымянных мест по тому же roster.js, что и у докладов."""
import argparse
import csv
import json
from pathlib import Path
import re
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = 'tracks/econ-3/site/assignment-1/roster.js'
# В старых рабочих ветках страница assignment-1 может отсутствовать.
SNAPSHOT = 'c66195d709b383cdfe6bac490062035320fc0bfc'


def build():
    path = ROOT / SOURCE
    source = (path.read_text(encoding='utf-8-sig') if path.is_file() else
              subprocess.check_output(['git', 'show', f'{SNAPSHOT}:{SOURCE}'], cwd=ROOT).decode('utf-8'))
    source = re.sub(r'//[^\n]*', '', source)
    payload = re.fullmatch(r'\s*window\.ROSTER\s*=\s*(\[.*\])\s*;\s*', source, re.S)
    if not payload:
        raise ValueError(f'Неизвестный формат {SOURCE}')
    # Реестр — литерал массива с простыми ключами и завершающими запятыми, а не произвольный JS.
    raw = re.sub(r'([{,]\s*)(id|n|stream)\s*:', r'\1"\2":', payload[1])
    entries = json.loads(re.sub(r',\s*([}\]])', r'\1', raw))
    with (ROOT / 'tracks/catalog/groups.csv').open(encoding='utf-8-sig', newline='') as f:
        catalog = {row['group_id']: row['track_id'] for row in csv.DictReader(f)}
    groups = []
    for row in entries:
        group, n = row['id'], row['n']
        if type(n) is not int or n <= 0 or catalog.get(group) != 'econ-3':
            raise ValueError(f'Недостоверная запись о группе: {group}')
        groups.append(dict(group=group, track=catalog[group], stream=str(row['stream']),
                           students=[f'{i:02}' for i in range(1, n + 1)]))
    known = {g['group'] for g in groups}
    if len(known) != len(groups) or not groups:
        raise ValueError('Реестр пуст или содержит повторяющиеся группы')
    # Список групп из обеих анкет — объединение, а не пересечение с реестром докладов.
    survey = (HERE / 'results.js').read_text(encoding='utf-8')
    mentioned = re.findall(r'''\bgroup\s*:\s*['"]([^'"]+)['"]''', survey)
    if not mentioned:
        raise ValueError('В results.js не распознаны группы')
    groups.extend(dict(group=g, track=catalog.get(g, ''), stream='', students=[])
                  for g in sorted(set(mentioned) - known))
    rows = ',\n'.join('  ' + json.dumps(g, ensure_ascii=False) for g in groups)
    return '// Создано build_roster.py. Номера мест — не идентификаторы студентов.\nwindow.questionnaireRoster = [\n' + rows + '\n];\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='проверить снимок без записи')
    args = parser.parse_args()
    output = HERE / 'roster-data.js'
    expected = build()
    if args.check:
        if not output.is_file() or output.read_text(encoding='utf-8') != expected:
            parser.exit(1, 'Обновите roster-data.js\n')
    else:
        output.write_bytes(expected.encode('utf-8'))

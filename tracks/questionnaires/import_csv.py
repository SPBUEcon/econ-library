"""Сводка из локальных CSV без публикации ответов студентов.

Пример (result.js не перезаписывается):
  python import_csv.py --sheet survey-1 first.csv Группа Код --sheet survey-2 second.csv Группа Код

CSV в UTF-8: одна строка на завершённую сдачу; последний параметр —
имя столбца со стабильным обезличенным кодом участника. Скрипт выводит
JSON для поля results в results.js. Проверьте варианты написания групп
и при необходимости добавьте каждой группе поле track перед публикацией.
"""
import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path


def summarize(sheets):
    groups = defaultdict(lambda: defaultdict(set))
    for survey, path, group_col, student_col in sheets:
        with Path(path).open(encoding='utf-8-sig', newline='') as source:
            sample = source.read(8192)
            source.seek(0)
            reader = csv.DictReader(source, dialect=csv.Sniffer().sniff(sample, delimiters=',;\t'))
            if group_col == student_col or not {group_col, student_col}.issubset(reader.fieldnames or []):
                raise ValueError(f'{path}: проверьте названия столбцов группы и участника')
            for row in reader:
                group = ' '.join((row[group_col] or '').split())
                student = (row[student_col] or '').strip()
                if not group or not student:
                    raise ValueError(f'{path}, строка {reader.line_num}: нет группы или кода участника')
                groups[group][survey].add(student)
    return [dict(group=g, counts={s: len(ids) for s, ids in counts.items()})
            for g, counts in sorted(groups.items())]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--sheet', nargs=4, action='append', required=True,
                        metavar=('АНКЕТА', 'CSV', 'ГРУППА', 'КОД'))
    try:
        print(json.dumps(summarize(parser.parse_args().sheet), ensure_ascii=False, indent=2))
    except (OSError, ValueError, csv.Error) as error:
        parser.exit(1, f'{error}\n')

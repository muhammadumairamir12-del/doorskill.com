---
title: Variables and Basic Data Types
slug: 01-variables-and-data-types
order: 1
readingTime: 5 min read
videoUrl:
sourceUrl: https://github.com/Asabeneh/30-Days-Of-Python
license: No root LICENSE (Original rewrite with attribution)
attribution: Topic inspired by 30-Days-Of-Python; original explanation, examples, and exercises written for DoorSkill.
exercise: Create three variables (your_name, your_age, and is_learning) and print a sentence using an f-string.
---
# Variables and Basic Data Types

In Python, a **variable** is a named container that stores a value in memory so you can reuse or update it later.

## Creating Variables

You create a variable using the `=` assignment operator. Python automatically detects the type of data you store.

```python
student_name = "Amina"
lessons_completed = 3
average_score = 92.5
is_enrolled = True

print(student_name)
print(f"{student_name} completed {lessons_completed} lessons.")
```

## Core Data Types

- **String (`str`)**: Text wrapped in single or double quotes, such as `"DoorSkill"`.
- **Integer (`int`)**: Whole numbers without decimals, such as `10` or `-4`.
- **Float (`float`)**: Numbers with decimal points, such as `3.14`.
- **Boolean (`bool`)**: Logical values, either `True` or `False`.

You can check any value's type with `type()`:

```python
print(type(student_name))      # <class 'str'>
print(type(lessons_completed)) # <class 'int'>
print(type(average_score))     # <class 'float'>
print(type(is_enrolled))       # <class 'bool'>
```

## Practice Questions

1. What is the difference between `"42"` and `42` in Python?
2. Write a variable `course_price` with value `0` and print `"Free course"` if it equals `0`.

---
title: Functions and Lists
slug: 03-functions-and-lists
order: 3
readingTime: 6 min read
videoUrl:
sourceUrl: https://github.com/Asabeneh/30-Days-Of-Python
license: No root LICENSE (Original rewrite with attribution)
attribution: Topic inspired by 30-Days-Of-Python; original explanation, examples, and exercises written for DoorSkill.
exercise: Write a function calculate_total(prices) that takes a list of numbers and returns their sum.
---
# Functions and Lists

**Lists** hold ordered collections of items, and **functions** package reusable logic so you do not repeat yourself.

## Working with Lists

Lists use square brackets `[]` and support indexing starting at `0`:

```python
skills = ["Python", "HTML", "CSS"]
skills.append("Git")

print(skills[0])      # Python
print(len(skills))    # 4
```

## Writing Reusable Functions

Define a function with `def`, accept parameters, and send back a result with `return`:

```python
def format_progress(completed, total):
    if total == 0:
        return "0%"
    percent = round((completed / total) * 100)
    return f"{percent}%"

print(format_progress(3, 4))  # 75%
```

## Combining Lists and Functions

```python
def count_passing(scores, minimum=70):
    passed = 0
    for score in scores:
        if score >= minimum:
            passed += 1
    return passed

quiz_scores = [65, 80, 92, 55, 74]
print("Passing quizzes:", count_passing(quiz_scores))
```

## Practice Questions

1. What index accesses the last item of a list in Python?
2. Write a function `is_empty(items)` that returns `True` when a list has zero items.

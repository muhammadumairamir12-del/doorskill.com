---
title: Conditions and Loops
slug: 02-conditions-and-loops
order: 2
readingTime: 6 min read
videoUrl:
sourceUrl: https://github.com/Asabeneh/30-Days-Of-Python
license: No root LICENSE (Original rewrite with attribution)
attribution: Topic inspired by 30-Days-Of-Python; original explanation, examples, and exercises written for DoorSkill.
exercise: Write a for loop that prints numbers from 1 to 10, labeling each number as Even or Odd.
---
# Conditions and Loops

Programs make decisions using **conditions** and repeat tasks using **loops**.

## Making Decisions with `if`, `elif`, and `else`

Python uses indentation (4 spaces) to group code inside a condition:

```python
score = 78

if score >= 90:
    print("Grade: A")
elif score >= 70:
    print("Grade: B")
else:
    print("Keep practicing!")
```

## Repeating Work with `for` Loops

A `for` loop iterates over a sequence, such as a range of numbers or a list of items:

```python
for day in range(1, 4):
    print(f"Day {day}: Practice Python for 20 minutes")
```

## Repeating Until a Condition Changes (`while`)

Use a `while` loop when you want to repeat an action as long as a condition stays `True`:

```python
attempts = 3
while attempts > 0:
    print(f"Remaining attempts: {attempts}")
    attempts -= 1
```

## Practice Questions

1. What happens if you forget to update `attempts` inside a `while` loop?
2. Write an `if` statement that checks whether a number `n` is divisible by `5`.

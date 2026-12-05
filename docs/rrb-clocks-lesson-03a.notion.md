[Certain] Before moving to assumptions or blood relations, you need to master two calculation-based reasoning topics: **Clocks and Calendars**. These questions are less about memorisation and more about understanding patterns, formulas and applying them quickly.

We will divide this into two parts:

- Part A: Clocks
- Part B: Calendars

Let's start from zero.

<h1 color="red">
RRB Station Master – Logical Capability
</h1>

<h2 color="red">
LESSON 03 – CLOCKS (Part A)
</h2>

Beginner

Reasoning

Topic 3 of 7

[Yaz saati uygulaması nedir? Saatler geriye alınacak mı? Yaz saati kış saati uygulaması nedir?](https://images.openai.com/static-rsc-4/5Aepo5JMQAE16xo3SnF0xGNg2I0UFv_lJLZsfuA6AKX0s_oemXiLa10J3fqS82IU8hO7YzEmMaQRH-jsLto2kfoL3cvlKzYgk8PeGL48N1L0M0X_cDzqJKG5N6l7hoRQryZyvJI_kebkj0MKX2_m86Jkn2bJ-bUmCu65cocCZUY?purpose=inline)

[aydinlik.com.tr](https://www.aydinlik.com.tr/fotogaleri/yaz-saati-uygulamasi-nedir-saatler-geriye-alinacak-mi-yaz-saati-kis-saati-uygulamasi-nedir-348111?utm_source=chatgpt.com)

<h2 color="red">
1\. Understanding a clock
</h2>

A clock has three important components:

1. Hour hand – shorter hand.
2. Minute hand – longer hand.
3. Second hand – moves fastest.

For reasoning questions, we mainly focus on the hour and minute hands.

<h3 color="yellow">
Important clock facts
</h3>

| Component  | Movement             |
| ---------- | -------------------- |
| Full clock | 360°                 |
| 1 hour     | 30° for hour hand    |
| 1 minute   | 6° for minute hand   |
| 1 minute   | 0.5° for hour hand   |
| 1 hour     | 360° for minute hand |

**Why?**

A clock has 12 numbers.

$$
360^\circ \div 12=30^\circ
$$

Therefore, the hour hand moves 30° per hour.

The minute hand completes 360° in 60 minutes.

$$
360^\circ \div 60=6^\circ
$$

The hour hand also moves gradually while the minute hand moves.

$$
30^\circ \div 60=0.5^\circ
$$

This last fact is extremely important.

<h2 color="red">
2\. The master formula for clock angles
</h2>

[Certain] You can calculate the angle between the hour and minute hands using:

$$
\boxed{\theta=|30H-5.5M|}
$$

Where:

- H = hour
- M = minutes
- θ = angle between the hands

If the result is greater than 180°, subtract it from 360° to get the smaller angle.

<callout color="blue_bg">
Use H in the range 0–11: treat 12 as 0 and reduce 24-hour notation modulo 12. Unless specified otherwise, this lesson and its practice test use the smaller angle.
</callout>

$$
\text{Smaller angle}=\min(\theta,360^\circ-\theta)
$$

<h3 color="yellow">
Example 1
</h3>

Find the angle between the hands at 3:00.

Step 1:

$$
H=3,\quad M=0
$$

Step 2:

$$
\theta=|30(3)-5.5(0)|
$$

$$
=|90-0|
$$

Answer: 90°

<h3 color="yellow">
Example 2
</h3>

Find the angle at 4:30.

Step 1:

$$
H=4,\quad M=30
$$

Step 2:

$$
\theta=|30(4)-5.5(30)|
$$

$$
=|120-165|=45^\circ
$$

Answer: 45°

[Тест 2. 00:30 | Мемотест](https://images.openai.com/static-rsc-4/j9a6oLxV8oxiwK8DB-TZOCv1WaTte8Yf6ALaEfOAi561IuRNuMtGUGqF2TR4yTTG7BYBiyYRTWnt-dRGCmSP6qBfjh8bQ3Ry4ev9E8yrNHgMFj95l7JW89XY5-7ZJbdr8P86z_ETGWRwZrlql7LW0C3eJEZPGivrSoiP8v6HMxs?purpose=inline)

[memotest.ru](https://www.memotest.ru/test?cardid=108655\&testid=13563\&utm_source=chatgpt.com)

Notice that the hour hand is not exactly at 4. It has moved halfway towards 5.

That is why you cannot simply calculate 4 × 30°.

<h1 color="red">
3\. All important clock question models
</h1>

<h2 color="yellow">
Model 1 – Find the angle between hands
</h2>

This is the fundamental model.

Examples:

- Find the angle at 2:20.
- Find the angle at 5:40.
- Find the angle at 8:15.
- Find the smaller angle at 10:50.

**Approach:** Apply the master formula.

Example: 2:20

$$
\theta=|30(2)-5.5(20)|
$$

$$
=|60-110|=50^\circ
$$

Answer: 50°.

<h2 color="yellow">
Model 2 – Find the time when hands coincide
</h2>

Coincidence means both hands overlap.

[How many times a day a clock's hands overlap?](https://images.openai.com/static-rsc-4/ob82mHwJr-uFruHSlm-UPdcH1VezinaF7Pl2AqVpzE8AFt3pzlGEZT33nZuBczkqt9UoH-0MmBnehCNXSGMtKa8W4t8hFuQ3RPCUFBqhTUmYGE1gIAYjN7HHJCp57wIMqMPwLvEW5OalGwpX0XUxiWuHr7Zk8IuxP0RdYDv0-hE?purpose=inline)

[kodyaz.com](https://www.kodyaz.com/articles/how-many-times-a-day-clocks-hands-overlap.aspx?utm_source=chatgpt.com)

Important fact:

The minute hand gains 5.5° per minute over the hour hand.

At H hours, the minute hand must cover the initial gap of 30H degrees.

Therefore:

$$
\boxed{M=\frac{60H}{11}}
$$

Example:

When will the hands coincide between 2 and 3?

$$
M=\frac{60\times2}{11}
$$

$$
=\frac{120}{11}
$$

$$
=10\frac{10}{11}\text{ minutes}
$$

Answer: 2:10 10/11 minutes.

<callout color="blue_bg">
This means 10 10/11 minutes past 2 (approximately 2:10:54.55). Keep only solutions in the requested interval. For H = 11, the formula gives 60 minutes: the next overlap is exactly 12:00, not strictly between 11 and 12.
</callout>

<h2 color="yellow">
Model 3 – Find when hands are opposite
</h2>

Opposite means the hands form a straight angle.

$$
\theta=180^\circ
$$

[Ángulo Llano (180 º): cuál es, cuánto mide y características - Enciclopedia Significados](https://images.openai.com/static-rsc-4/Hno5ycne-NL62bI3HyvNLu5iVQOCT7udZNSeTOqD4V1YlS0CreX9TgQr-cOXjqOzSeqS9Vl2FUqTpBNxpBnDQG_3yxfTOoOvtKEw3O06qOO3NCNtYUcJpYahB162kJw4D64EdLWLZaNM9qTg9CjT4aM8jHjqsbmurYf6cwJmtR0?purpose=inline)

[significados.com](https://www.significados.com/angulo-llano/?utm_source=chatgpt.com)

Example:

Find when the hands are opposite between 3 and 4.

$$
|90-5.5M|=180
$$

Solving:

$$
90-5.5M=-180
$$

$$
5.5M=270
$$

$$
M=\frac{540}{11}
$$

$$
M=49\frac{1}{11}
$$

Answer: 3:49 1/11 minutes.

<h2 color="yellow">
Model 4 – Find when hands are at right angles
</h2>

Right angle means 90°.

$$
\boxed{|30H-5.5M|=90}
$$

Example:

Find when the hands are at right angles between 3 and 4.

$$
|90-5.5M|=90
$$

Two cases:

Case 1:

$$
90-5.5M=90
$$

$$
M=0
$$

Case 2:

$$
90-5.5M=-90
$$

$$
5.5M=180
$$

$$
M=32\frac{8}{11}
$$

Answer: 3:00 and 3:32 8/11 minutes.

<callout color="blue_bg">
Boundary and formula check: 3:00 counts only if the start is included; strictly between 3 and 4 leaves only 3:32 8/11. For a general right-angle question, the raw hand-position difference can be 90° or 270°. Solve both |30H − 5.5M| = 90 and |30H − 5.5M| = 270, retaining 0 ≤ M < 60.
</callout>

<h2 color="yellow">
Model 5 – How many times do hands coincide?
</h2>

[Certain] In a normal 12-hour period, the hour and minute hands coincide 11 times.



<callout color="blue_bg">
Counting convention: use a half-open 12-hour interval, such as 12:00 inclusive to the next 12:00 exclusive. Counting both endpoint overlaps would give 12 instants, so check boundary wording.
</callout>

In 24 hours:

$$
11\times2=22
$$

Similarly, they form a straight angle 11 times in 12 hours.

They form a right angle 22 times in 12 hours.

| Event       | Per 12 hours |
| ----------- | ------------ |
| Coincidence | 11           |
| Opposite    | 11           |
| Right angle | 22           |

<h2 color="yellow">
Model 6 – How many times do hands overlap in a given interval?
</h2>

This is a counting variation of Model 2.

Approach:

1. Identify the starting time.
2. Identify the ending time.
3. Calculate the coincidence times.
4. Count only those inside the requested interval.

Be careful about whether the question includes the starting or ending instant.

<h2 color="yellow">
Model 7 – Gain and loss of clocks
</h2>

In this model, the clock runs faster or slower than the correct time.

Example:

A clock gains 5 minutes every hour. How much time will it gain in 8 hours?

$$
5\times8=40\text{ minutes}
$$

Answer: 40 minutes.

For a clock that loses 3 minutes per hour over 10 hours:

$$
3\times10=30\text{ minutes}
$$

Answer: 30 minutes lost.

<h2 color="yellow">
Model 8 – Faulty clocks and correct time
</h2>

Example:

A clock gains 10 minutes every hour. It shows 5:00 PM. What is the actual time if it was correct at 12 noon?

The clock has run for 5 actual hours only if the rate is specified relative to actual time. It gains 10 minutes per actual hour.

Gain:

$$
5\times10=50\text{ minutes}
$$

Actual time:

4:10 PM.

<callout color="blue_bg">
Correction: 4:10 PM is incorrect when the clock gains 10 minutes per actual hour. Five displayed hours are 300 displayed minutes. The clock advances 70 displayed minutes in 60 actual minutes, so actual elapsed time = 300 × 60/70 = 1800/7 minutes = 4 hours 17 minutes 8 4/7 seconds. The actual time is approximately 4:17:08.57 PM. Subtracting 50 minutes incorrectly treats the five displayed hours as five actual hours.
</callout>

**Important:** Read carefully whether the gain is specified per real hour or per displayed hour.

<h2 color="yellow">
Model 9 – Mirror image of a clock
</h2>

[abhyasonline.in](https://abhyasonline.in/contents/8th%20Reasoning%20Proficiency/Non%20Verbal%20Reasoning/Mirror%20Images/Mirror%20Images%20-%20Clocks/?utm_source=chatgpt.com)

For a conventional clock-face mirror reflection:

$$
\boxed{\text{Mirror time}=11:60-\text{Actual time}}
$$

Example:

Actual time = 4:20.

$$
11:60-4:20=7:40
$$

Answer: 7:40.

At exact 12:00, the mirror image is also 12:00.

<h2 color="yellow">
Model 10 – Water image of a clock
</h2>

This is the reflection across a horizontal line.

For a standard upright clock:

$$
\boxed{\text{Water image}=6:00-\text{Actual time}}
$$

Use clock arithmetic, wrapping around 12 hours.

Example:

Actual time = 2:20.

$$
6:00-2:20=3:40
$$

Answer: 3:40.

<callout color="blue_bg">
Correction: Neither “6:00 − time” nor “12:00 − time” is a reliable conversion for a water reflection of a continuously moving analog clock. Reflect each hand across the horizontal 3–9 axis: an angle α measured clockwise from 12 becomes (180° − α) modulo 360°. At 2:20, the hour hand is at 70° and reflects to 110° (between 3 and 4); the minute hand is at 120° and reflects to 60° (the 10-minute mark). These positions do not form a normal clock time such as 3:40 or 9:40. Choose the reflected diagram. The 12:00 subtraction is for a vertical mirror reflection. This follows from horizontal reflection (x, y) → (x, −y); see [Texas A&M’s transformation notes](https://odp.library.tamu.edu/math150-2nd-ed/chapter/1-6-transformations/).
</callout>

<h2 color="yellow">
Model 11 – Incorrect clock showing the wrong time
</h2>

Example:

A clock shows 3:00 when the correct time is 2:45.

The clock is 15 minutes fast.

Questions may ask:

- How much is it fast or slow?
- What will it show later?
- What was the correct time earlier?

Approach: Calculate the difference first, then apply the same gain/loss rate if one is provided.

<h2 color="yellow">
Model 12 – Clock hands and their relative speed
</h2>

The minute hand gains on the hour hand at:

$$
6-0.5=5.5^\circ/\text{minute}
$$

This relative speed is the foundation for coincidence, opposite and right-angle questions.

<h1 color="red">
4\. Important shortcuts and exam strategy
</h1>

| Question            | Formula / technique          |
| ------------------- | ---------------------------- |
| Angle between hands | $\|30H-5.5M\|$           |
| Coincidence         | Relative speed = 5.5°/minute |
| Opposite hands      | Angle = 180°                 |
| Right angle         | Angle = 90°                  |
| Minute hand speed   | 6°/minute                    |
| Hour hand speed     | 0.5°/minute                  |
| Relative speed      | 5.5°/minute                  |
| Mirror image        | 11:60 − actual time          |

**Two corrections to remember:**

<callout color="blue_bg">
The first source bullet below is itself incorrect: 12:00 minus the time describes a vertical mirror, not a water reflection. Use the reflected hand positions explained in Model 10. The gain/loss bullet is correct.
</callout>

- For water reflection of a standard analog clock, use the reflected hand positions directly; a reliable time conversion is $12{:}00-\text{actual time}$, with clock arithmetic. For example, 2:20 becomes 9:40. Do not use the incorrect 6:00 formula.
- In gain/loss questions, distinguish actual elapsed time from displayed elapsed time. A clock gaining 10 minutes per actual hour advances 70 displayed minutes per actual hour.

<h2 color="red">
5\. How to approach questions under exam pressure
</h2>

<h3 color="yellow">
Your clock-solving checklist
</h3>

1. Identify the exact time or interval.
2. Identify whether the question asks for an angle, coincidence, opposite position or reflection.
3. Write the correct formula before substituting values.
4. Check whether the question wants the smaller or larger angle.
5. Convert fractional minutes into seconds if required.

<h1 color="red">
6\. RRB Station Master – Practice Test
</h1>

[Certain] These are original exam-style practice questions, not claimed as actual previous-year questions.

<h3 color="yellow">
Clock Test – 03A
</h3>

8 Questions

Choose one answer per question. Explanations appear after submission.

<callout color="blue_bg">
Self-study copy: choose your answers, then click “View answer” below each question. Submission wording is preserved from the source; it is not an interactive submission control.
</callout>

<h3 color="yellow">
Q1. What is the angle between the hands at 6:00?
</h3>

A. 90°

B. 180°

C. 150°

D. 120°

<toggle color="blue">
View answer

**B. 180°**

At 6:00 the minute hand is at 0° and the hour hand at 180°. Their separation is 180°, so the other angles do not match.
</toggle>

<h3 color="yellow">
Q2. Find the angle between the hands at 4:20.
</h3>

A. 10°

B. 20°

C. 30°

D. 40°

<toggle color="blue">
View answer

**A. 10°**

At 4:20 the hour hand is at 120° + 10° = 130°, and the minute hand at 120°. The difference is 10°. Equivalently, |30 × 4 − 5.5 × 20| = 10°. The other choices fail to account correctly for the hour hand’s motion.

**One correction in the practice test:** Q2's correct answer is **A (10°)**, not B. Use the formula rather than relying on the displayed score key.
</toggle>

<h3 color="yellow">
Q3. How many times do clock hands coincide in 12 hours?
</h3>

A. 10

B. 11

C. 12

D. 22

<toggle color="blue">
View answer

**B. 11**

Relative speed is 5.5° per minute, so consecutive overlaps are 360/5.5 = 720/11 minutes apart. A 720-minute period contains 11 overlaps when its shared endpoint is counted once. 22 is the count for 24 hours; 12 double-counts the boundary in a noon-to-midnight closed interval.
</toggle>

<h3 color="yellow">
Q4. What is the relative speed of the minute hand over the hour hand?
</h3>

A. 5° per minute

B. 5.5° per minute

C. 6° per minute

D. 6.5° per minute

<toggle color="blue">
View answer

**B. 5.5° per minute**

The minute hand moves 6° per minute and the hour hand 0.5° per minute in the same direction. Relative speed = 6 − 0.5 = 5.5° per minute. Adding gives 6.5°, which is wrong for same-direction motion.
</toggle>

<h3 color="yellow">
Q5. What angle is formed at 9:00?
</h3>

A. 90°

B. 180°

C. 270°

D. 45°

<toggle color="blue">
View answer

**A. 90°**

At 9:00 the raw difference is 270°, but the smaller angle is 360° − 270° = 90°. Option C is the reflex angle; B and D do not describe this hand position.
</toggle>

<h3 color="yellow">
Q6. At what time between 2 and 3 do the hands coincide?
</h3>

A. 10 10/11 minutes past 2

B. 12 minutes past 2

C. 15 minutes past 2

D. 20 minutes past 2

<toggle color="blue">
View answer

**A. 10 10/11 minutes past 2**

At 2:00 the hour hand is 60° ahead. The minute hand gains 5.5° per minute, so catch-up time = 60/5.5 = 120/11 = 10 10/11 minutes. The other times do not make the hand positions equal.
</toggle>

<h3 color="yellow">
Q7. A clock gains 5 minutes per actual hour. How much does it gain in 6 actual hours?
</h3>

A. 20 minutes

B. 25 minutes

C. 30 minutes

D. 35 minutes

<toggle color="blue">
View answer

**C. 30 minutes**

Gain = 5 minutes per actual hour × 6 actual hours = 30 minutes. The interval is explicitly in actual hours, so no rate conversion is needed.
</toggle>

<h3 color="yellow">
Q8. What is the mirror image of 4:20?
</h3>

A. 7:40

B. 8:40

C. 6:40

D. 7:20

<toggle color="blue">
View answer

**A. 7:40**

For a vertical mirror, reflect both hands left-to-right. In 12-hour clock arithmetic, 12:00 − 4:20 = 7:40. The other options fail to reflect both hand positions correctly.
</toggle>

Submit answers (0/8)



<h2 color="red">
7\. Lesson completion checklist
</h2>

- Understand clock movement and degrees.
- Calculate angles between hands.
- Solve coincidence questions.
- Solve opposite-hand questions.
- Solve right-angle questions.
- Count hand coincidences.
- Solve gain/loss problems.
- Solve mirror and water reflection questions.
- Understand faulty clock problems.

<h3 color="yellow">
Next: Lesson 03 – Part B: Calendars
</h3>

We will cover odd days, leap years, ordinary years, century years, day/date calculations, finding weekdays, and calendar repetition.

First, submit your clock test. I'll evaluate your performance before we continue.

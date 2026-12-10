# Reference designs

The approved Altrio LMS screens, exported from the design canvas. Open any `.dc.html` file in a browser; each loads `altrio.css` from this folder.

| File | Route |
|---|---|
| Main.dc.html | /login |
| TDashboard.dc.html | /t |
| TStudents.dc.html | /t/students |
| TBatches.dc.html | /t/batches |
| TCourses.dc.html | /t/courses |
| TBuilder.dc.html | /t/courses/:id |
| TStaff.dc.html | /t/staff |
| TGrades.dc.html | /t/assessments |
| TPayments.dc.html | /t/payments |
| SHome.dc.html | /s |
| SJoin.dc.html | /s/join |
| SCourse.dc.html | /s/courses/:id |
| SQuiz.dc.html | /s/quiz/:id |

They are a visual and copy reference only. `{{…}}`, `<sc-for>` and `<sc-if>` are the canvas's template syntax, so some text shows as placeholders when opened directly; the data and state each screen uses are in the script at the bottom of its file (class `Component`, method `renderVals`). Rebuild with React + Tailwind, using `src/data/lms.ts` for data. If a number here differs from `lms.ts`, `lms.ts` wins.

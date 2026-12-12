# Amer Karim — Differentiation Toolkit

The differentiation part of the Thanawiya maths course as a working page: a polynomial read the way a
student actually writes it, its first and second derivative, the tangent at a point, the stationary points
and which kind each one is, and the average rate of change next to the instantaneous one.

Live page: <https://amerkarim09.github.io/Amer-Karim-Differentiation-Toolkit/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Reads a polynomial as typed**: `3x^2-2x+5`, `x^3-3x`, `-x^3`, `0.5x^2+x`, `x`, `7`. Signs, spaces, a
  missing coefficient in front of `x` and decimal coefficients all work, and like terms are added together.
- **f(x), f′(x) and f″(x)** written back in the same notation, with the three values at the x you choose.
- **The tangent at a point**: the slope f′(x₀), the point of contact, the intercept and the equation of the
  line, ready to copy.
- **The stationary points**: the roots of f′(x) = 0 with f(x) and f″(x) at each one, and the kind in words
  from the sign of the second derivative: minimum, maximum, or a point of inflection when it vanishes.
- **Average against instantaneous rate of change**: (f(b) − f(a))/(b − a) beside f′(a) and f′(b), so the two
  can be seen closing on each other as the points come together.
- Refusals: an empty box, division, a symbol that is not part of a polynomial, an exponent that is not a
  whole number, a critical-point question above the third degree (where the roots of the derivative are no
  longer a quadratic), a constant function with no stationary point, and two equal x values for an average.

## Worked cases

- `x^3-3x` has a maximum at (−1, 2) and a minimum at (1, −2), which is what the page prints.
- `x^2` at x = 3 has the tangent y = 6x − 9.
- `x^2` from 1 to 3 has an average rate of change of 4, and the derivative at 2 is also 4, which is the
  mean value idea in one line.

## What it does not do

Polynomials only, with whole-number powers. No products, quotients, chains, trigonometric or exponential
functions, and no symbolic integration. The derivative of a polynomial is exact arithmetic, so no numeric
approximation is used anywhere.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the parsing of six
written forms and the notation written back, the first and second derivatives, the values at a point, the
tangent's slope, point, intercept and equation for two curves, the single stationary point of a quadratic
and its kind both ways round, the two stationary points of a cubic with one of each kind and their
coordinates, a cubic with none, the average rate and its limit as the interval closes, every refusal, and
that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, four sections, Arabic labels, Latin notation isolated left to right.
- `test/differentiation.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.
---
name: pontaj-calculations
description: Review and change shift duration, monthly work norm, overtime, leave, holiday, and salary-related calculations with regression safety.
---
# Pontaj calculation integrity

- Treat calculation rules as domain-critical; inspect source references and existing regression tests first.
- Trace inputs, units, rounding, overnight shifts, breaks, partial shifts, month boundaries, legal holidays, and profession-specific rules.
- Keep calculation engine separate from display formatting where practical.
- Add boundary and regression tests for every changed rule.
- Do not silently reinterpret legal or payroll rules; identify assumptions and source evidence.

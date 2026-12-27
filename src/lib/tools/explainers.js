// Explainer text for each tool. Every statement here describes what the tool does; no rule is stated beyond that.
export const EXPLAINERS = {
  "date-calculator": {
    title: "How the Date Calculator counts days",
    intro: "Use it to count days between two dates, find a notice-period end date, count working days with holidays, or work out a retirement date. It counts the way payroll usually does, so the result matches a payroll sheet.",
    points: [
      "Days between dates: counts the days from one date to another, with the option to include or leave out the end date.",
      "Notice period: works out the last working day from the resignation date and the notice length.",
      "Working days: counts working days after removing weekly offs and the holidays you enter.",
      "Retirement date: works out the date an employee reaches retirement age from date of birth and the company's policy.",
    ],
  },
  "esic-mc-creator": {
    title: "How the ESI File Creator works",
    intro: "This tool turns your monthly employee wage and attendance details into the ESIC monthly contribution file that is uploaded on the ESIC portal. It checks the rows before you download, so errors show up on your screen and not after upload.",
    points: [
      "Fill in the employee details and wages for the month, or paste them from your payroll sheet.",
      "The tool calculates the employee and employer contribution for each row.",
      "Rows with missing or invalid values are flagged so you can correct them first.",
      "Download the file in the format the ESIC portal expects, then upload it there.",
    ],
  },
  "final-settlement": {
    title: "How the Final Settlement Calculator works",
    intro: "Use it when an employee leaves. It brings the final pay together in one place: pending salary, leave encashment, gratuity, notice-period recovery and other dues, so you can see the net amount payable.",
    points: [
      "Each component is shown on its own line, so you can check it against your records.",
      "Gratuity is calculated under the statutory formula and capped at the statutory limit, and the tool shows a warning when a cap applies.",
      "Leave days are capped at the number you enter, with a warning when they exceed it.",
      "Amounts you type are checked before the total is worked out.",
    ],
  },
  "gratuity-calculator": {
    title: "How the Gratuity Calculator works",
    intro: "This calculator works out gratuity from the dates of service and the last wages. It follows the Code on Social Security: the 240-day rule for the final incomplete year, the 50 per cent wage rule and the statutory maximum.",
    points: [
      "Enter the date of joining and the last working day to get the completed years of service.",
      "The tool counts the days in the final incomplete year, and applies the 240-day test (190 days for a five-day establishment).",
      "Last drawn wages are taken as basic plus dearness allowance and any other wage components under the 50 per cent rule.",
      "Amounts can be typed as sums, for example 45000+9000-1500. Only + and - are accepted.",
    ],
    example: "Last wages Rs. 40,000 a month with 6 completed years: Rs. 40,000 x 15 x 6 / 26 = Rs. 1,38,462.",
  },
  "lop-splitter": {
    title: "How the LOP Splitter works",
    intro: "Loss of pay (LOP) days often run across two pay months. This tool splits the unpaid days between the months they fall in, so each month's salary deduction is correct.",
    points: [
      "Enter the leave period, from the first to the last unpaid day.",
      "The tool counts the unpaid days that fall in each calendar month.",
      "Use the result for each month's salary sheet, rather than the total for the whole period.",
    ],
  },
  "pf-ecr-creator": {
    title: "How the PF ECR File Generator works",
    intro: "The generator builds the monthly ECR file for upload on the EPFO portal. It applies the EPS wage ceiling that applies to each wage month, and checks the employee rows before you download.",
    points: [
      "For September 2026 the ceiling changed mid-month, so the tool splits the wages into 1 to 16 September (old ceiling) and 17 to 30 September (new ceiling).",
      "The tool shows which ceiling applies to the wage month you select.",
      "Column names are matched automatically, and rows with invalid values are flagged before download.",
      "Check the totals on screen against your payroll register before you upload.",
    ],
  },
  "salary-proration": {
    title: "How the Salary Proration Calculator works",
    intro: "Use it when an employee joins, leaves or changes role in the middle of a month. It works out the pay for the days actually payable, using the monthly amount divided by the calendar days in that month.",
    points: [
      "Monthly amount divided by calendar days in the month gives the per-day rate.",
      "Multiply that rate by the payable days to get the prorated amount.",
      "Payable days are calendar days, which is what most payroll systems use.",
      "Enter each component separately if the salary has more than one part.",
    ],
    example: "Joined 15 August on Rs. 60,000 a month. August has 31 days and 17 are payable: (Rs. 60,000 / 31) x 17 = Rs. 32,903 gross for that month.",
  },
  "tax-calculator": {
    title: "How the Income Tax Calculator works",
    intro: "The calculator estimates income tax for an employee under the old and the new tax regime, and shows the two side by side so you can compare them. It is an estimate to help with planning, not a substitute for the employee's own return.",
    points: [
      "Enter the salary components and the deductions the employee claims.",
      "The tool shows the tax under each regime and the difference between them.",
      "House rent allowance exemption is worked out from the rent paid, the basic salary and whether the city is a metro.",
      "Check the figures against the employee's proof of investments before you finalise.",
    ],
  },
};

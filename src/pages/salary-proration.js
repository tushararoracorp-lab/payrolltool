import Head from "next/head";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useEffect, useRef, useState } from "react";
import FeedbackWidget from "../components/FeedbackWidget";
import { signalResult } from "../lib/resultPrompt";
import ToolExplainer from "../components/ToolExplainer";
import { EXPLAINERS } from "../lib/tools/explainers";

const INFO_CARDS = [
  {
    icon: "📅",
    title: "What is Proration?",
    body: "Pay calculated for a partial month - mid-month joining, exit, or a role change - split proportionally across the days actually payable.",
  },
  {
    icon: "🧮",
    title: "The Formula",
    body: "Monthly Amount ÷ Calendar Days in Month × Payable Days. Payable days are calendar days, matching what EPFO and most Indian payroll systems expect.",
  },
  {
    icon: "📝",
    title: "Worked Example",
    body: "Joined 15 Aug on Rs. 60,000/month. August has 31 days, so 17 are payable: (Rs. 60,000 ÷ 31) × 17 = Rs. 32,903 gross for that month.",
  },
  {
    icon: "⚖️",
    title: "Statutory Coverage",
    body: "EPF + VPF, Employer NPS, ESI, state-wise Professional Tax & LWF, and a New vs Old regime TDS estimate - all recalculated on the prorated figure.",
  },
  {
    icon: "📄",
    title: "Appointment Letter Upload",
    body: "Upload an appointment letter PDF to auto-fill pay heads and EPF amounts. Scanned PDFs need manual entry.",
  },
];

const SP_MISTAKES = [
  {
    t: "Changing the divisor between joiners and leavers",
    d: "If the policy prorates on calendar days, use calendar days for every part month. Using 30 for joiners and calendar days for leavers, or the reverse, pays two people with the same salary and days differently.",
  },
  {
    t: "Leaving out the joining day or the last day",
    d: "Payable days include both the first and the last working day. A joiner on 15 August has 17 payable days in a 31-day month, not 16.",
  },
  {
    t: "Calculating PF on the full-month basic",
    d: "EPF is 12% of the basic actually paid for the month. For a part month that is the prorated basic, not the monthly figure.",
  },
  {
    t: "Testing ESI coverage on the part-month amount",
    d: "ESI coverage depends on the monthly wage rate, Rs. 21,000 or less. A Rs. 30,000 employee who joins late does not become covered because the first month's pay is below Rs. 21,000.",
  },
  {
    t: "Applying the full PT slab to a part month",
    d: "Most monthly PT slabs are read against the salary paid for that month, so a short first or last month can fall into a lower slab or below the threshold.",
  },
  {
    t: "Prorating items that are paid in full",
    d: "Some items, such as a fixed monthly reimbursement or a one-time joining bonus, are paid in full or not at all under the policy. Prorate only the heads the policy prorates.",
  },
];

const SP_FAQ = [
  {
    q: "What divisor should be used to prorate salary?",
    a: "The one your policy or appointment letter names. This calculator uses calendar days in the month (28 to 31), which is the most common choice. Some employers use a fixed 30 or 26 days. Whichever you use, apply it the same way to every joiner and leaver.",
  },
  {
    q: "Are the joining day and the last working day both paid?",
    a: "Yes. Payable days are counted inclusive of both dates. A joiner on 15 August is paid for 17 days of a 31-day month, and a leaver whose last day is 10 June is paid for 10 days.",
  },
  {
    q: "Is PF calculated on the prorated basic?",
    a: "Yes. EPF is 12% of the basic (and DA) actually paid for the month, so in a part month it is 12% of the prorated basic. The EPS share is limited by the wage ceiling of Rs. 25,000 from 17 September 2026.",
  },
  {
    q: "Does a part month change ESI coverage?",
    a: "No. ESI coverage depends on the monthly wage rate: an employee whose monthly wages are Rs. 21,000 or less is covered. The contribution is then 0.75% (employee) and 3.25% (employer) of the wages actually paid in the part month.",
  },
  {
    q: "How is TDS handled for a mid-year joiner?",
    a: "The employer estimates tax for the year on the salary for the remaining months, plus any income from a previous employer that the employee declares, and spreads it over the months left in the year. The TDS figure in this calculator is an estimate for the month on that basis.",
  },
  {
    q: "Is professional tax prorated?",
    a: "Professional tax is not prorated like salary. Where a state's slab depends on monthly salary, the slab is read against the salary paid for the month, so a short month can fall into a lower slab. Half-yearly and annual states deduct in their own months.",
  },
];

const SP_EXAMPLES = [
  {
    "h": "Example 1 - joiner covered by ESI",
    "setup": "Joins on 15 August 2026. Monthly gross Rs. 18,000: basic Rs. 9,000, HRA Rs. 4,500, other allowances Rs. 4,500. August has 31 days, so 17 days are payable.",
    "rows": [
      [
        "Basic",
        "9,000 / 31 x 17",
        "Rs. 4,935"
      ],
      [
        "HRA",
        "4,500 / 31 x 17",
        "Rs. 2,468"
      ],
      [
        "Other allowances",
        "4,500 / 31 x 17",
        "Rs. 2,468"
      ],
      [
        "Gross for August",
        "",
        "Rs. 9,871"
      ],
      [
        "Employee EPF (12% of basic)",
        "4,935 x 12%",
        "Rs. 592"
      ],
      [
        "Employee ESI (0.75%, rounded up)",
        "9,871 x 0.75% = 74.03",
        "Rs. 75"
      ],
      [
        "Employer ESI (3.25%)",
        "9,871 x 3.25%",
        "Rs. 320.81"
      ]
    ],
    "note": "ESI applies because the monthly wage rate, Rs. 18,000, is within Rs. 21,000. The contribution is worked out on the Rs. 9,871 actually paid."
  },
  {
    "h": "Example 2 - leaver above the ESI limit",
    "setup": "Last working day 10 June 2026. Monthly gross Rs. 50,000: basic Rs. 25,000, HRA Rs. 12,500, special allowance Rs. 12,500. June has 30 days, so 10 days are payable.",
    "rows": [
      [
        "Basic",
        "25,000 / 30 x 10",
        "Rs. 8,333"
      ],
      [
        "HRA",
        "12,500 / 30 x 10",
        "Rs. 4,167"
      ],
      [
        "Special allowance",
        "12,500 / 30 x 10",
        "Rs. 4,167"
      ],
      [
        "Gross for June",
        "",
        "Rs. 16,667"
      ],
      [
        "Employee EPF (12% of basic)",
        "8,333 x 12%",
        "Rs. 1,000"
      ],
      [
        "Employer EPS (8.33%)",
        "8,333 x 8.33%",
        "Rs. 694"
      ],
      [
        "Employer EPF (3.67%)",
        "1,000 - 694",
        "Rs. 306"
      ]
    ],
    "note": "ESI does not apply: the monthly wage rate is Rs. 50,000, above Rs. 21,000, even though the June payment is lower. Professional tax depends on the state of work; the calculator applies that state's rule to the June salary."
  }
];

// Markup for the calculator itself, mounted into a Shadow DOM so its
// standalone CSS (resets, custom properties, etc.) and its ~1500-line
// vanilla-JS engine (PF/VPF/NPS/ESI/PT/LWF/TDS + PDF extraction/payslip
// generation, ported from the original tool) can't leak into or collide
// with the rest of the site.
const TOOL_BODY_HTML = `
<div class="grid">
<!-- ═══════════════ LEFT ═══════════════ -->
<div id="leftPanel">

  <!-- STEP 1: Upload -->
  <div class="card" id="card1">
    <div class="card-hd">
      <div class="step">1</div>
      <div class="card-title">Appointment Letter (PDF)
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip1" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip1">
            <h5>📄 PDF Upload</h5>
            <p>Upload the appointment letter to auto-fill pay heads and EPF amounts. Gratuity, insurance lines are excluded automatically.</p>
            <p><strong>Optional</strong> - skip and fill in manually.</p>
          </div>
        </div>
      </div>
      <button class="card-toggle" id="t1" onclick="toggleCard('card1','t1')">▼ Collapse</button>
    </div>
    <div class="card-body">
      <div id="filePill" style="display:none"></div>
      <div id="extractMsg" style="display:none;margin-bottom:8px"></div>
      <div class="dropzone" id="dz" ondrop="onDrop(event)" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" onclick="window.__spRoot.getElementById('fi').click()">
        <span class="dz-icon">📄</span>
        <div class="dz-lbl">Drop PDF here or click to browse</div>
        <div class="dz-hint">Auto-extracts pay heads &amp; EPF amounts · scanned PDFs require manual entry</div>
      </div>
      <input type="file" id="fi" accept=".pdf" onchange="onFile(this.files[0])"/>
    </div>
  </div>

  <!-- STEP 2: Employee -->
  <div class="card" id="card2">
    <div class="card-hd">
      <div class="step">2</div>
      <div class="card-title">Employee Details
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip2" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip2">
            <h5>👤 Employee Details</h5>
            <p><strong>Gender</strong> is needed for Professional Tax - in Maharashtra, women earning ≤ Rs. 25,000/month are exempt. Gender <em>Other</em> is treated as male for PT purposes until statutory guidance specifies otherwise.</p>
            <p><strong>Payable Days</strong> are auto-calculated from Date of Joining using calendar days.</p>
          </div>
        </div>
      </div>
      <button class="card-toggle" id="t2" onclick="toggleCard('card2','t2')">▼ Collapse</button>
    </div>
    <div class="card-body">
      <div class="row3">
        <div class="field"><label>Employee Name</label><input type="text" id="empName" placeholder="Full name"/></div>
        <div class="field"><label>Gender</label>
          <select id="gender">
            <option value="M">Male</option>
            <option value="F">Female</option>
            <option value="O">Other</option>
          </select>
        </div>
        <div class="field"><label>Date of Joining</label><input type="date" id="doj" onchange="autoDays()"/></div>
      </div>
      <div class="row2">
        <div class="field"><label>Proration Month</label><input type="month" id="proMonth" onchange="autoDays()"/></div>
        <div class="field">
          <label>Payable Days <span style="text-transform:none;letter-spacing:0;font-weight:400">(calendar · editable)</span></label>
          <div class="days-wrap">
            <input class="day-inp" type="number" id="payDays" min="0" max="31" oninput="clampPayDays()" style="border-radius:8px;padding:7px 9px"/>
          </div>
          <div class="days-note" id="daysNote">Select DOJ and month to auto-fill.</div>
        </div>
      </div>
    </div>
  </div>

  <!-- STEP 3: Pay Heads -->
  <div class="card" id="card3">
    <div class="card-hd">
      <div class="step">3</div>
      <div class="card-title">Earnings
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip3" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip3">
            <h5>💰 Pay Heads</h5>
            <p>Enter monthly amounts from the salary structure.</p>
            <ul>
              <li><strong>Fixed</strong> - Basic, HRA, allowances (form PF base)</li>
              <li><strong>Variable</strong> - reimbursements, bonus, incentives (excluded from PF base)</li>
            </ul>
            <p>Mark Medical, Internet, Telephone reimbursements as <strong>Variable</strong>.</p>
          </div>
        </div>
      </div>
      <button class="card-toggle" id="t3" onclick="toggleCard('card3','t3')">▼ Collapse</button>
    </div>
    <div class="card-body">
      <div id="extractErr" style="display:none"></div>
      <div class="ph-hdr"><h4>Monthly Pay Heads</h4><button class="btn-add" onclick="addRow()">＋ Add</button></div>
      <div class="ph-cols">
        <div class="ph-col-lbl">Description</div>
        <div class="ph-col-lbl" style="text-align:right">Monthly (Rs.)</div>
        <div class="ph-col-lbl" style="text-align:center">Type</div>
        <div></div>
      </div>
      <div id="phList"></div>
    </div>
  </div>

  <!-- STEP 4: Statutory -->
  <div class="card" id="card4">
    <div class="card-hd">
      <div class="step">4</div>
      <div class="card-title">Statutory &amp; Tax
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip4" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip4">
            <h5>⚖️ Statutory Deductions</h5>
            <p>All statutory items are mandatory by law. PT and LWF are deducted on this month's prorated earnings. ESI eligibility is checked on full monthly gross.</p>
          </div>
        </div>
      </div>
      <button class="card-toggle" id="t4" onclick="toggleCard('card4','t4')">▼ Collapse</button>
    </div>
    <div class="card-body">

      <!-- ── EPF - from appointment letter ── -->
      <div class="sdiv">Employee &amp; Employer PF
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip5" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip5">
            <h5>🏦 EPF - from Appointment Letter</h5>
            <p>Enter the employee EPF from the appointment letter. PF is worked out on <strong>wages under the Labour Codes</strong>: all pay except HRA, conveyance and travel, bonus, overtime, commission, incentives, reimbursements and employer NPS, with the excluded items above half of total pay added back. Where the letter shows the capped amount (Rs. 1,800, or the cap for the month), PF is limited to the wage ceiling: Rs. 15,000 until 16 Sep 2026 and Rs. 25,000 from 17 Sep 2026.</p>
            <p>The <strong>This Month</strong> column is 12% of the wages earned this month, within the ceiling where it applies.</p>
            <p><strong>VPF</strong> is an additional voluntary % of Basic on top of EPF, up to 88% of Basic. It counts under Section 123 in the old regime.</p>
          </div>
        </div>
      </div>
      <div class="row4">
        <div class="field">
          <label>Employee EPF (Rs./mo)</label>
          <input type="number" class="pf-input" id="empPFInput" min="0" placeholder="e.g. 3000" oninput="syncErPF();updatePreviews()"/>
          <div class="pf-hint">From appointment letter</div>
        </div>
        <div class="field">
          <label>Employer EPF (Rs./mo)</label>
          <input type="text" id="erPFInput" readonly placeholder="Same as Employee EPF"/>
          <div class="pf-hint">Mirrors employee EPF</div>
        </div>
        <div class="field">
          <label>VPF % (of Basic)</label>
          <input type="number" id="vpfPct" min="0" max="100" placeholder="0" value="0" oninput="updatePreviews()"/>
        </div>
        <div class="field">
          <label>VPF Amount</label>
          <input type="text" id="vpfDisp" readonly placeholder="After Calculate"/>
        </div>
      </div>

      <!-- ── NPS ── -->
      <div class="sdiv">NPS - Employer Contribution
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip6" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip6">
            <h5>🏛️ Employer NPS</h5>
            <p>Employer NPS is funded from <strong>Special Allowance</strong> (flexi basket) - SA is reduced by the NPS amount, so total gross stays the same.</p><p>Deductible under Section 124: up to 14% of Basic (New Regime) / 10% (Old Regime, private sector).</p>
          </div>
        </div>
      </div>
      <div class="row2">
        <div class="field"><label>Employer NPS % (of Basic)</label><input type="number" id="npsPct" min="0" max="20" placeholder="0" value="0" oninput="updatePreviews()"/></div>
        <div class="field"><label>NPS Amount - Monthly</label><input type="text" id="npsDisp" readonly placeholder="After Calculate"/></div>
      </div>

      <!-- ── ESI ── -->
      <div class="sdiv">ESI
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip7" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip7">
            <h5>🏥 ESI</h5>
            <p>Applies when monthly ESI wages (gross pay without reimbursements) are up to Rs. 21,000, or Rs. 25,000 for a person with disability. ESI is calculated on <strong>this month's earned wages</strong>, and ESIC rounds each share up to the next rupee.</p>
            <p>An employee covered at the start of a contribution period (April or October) stays covered until it ends (30 September or 31 March), even if pay rises above the ceiling.</p>
            <p>Employee: 0.75% &nbsp;|&nbsp; Employer: 3.25%</p>
          </div>
        </div>
      </div>
      <div class="row2">
        <div class="field"><label>Employee ESI</label><input type="text" id="esiEmpDisp" readonly placeholder="After Calculate"/></div>
        <div class="field"><label>Employer ESI (info)</label><input type="text" id="esiErDisp" readonly placeholder="After Calculate"/></div>
      </div>
      <div class="row2">
        <div class="field"><label>Person with disability</label>
          <select id="pwd" onchange="updatePreviews()">
            <option value="N">No</option>
            <option value="Y">Yes (ESI ceiling Rs. 25,000)</option>
          </select>
        </div>
      </div>

      <!-- ── PT & LWF ── -->
      <div class="sdiv">Professional Tax &amp; LWF
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip8" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip8">
            <h5>🗺️ PT &amp; LWF</h5>
            <p><strong>PT</strong> follows the salary actually earned in the month. States that collect PT annually or half-yearly show the tax for that period instead of a monthly deduction.</p>
            <p><strong>LWF</strong> is deducted in each state's own months: monthly, half-yearly (June and December) or annually (December).</p>
            <p>Odisha abolished PT from 1 April 2026. Haryana LWF is 0.2% of wages, up to Rs. 35.</p>
          </div>
        </div>
      </div>
      <div class="row3">
        <div class="field"><label>State</label>
          <select id="stateSelect" onchange="onStateChange()">
            <option value="NONE">- Select State -</option>
            <option value="AP">Andhra Pradesh</option>
            <option value="AS">Assam</option>
            <option value="BR">Bihar</option>
            <option value="CH">Chandigarh</option>
            <option value="CG">Chhattisgarh</option>
            <option value="DN">Dadra and Nagar Haveli and Daman and Diu</option>
            <option value="DL">Delhi</option>
            <option value="GA">Goa</option>
            <option value="GJ">Gujarat</option>
            <option value="HR">Haryana</option>
            <option value="HP">Himachal Pradesh</option>
            <option value="JK">Jammu and Kashmir</option>
            <option value="JH">Jharkhand</option>
            <option value="KA">Karnataka</option>
            <option value="KL">Kerala</option>
            <option value="MP">Madhya Pradesh</option>
            <option value="MH">Maharashtra</option>
            <option value="MN">Manipur</option>
            <option value="ML">Meghalaya</option>
            <option value="MZ">Mizoram</option>
            <option value="NL">Nagaland</option>
            <option value="OR">Odisha</option>
            <option value="PY">Puducherry</option>
            <option value="PB">Punjab</option>
            <option value="RJ">Rajasthan</option>
            <option value="SK">Sikkim</option>
            <option value="TN">Tamil Nadu</option>
            <option value="TG">Telangana</option>
            <option value="TR">Tripura</option>
            <option value="UP">Uttar Pradesh</option>
            <option value="UK">Uttarakhand</option>
            <option value="WB">West Bengal</option>
          </select>
        </div>
        <div class="field"><label>Professional Tax</label><input type="text" id="ptDisp" readonly placeholder="Select state"/></div>
        <div class="field"><label>LWF (this month)</label><input type="text" id="lwfDisp" readonly placeholder="Select state"/></div>
      </div>

      <!-- ── Tax Regime ── -->
      <div class="sdiv">Income Tax Regime - FY 2026-27
        <div class="tip-wrap">
          <button class="tip-btn" data-tip="tip9" onmouseenter="tipShow(this)" onmouseleave="tipHide(this)" onfocus="tipShow(this)" onblur="tipHide(this)">i</button>
          <div class="tip-box" id="tip9">
            <h5>📊 Tax Regime</h5>
            <p><strong>New Regime:</strong> Std deduction Rs. 75,000. Zero tax if annual taxable ≤ Rs. 12L.</p>
            <p><strong>Old Regime:</strong> Std deduction Rs. 50,000. HRA, Section 123 and Section 126 deductions allowed. Zero tax if ≤ Rs. 5L.</p>
            <p>TDS shown is an estimate based on gross only.</p>
          </div>
        </div>
      </div>
      <div class="tabs c2">
        <button class="tab on2" id="btnNew" onclick="setRegime('new')">New Regime (Default)<span class="tab-sub">Rs. 75k std ded · 87A ≤Rs. 12L</span></button>
        <button class="tab" id="btnOld" onclick="setRegime('old')">Old Regime<span class="tab-sub">Section 123/HRA · Rs. 50k std ded</span></button>
      </div>

    </div>
  </div>

  <!-- CALCULATE -->
  <div class="card" style="padding:13px" id="cardCalc">
    <div id="flashMsg" style="display:none;background:var(--rdb);border:1.5px solid var(--rdm);color:var(--rd);border-radius:8px;padding:8px 12px;font-size:.76rem;font-weight:600;margin-bottom:8px;line-height:1.5"></div>
<button class="calc-btn" id="calcBtn" onclick="calculate()">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/><line x1="15" y1="17" x2="15" y2="13"/><line x1="13" y1="15" x2="17" y2="15"/></svg>
      Calculate Prorated Salary
    </button>
  </div>

</div><!-- /left -->

<!-- ═══════════════ RIGHT ═══════════════ -->
<div class="right-panel">
  <div class="empty-panel" id="emptyPanel">
    <span class="empty-ico">🧮</span>
    <div class="empty-txt">Fill details on the left and tap<br><strong>Calculate Prorated Salary</strong><br><br>Results: Earnings · EPF+VPF · NPS · ESI<br>PT · LWF · TDS · Net Take-Home<br>+ <strong>Tax Regime Comparison</strong></div>
  </div>

  <div class="card" id="resultCard" style="display:none">
    <div class="res-hdr">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--pm)" stroke-width="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
      <div class="res-title">Proration Result</div>
      <span class="res-emp" id="resEmp"></span>
    </div>
    <div class="tiles" id="resTiles"></div>
    <table class="rtbl">
      <thead><tr><th>Description</th><th>Monthly (Rs.)</th><th>This Month (Rs.)</th></tr></thead>
      <tbody id="resBody"></tbody>
    </table>
    <div class="warn" id="resWarn" style="display:none;margin-top:9px;font-size:.68rem"></div>
  </div>

  <div class="card" id="taxCmpCard" style="display:none;margin-top:0">
    <div class="cmp-title">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--pm)" stroke-width="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
      Tax Regime Comparison - FY 2026-27
    </div>
    <table class="rtbl" id="taxCmpTable"></table>
    <div id="taxCmpVerdict" style="margin-top:9px"></div>
  </div>
</div>

</div><!-- /grid -->


<!-- DOWNLOAD MODAL -->
<div class="modal-overlay" id="dlModal">
  <div class="modal-box">
    <div class="modal-title">⚠️ Projected Pay Calculation</div>
    <div class="modal-body">
      This payslip is generated from estimated proration data only. It <strong>cannot be used for official, legal, or financial purposes</strong>. All figures are projections based on the inputs provided and may differ from your actual payslip.
    </div>
    <div id="dlNameTip" style="display:none;background:#FFFBEB;border:1px solid #FCD34D;border-radius:6px;padding:7px 10px;font-size:.72rem;color:#92400E;margin-bottom:10px">💡 <strong>Tip:</strong> Enter employee name in Step 2 for a personalised payslip.</div>
    <label class="modal-check">
      <input type="checkbox" id="dlAgree" onchange="window.__spRoot.getElementById('dlConfirm').className='modal-confirm'+(this.checked?' active':'')"/>
      I understand this is a projected document and cannot be used for official purposes.
    </label>
    <div class="modal-actions">
      <button class="modal-cancel" onclick="closeDlModal()">Cancel</button>
      <button class="modal-confirm" id="dlConfirm" onclick="downloadPayslip()">Download PDF</button>
    </div>
  </div>
</div>

<!-- PAYSLIP PRINT AREA (hidden, populated on download) -->
<div id="payslipPrint"></div>

`;

// Inlined directly rather than fetched as a separate stylesheet. The
// external <link> approach left a real, if brief, gap: the Shadow DOM
// mounted and rendered its markup immediately, but the CSS still had to
// complete a full network round-trip before it could apply - visible as
// a flash of unstyled default-browser buttons/borders. A preload hint
// (added earlier) reduced how often that gap was noticeable but couldn't
// eliminate it entirely, since the fetch still has to finish before the
// styles exist. Inlining the CSS as a string means it's already present
// the instant this JS runs - no network request to race against at all.
const SP_TOOL_CSS = `*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:host{
  --pm:#7C3AED;--pd:#5B21B6;--pl:#A78BFA;--pp:#EDE9FE;--pg:#F5F3FF;
  --td:#1E1B4B;--tm:#4B4585;--ts:#7C74B0;
  --bd:#DDD6FE;--bd2:#C4B5FD;
  --gr:#059669;--grb:#ECFDF5;--grm:#A7F3D0;
  --rd:#DC2626;--rdb:#FEF2F2;--rdm:#FECACA;
  --am:#D97706;--amb:#FFFBEB;--amm:#FCD34D;
  --bl:#2563EB;--blb:#EFF6FF;--blm:#BFDBFE;
  --surface:#fff;
  --sh:0 2px 12px rgba(124,58,237,.10),0 1px 3px rgba(124,58,237,.06);
  --shl:0 20px 60px rgba(124,58,237,.14),0 4px 16px rgba(124,58,237,.07);
}
/* Dark mode. :host() is the Shadow-DOM-native way to react to an attribute
   on the host element (set in the light DOM by the React wrapper) - this
   is the correct mechanism here, not a workaround, since a shadow tree
   can't see the outer document's html[data-theme] at all. */
:host([data-theme="dark"]){
  --pm:#9163F2;--pd:#A47DF5;--pl:#C4B0F9;--pp:#2C2147;--pg:#15111F;
  --td:#F3F0FA;--tm:#D6CFE8;--ts:#B3AAC7;
  --bd:#2A2536;--bd2:#3D3654;
  --gr:#34D399;--grb:#123027;--grm:#1F5A44;
  --rd:#F87171;--rdb:#3D1F1F;--rdm:#5C2E2E;
  --am:#FBBF54;--amb:#332411;--amm:#5C4A1F;
  --bl:#60A5FA;--blb:#172033;--blm:#2D4A6B;
  --surface:#1C1730;
  --sh:0 2px 12px rgba(0,0,0,.35),0 1px 3px rgba(0,0,0,.2);
  --shl:0 20px 60px rgba(0,0,0,.45),0 4px 16px rgba(0,0,0,.25);
}
:host{display:block;min-height:100%;font-family:'DM Sans',sans-serif;background:var(--pg);color:var(--td);overflow-x:hidden}
.hero{text-align:center;padding:28px 20px 18px;background:linear-gradient(135deg,rgba(124,58,237,.07) 0%,transparent 100%)}
.hero h1{font-family:'Sora',sans-serif;font-size:clamp(1.5rem,3vw,2rem);font-weight:800;color:var(--td);letter-spacing:-1px;line-height:1.12;margin-bottom:6px}
.hero h1 em{color:var(--pm);font-style:normal}
.hero p{font-size:.8rem;color:var(--ts);max-width:500px;margin:0 auto;line-height:1.6}
.grid{max-width:1200px;margin:14px auto;padding:0 16px 50px;display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}

/* CARD */
.card{background:var(--surface);border:1.5px solid var(--bd);border-radius:14px;padding:16px;box-shadow:var(--shl);margin-bottom:10px}
.card:last-child{margin-bottom:0}
.card-hd{display:flex;align-items:center;gap:8px;padding-bottom:10px;margin-bottom:12px;border-bottom:1.5px solid var(--bd)}
.step{width:22px;height:22px;border-radius:50%;background:var(--pp);color:var(--pm);font-family:'Sora',sans-serif;font-size:.64rem;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.card-title{font-family:'Sora',sans-serif;font-size:.84rem;font-weight:700;color:var(--td);flex:1;display:flex;align-items:center;gap:6px}
.card-toggle{background:none;border:1.5px solid var(--bd);color:var(--ts);cursor:pointer;font-size:.7rem;padding:3px 9px;border-radius:20px;transition:all .15s;display:inline-flex;white-space:nowrap;font-family:'DM Sans',sans-serif;font-weight:600}
.card-toggle:hover{background:var(--pp);color:var(--pm);border-color:var(--pl)}
.card.collapsed .card-body{display:none}
.card.collapsed .card-hd{padding-bottom:0;margin-bottom:0;border-bottom:none}

/* UPLOAD */
.dropzone{border:2px dashed var(--pl);border-radius:12px;padding:20px 14px;text-align:center;cursor:pointer;transition:all .2s;background:var(--pg)}
.dropzone:hover,.dropzone.over{border-color:var(--pm);background:var(--pp)}
.dz-icon{font-size:1.8rem;margin-bottom:5px;display:block}
.dz-lbl{font-family:'Sora',sans-serif;font-size:.8rem;font-weight:700;color:var(--pm);margin-bottom:2px}
.dz-hint{font-size:.67rem;color:var(--ts)}
input[type=file]{display:none}
.file-pill{background:var(--grb);border:1.5px solid var(--grm);border-radius:9px;padding:7px 11px;display:flex;align-items:center;gap:7px;margin-bottom:8px}
.file-pill-name{font-size:.76rem;font-weight:600;color:var(--td);flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.file-pill-rm{background:none;border:none;color:var(--ts);cursor:pointer;font-size:1rem;line-height:1}
.file-pill-rm:hover{color:var(--rd)}

/* FIELD */
.field{margin-bottom:9px}
.field label{display:block;font-size:.6rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--ts);margin-bottom:4px}
.field input,.field select{width:100%;padding:7px 9px;border:1.5px solid var(--bd);border-radius:8px;font-family:'DM Sans',sans-serif;font-size:.82rem;color:var(--td);background:var(--surface);outline:none;transition:border-color .17s,box-shadow .17s}
.field input:focus,.field select:focus{border-color:var(--pm);box-shadow:0 0 0 3px rgba(124,58,237,.09)}
.field input[readonly]{background:var(--pg);color:var(--ts);cursor:default}
/* editable PF inputs from appointment letter */
.field input.pf-input{background:var(--surface);color:var(--td);border-color:var(--bd2)}
.field input.pf-input:focus{border-color:var(--pm)}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.row4{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px}

/* DAYS */
.days-wrap{display:flex;align-items:center;border:1.5px solid var(--bd);border-radius:8px;overflow:hidden}
.day-btn{width:30px;height:32px;border:none;background:none;font-size:1rem;color:var(--pm);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .14s}
.day-btn:hover{background:var(--pp)}
.day-inp{flex:1;border:none;background:transparent;text-align:center;font-family:'DM Sans',sans-serif;font-size:.87rem;font-weight:600;color:var(--td);outline:none}
.days-note{font-size:.62rem;color:var(--ts);margin-top:3px;line-height:1.5}

/* SDIV */
.sdiv{font-size:.59rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ts);display:flex;align-items:center;gap:7px;margin:10px 0 7px}
.sdiv::after{content:'';flex:1;height:1px;background:var(--bd)}

/* TABS */
.tabs{display:grid;gap:6px}
.tabs.c2{grid-template-columns:1fr 1fr}
.tab{padding:8px 5px;border-radius:8px;border:1.5px solid var(--bd);background:var(--surface);font-family:'DM Sans',sans-serif;font-size:.69rem;font-weight:600;color:var(--tm);cursor:pointer;text-align:center;transition:all .16s;line-height:1.4}
.tab:hover{border-color:var(--pl);color:var(--pm)}
.tab.on2{border-color:var(--pd);background:var(--pp);color:var(--pd);font-weight:700}
.tab-sub{font-size:.57rem;display:block;margin-top:1px;opacity:.75;font-weight:400}

/* INFO TOOLTIP - JS-positioned, stays within viewport */
/* Hide browser number input spinners */
input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
input[type=number]{-moz-appearance:textfield}

.tip-wrap{position:relative;display:inline-block}
.tip-btn{background:var(--pp);border:1.5px solid var(--bd2);color:var(--pm);border-radius:50%;width:17px;height:17px;font-size:.64rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;line-height:1;margin-left:4px;transition:all .15s}
.tip-btn:hover{background:var(--pm);color:#fff}
.tip-box{
  display:none;position:fixed;z-index:9999;
  width:250px;max-width:calc(100vw - 24px);
  background:var(--surface);border:1.5px solid var(--bd2);border-radius:10px;
  padding:10px 12px;font-size:.71rem;line-height:1.7;color:var(--tm);
  box-shadow:0 8px 24px rgba(124,58,237,.18);
  pointer-events:auto;
}
.tip-box.tip-active{display:block}
.tip-box h5{font-size:.71rem;font-weight:700;color:var(--pm);margin-bottom:5px;border-bottom:1px solid var(--bd);padding-bottom:3px}
.tip-box p{margin-bottom:4px}
.tip-box ul{margin-left:12px;margin-bottom:4px}
.tip-box li{margin-bottom:2px}

/* PAY HEADS */
.ph-hdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}
.ph-hdr h4{font-size:.59rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--ts)}
.btn-add{display:flex;align-items:center;gap:4px;padding:3px 9px;border-radius:6px;border:1.5px dashed var(--bd2);background:var(--pg);font-family:'DM Sans',sans-serif;font-size:.66rem;font-weight:700;color:var(--pm);cursor:pointer;transition:all .16s}
.btn-add:hover{border-style:solid;background:var(--pp)}
.ph-cols{display:grid;grid-template-columns:1.8fr 1fr 88px 28px;gap:6px;padding-bottom:5px;margin-bottom:4px;border-bottom:1px solid var(--bd)}
.ph-col-lbl{font-size:.57rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ts)}
.ph-row{display:grid;grid-template-columns:1.8fr 1fr 88px 28px;gap:6px;align-items:center;margin-bottom:5px;animation:fu .16s ease}
@keyframes fu{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
.ph-name,.ph-amt{padding:5px 7px;border:1.5px solid var(--bd);border-radius:6px;font-family:'DM Sans',sans-serif;font-size:.79rem;color:var(--td);background:var(--surface);outline:none;width:100%;transition:border-color .17s}
.ph-name:focus,.ph-amt:focus{border-color:var(--pm)}
.ph-amt{text-align:right}
.cat-toggle{display:flex;border-radius:6px;overflow:hidden;border:1.5px solid var(--bd);height:32px}
.cat-btn{flex:1;border:none;background:var(--surface);font-family:'DM Sans',sans-serif;font-size:.61rem;font-weight:600;color:var(--ts);cursor:pointer;transition:all .13s;padding:0 2px;white-space:nowrap}
.cat-btn.active-f{background:var(--blb);color:var(--bl);font-weight:700}
.cat-btn.active-v{background:var(--amb);color:var(--am);font-weight:700}
.cat-btn:first-child{border-right:1px solid var(--bd)}
.ph-del{width:28px;height:28px;border-radius:5px;border:1.5px solid var(--bd);background:var(--surface);color:var(--ts);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .13s;font-size:.68rem}
.ph-del:hover{border-color:var(--rd);background:var(--rdb);color:var(--rd)}

/* NOTICES */
.notice,.info,.warn,.err,.ok{border-radius:8px;padding:7px 10px;font-size:.69rem;line-height:1.6;margin-bottom:8px;display:flex;gap:7px}
.notice{background:var(--pg);border:1.5px solid var(--bd);color:var(--tm)}
.info{background:var(--blb);border:1.5px solid var(--blm);color:#1D4ED8}
.warn{background:var(--amb);border:1.5px solid var(--amm);color:var(--am)}
.err{background:var(--rdb);border:1.5px solid var(--rdm);color:var(--rd)}
.ok{background:var(--grb);border:1.5px solid var(--grm);color:var(--gr);font-weight:600}

/* CALC BUTTON */
.calc-btn{width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(135deg,var(--pm),var(--pd));color:#fff;font-family:'Sora',sans-serif;font-size:.9rem;font-weight:700;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:7px;box-shadow:0 4px 14px rgba(124,58,237,.28);letter-spacing:-.2px}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 7px 24px rgba(124,58,237,.38)}
.calc-btn:active{transform:translateY(0)}

/* RIGHT PANEL */
.right-panel{position:sticky;top:16px}
.empty-panel{background:var(--surface);border:1.5px solid var(--bd);border-radius:14px;padding:40px 22px;text-align:center;box-shadow:var(--shl)}
.empty-ico{font-size:2.4rem;margin-bottom:10px;display:block;opacity:.28}
.empty-txt{font-size:.8rem;color:var(--ts);line-height:1.65}

/* TILES */
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:13px}
.tile{background:var(--surface);border:1.5px solid var(--bd);border-radius:10px;padding:10px 5px;text-align:center}
.tile.tg{background:var(--pp);border-color:var(--pl)}
.tile.tn{background:var(--grb);border-color:var(--grm)}
.tile-v{font-family:'Sora',sans-serif;font-size:1.2rem;font-weight:800;display:block;color:var(--td);line-height:1}
.tile.tg .tile-v{color:var(--pm)}
.tile.tn .tile-v{color:var(--gr)}
.tile-l{font-size:.55rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--ts);margin-top:3px}

/* RESULT TABLE */
.res-hdr{display:flex;align-items:center;gap:7px;padding-bottom:10px;margin-bottom:11px;border-bottom:1.5px solid var(--bd)}
.res-title{font-family:'Sora',sans-serif;font-size:.85rem;font-weight:700;color:var(--td);flex:1}
.res-emp{font-size:.69rem;color:var(--ts)}
.rtbl{width:100%;border-collapse:collapse;font-size:.76rem}
.rtbl th{background:var(--pp);padding:6px 8px;text-align:left;font-size:.56rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--pm);border-bottom:2px solid var(--bd)}
.rtbl th:not(:first-child){text-align:right}
.rtbl td{padding:6px 8px;border-bottom:1px solid var(--bd);color:var(--tm)}
.rtbl td:not(:first-child){text-align:right;font-weight:600;color:var(--td);white-space:nowrap}
.rtbl tr:last-child td{border-bottom:none}
.rtbl .s-hdr td{background:var(--pg);font-size:.57rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--pm);border-top:1.5px solid var(--bd);padding:5px 8px}
.rtbl .sub td{color:var(--ts)!important;font-weight:400!important}
.rtbl .earn-tot td{background:var(--pp);color:var(--pm)!important;font-weight:700;border-top:2px solid var(--bd2)}
.rtbl .ded td{color:var(--rd)!important}
.rtbl .ded-tot td{background:var(--rdb);color:var(--rd)!important;font-weight:700;border-top:2px solid var(--rdm)}
.rtbl .net td{background:var(--grb);color:var(--gr)!important;font-weight:700;font-size:.84rem;border-top:3px solid var(--grm);font-family:'Sora',sans-serif}
.itnote{font-size:.56rem;font-style:italic;font-weight:400;color:var(--am);margin-left:3px}

/* TAX CMP */
.cmp-title{font-family:'Sora',sans-serif;font-size:.81rem;font-weight:700;color:var(--td);margin-bottom:10px;display:flex;align-items:center;gap:7px;padding-bottom:8px;border-bottom:1.5px solid var(--bd)}
.rtbl .winner td{background:var(--grb);color:var(--gr)!important;font-weight:700}
.rtbl .loser td{background:var(--rdb);color:var(--rd)!important}

/* LOADER */
.loader{width:11px;height:11px;border:2px solid rgba(124,58,237,.2);border-top-color:var(--pm);border-radius:50%;animation:spin .75s linear infinite;display:inline-block}
@keyframes spin{to{transform:rotate(360deg)}}

/* PF SOURCE HINT */
.pf-hint{font-size:.6rem;color:var(--ts);margin-top:2px;line-height:1.4}
.pf-hint strong{color:var(--pm)}

footer{display:none}

/* DOWNLOAD BUTTON */
.dl-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border:1.5px solid var(--bd2);border-radius:7px;background:var(--pp);color:var(--pm);font-family:"DM Sans",sans-serif;font-size:.65rem;font-weight:700;cursor:pointer;transition:all .15s}
.dl-btn:hover{background:var(--pm);color:#fff;border-color:var(--pm)}
.dl-btn svg{flex-shrink:0}

/* MODAL OVERLAY */
.modal-overlay{display:none;position:fixed;inset:0;background:rgba(30,27,75,.45);z-index:10000;align-items:center;justify-content:center;padding:16px}
.modal-overlay.open{display:flex}
.modal-box{background:var(--surface);border-radius:16px;padding:22px 22px 18px;max-width:420px;width:100%;box-shadow:0 24px 64px rgba(124,58,237,.22);border:1.5px solid var(--bd)}
.modal-title{font-family:"Sora",sans-serif;font-size:.9rem;font-weight:800;color:var(--td);margin-bottom:6px}
.modal-body{font-size:.76rem;color:var(--tm);line-height:1.65;margin-bottom:14px}
.modal-check{display:flex;align-items:flex-start;gap:8px;font-size:.73rem;color:var(--tm);margin-bottom:16px;cursor:pointer}
.modal-check input{margin-top:2px;accent-color:var(--pm)}
.modal-actions{display:flex;gap:8px;justify-content:flex-end}
.modal-cancel{padding:7px 16px;border:1.5px solid var(--bd);border-radius:8px;background:var(--surface);color:var(--ts);font-family:"DM Sans",sans-serif;font-size:.76rem;font-weight:600;cursor:pointer}
.modal-cancel:hover{border-color:var(--rd);color:var(--rd)}
.modal-confirm{padding:7px 16px;border:none;border-radius:8px;background:linear-gradient(135deg,var(--pm),var(--pd));color:#fff;font-family:"DM Sans",sans-serif;font-size:.76rem;font-weight:700;cursor:pointer;opacity:.45;transition:opacity .15s}
.modal-confirm.active{opacity:1}

#payslipPrint{display:none}
@media(max-width:840px){.grid{grid-template-columns:1fr}.right-panel{position:static}}
`;

export default function SalaryProration() {
  const hostRef = useRef(null);

  // Mirror <html data-theme> (set by Header.js's toggle) onto the shadow
  // host element itself. A shadow tree has no visibility into the outer
  // document at all - it can't see html[data-theme="dark"] no matter how
  // that selector is written, since the shadow boundary blocks it entirely.
  // :host([data-theme="dark"]) in the CSS is the correct, Shadow-DOM-native
  // way to react to this: it matches based on an attribute present on the
  // host element in the light DOM, which is exactly what this sets.
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.getAttribute("data-theme") || "light");
    const observer = new MutationObserver(() => {
      setTheme(root.getAttribute("data-theme") || "light");
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (hostRef.current) hostRef.current.setAttribute("data-theme", theme);
  }, [theme]);

  // The calculator runs inside a shadow root (public/salary-proration-tool.js), so its buttons are
  // not visible to ordinary listeners. composedPath() reaches inside: a click on Calculate signals
  // the result. (Download is not used: many people calculate without downloading a payslip.)
  useEffect(() => {
    function onClick(e) {
      const path = typeof e.composedPath === "function" ? e.composedPath() : [];
      if (path.some((n) => n && n.id === "calcBtn")) signalResult("Salary Proration", "calc");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = hostRef.current;
    if (!host || host.shadowRoot) return; // guard: already mounted (e.g. React 18 dev double-effect)

    const shadow = host.attachShadow({ mode: "open" });

    const styleEl = document.createElement("style");
    styleEl.textContent = SP_TOOL_CSS;
    shadow.appendChild(styleEl);

    const container = document.createElement("div");
    container.innerHTML = TOOL_BODY_HTML;
    shadow.appendChild(container);

    function loadScriptOnce(src, readyFlag) {
      if (window[readyFlag]) return Promise.resolve();
      if (window[readyFlag + "_p"]) return window[readyFlag + "_p"];
      const p = new Promise((resolve) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => {
          window[readyFlag] = true;
          resolve();
        };
        s.onerror = () => {
          if (readyFlag === "__spJsPdfLoaded") window._jspdfLoadErr = true;
          resolve();
        };
        document.body.appendChild(s);
      });
      window[readyFlag + "_p"] = p;
      return p;
    }

    // Payslip download is switched off for now (Nov 2026), so jsPDF is not loaded.
    // To bring it back: restore the Download button in the result card and this loader:
    // loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "__spJsPdfLoaded");

    // pdf.js must finish before the tool script (which references pdfjsLib) runs.
    loadScriptOnce(
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
      "__spPdfJsLoaded"
    )
      .then(() => loadScriptOnce("/salary-proration-tool.js?v=20261114b", "__spToolLoaded"))
      .then(() => {
        window.__spRoot = shadow;
        if (typeof window.__spInitTool === "function") {
          window.__spInitTool();
        }
      });
  }, []);

  return (
    <>
      <Head>
        <title>Salary Proration Calculator | PayrollTool.in</title>
        <meta
          name="description"
          content="Calculate prorated salary for mid-month joining, exit or salary change, with EPF, ESI, PT, LWF, NPS and TDS on the prorated figures."
        />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content="Salary Proration Calculator | PayrollTool.in" />
        <meta property="og:url" content="https://www.payrolltool.in/salary-proration" />
        <meta property="og:type" content="website" />
        <meta property="og:description" content="Calculate precise prorated salary for partial months, mid-month joining or exit. EPF, ESI, PT, LWF, NPS, TDS included." />
        <meta property="og:image" content="https://www.payrolltool.in/salary-proration-og-card.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Salary Proration Calculator | PayrollTool.in" />
        <meta name="twitter:description" content="Calculate precise prorated salary for partial months, mid-month joining or exit. EPF, ESI, PT, LWF, NPS, TDS included." />
        <meta name="twitter:image" content="https://www.payrolltool.in/salary-proration-og-card.jpg" />
        <link rel="canonical" href="https://www.payrolltool.in/salary-proration" />
        {/* Preload the Shadow DOM's stylesheet. Without this, the browser
            doesn't start fetching salary-proration-tool.css until the
            mount useEffect below runs and creates the <link> itself -
            which only happens after the JS bundle downloads, parses, and
            the component mounts. That gap is exactly what shows up as
            unstyled default-browser buttons/borders for about a second
            before the real styling snaps in. Preloading here starts the
            fetch immediately, in parallel with everything else, so by the
            time the Shadow DOM's own <link> requests the same file, it's
            typically already cached and applies near-instantly. */}
        <link rel="preload" as="style" href="/salary-proration-tool.css" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "Salary Proration Calculator",
              url: "https://www.payrolltool.in/salary-proration",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any (browser-based)",
              description: "Calculates prorated salary for a part month, with EPF, ESI, professional tax, LWF, NPS and a TDS estimate on the prorated figures.",
              offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: SP_FAQ.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }),
          }}
        />
      </Head>

      <div className="sp-wrapper" data-theme={theme}>
        <Header />

        <div className="sp-hero">
          <h1>Salary <em>Proration</em> Calculator</h1>
          <p>Fill in your salary structure and get a precise prorated salary - with EPF, ESI, PT and TDS computed automatically.</p>
        </div>

        <div className="sp-host" ref={hostRef} />

        <div className="sp-cards-row">
          {INFO_CARDS.map((c) => (
            <div className="sp-info-card" key={c.title}>
              <div className="sp-info-icon">{c.icon}</div>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
            </div>
          ))}
        </div>

        <section className="sp-guide">
          <h2>How salary proration works</h2>
          <p>
            Salary is prorated whenever an employee is paid for only part of a month: joining after the 1st, leaving
            before the month ends, or changing salary part-way through. The calculation is the same in each case.
            Divide each monthly pay head by the number of days in the month, then multiply by the payable days.
            This calculator uses calendar days, so the divisor is 28, 29, 30 or 31 depending on the month. Payable
            days count both the first and the last day.
          </p>
          <p>
            Each pay head is prorated on its own: basic, HRA, special allowance and any other monthly component. The
            prorated heads add up to the gross for the month, and every statutory deduction is then worked out on those
            prorated figures, not on the full monthly salary. That is where most part-month errors come from: the
            gross is prorated correctly, but PF, ESI or professional tax is still taken on the full month.
          </p>
          <details className="acc sp-block">
            <summary><h3>What changes in a part month, and what does not</h3></summary>
          <ul>
            <li><b>EPF</b> is 12% of the basic actually paid, so it falls in proportion. The employer&apos;s EPS share is limited by the wage ceiling, Rs. 25,000 from 17 September 2026.</li>
            <li><b>ESI coverage</b> does not change. It depends on the monthly wage rate (Rs. 21,000 or less). The contribution, 0.75% from the employee and 3.25% from the employer, is taken on the wages actually paid.</li>
            <li><b>Professional tax</b> follows the state of work. Where the slab depends on monthly salary, the slab is read against the salary paid for the month, so a short month can fall into a lower slab.</li>
            <li><b>Labour welfare fund</b> is deducted only in the months the state collects it, such as June and December in half-yearly states.</li>
            <li><b>TDS</b> for a joiner is estimated on the salary for the rest of the year, plus any declared income from a previous employer, and spread over the remaining months.</li>
          </ul>
          </details>
          {SP_EXAMPLES.map((ex) => (
            <details className="acc sp-example" key={ex.h}>
              <summary><h3>{ex.h}</h3></summary>
              <p>{ex.setup}</p>
              <div className="sp-table-wrap">
                <table>
                  <tbody>
                    {ex.rows.map((r) => (
                      <tr key={r[0]}>
                        <td>{r[0]}</td>
                        <td className="sp-calc">{r[1]}</td>
                        <td className="sp-amt">{r[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="sp-note">{ex.note}</p>
            </details>
          ))}
          <h3>Common mistakes</h3>
          {SP_MISTAKES.map((m) => (
            <details className="acc sp-item" key={m.t}>
              <summary><h4>{m.t}</h4></summary>
              <p>{m.d}</p>
            </details>
          ))}
          <h3>Frequently asked questions</h3>
          {SP_FAQ.map((f) => (
            <details className="acc sp-item" key={f.q}>
              <summary><h4>{f.q}</h4></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <div className="max-w-3xl mx-auto px-4">
          <FeedbackWidget toolName="Salary Proration" />
        </div>

        <ToolExplainer {...EXPLAINERS["salary-proration"]} />
        <Footer />
      </div>

      <style jsx>{`
        .sp-wrapper {
          font-family: "DM Sans", sans-serif;
          background: #eeeaf8;
        }
        .sp-wrapper[data-theme="dark"] {
          background: #15111f;
        }

        .sp-hero {
          text-align: center;
          padding: 28px 20px 18px;
          background: linear-gradient(135deg, rgba(124, 58, 237, 0.07) 0%, transparent 100%);
        }
        .sp-hero h1 {
          font-family: "Sora", sans-serif;
          font-size: clamp(1.5rem, 3vw, 2rem);
          font-weight: 800;
          color: #1e1b4b;
          letter-spacing: -1px;
          line-height: 1.12;
          margin: 0 0 6px;
        }
        .sp-hero h1 em {
          color: #7c3aed;
          font-style: normal;
        }
        .sp-hero p {
          font-size: 0.8rem;
          color: #7c74b0;
          max-width: 500px;
          margin: 0 auto;
          line-height: 1.6;
        }
        .sp-wrapper[data-theme="dark"] .sp-hero h1 {
          color: #f3f0fa;
        }
        .sp-wrapper[data-theme="dark"] .sp-hero h1 em {
          color: #9163f2;
        }
        .sp-wrapper[data-theme="dark"] .sp-hero p {
          color: #b3aac7;
        }

        .sp-host {
          display: block;
        }

        .sp-cards-row {
          max-width: 1200px;
          margin: 28px auto 40px;
          padding: 0 20px;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 14px;
        }

        .sp-info-card {
          background: #fff;
          border: 1.5px solid #ddd6fe;
          border-radius: 12px;
          padding: 14px 15px;
          box-shadow: 0 2px 10px rgba(124, 58, 237, 0.07);
        }
        .sp-wrapper[data-theme="dark"] .sp-info-card {
          background: #1c1730;
          border-color: #2a2536;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        }

        .sp-info-icon {
          font-size: 18px;
          margin-bottom: 6px;
        }

        .sp-info-card h2 {
          font-family: "Sora", sans-serif;
          font-size: 12.5px;
          font-weight: 700;
          color: #5b21b6;
          margin: 0 0 6px;
        }
        .sp-wrapper[data-theme="dark"] .sp-info-card h2 {
          color: #a47df5;
        }

        .sp-info-card p {
          font-size: 11.8px;
          line-height: 1.6;
          color: #726c87;
          margin: 0;
        }
        .sp-wrapper[data-theme="dark"] .sp-info-card p {
          color: #b3aac7;
        }


        .sp-guide {
          max-width: 860px;
          margin: 0 auto 32px;
          padding: 28px 28px 20px;
          background: #fff;
          border-radius: 16px;
          color: #4b4563;
          font-size: 14.5px;
          line-height: 1.7;
        }
        .sp-guide h2 {
          font-family: "Sora", sans-serif;
          font-size: 20px;
          color: #1e1b29;
          margin: 0 0 12px;
        }
        .sp-guide h3 {
          font-family: "Sora", sans-serif;
          font-size: 16px;
          color: #5b21b6;
          margin: 26px 0 10px;
        }
        .sp-guide h4 {
          font-size: 14.5px;
          color: #1e1b29;
          margin: 0 0 4px;
        }
        .sp-guide p {
          margin: 0 0 12px;
        }
        .sp-guide ul {
          margin: 0 0 12px;
          padding-left: 20px;
        }
        .sp-guide li {
          margin-bottom: 8px;
        }
        .sp-guide b {
          color: #1e1b29;
        }
        .sp-example {
          background: #f5f3ff;
          border-radius: 12px;
          padding: 12px 18px;
          margin-top: 12px;
        }
        .sp-example h3,
        .sp-block h3 {
          margin: 0;
        }
        .sp-block {
          padding: 12px 0;
          margin-top: 8px;
          border-top: 1px solid #ece9f5;
        }
        .sp-wrapper[data-theme="dark"] .sp-block {
          border-top-color: #2a2536;
        }
        .sp-table-wrap {
          overflow-x: auto;
        }
        .sp-guide table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13.5px;
          margin-bottom: 10px;
        }
        .sp-guide td {
          padding: 7px 8px;
          border-bottom: 1px solid #e4dbfb;
        }
        .sp-guide td.sp-calc {
          color: #726c87;
        }
        .sp-guide td.sp-amt {
          text-align: right;
          font-weight: 600;
          color: #1e1b29;
          white-space: nowrap;
        }
        .sp-note {
          font-size: 13.5px;
        }
        .sp-item {
          padding: 10px 0;
          border-top: 1px solid #ece9f5;
        }
        .sp-item:first-of-type {
          border-top: 0;
        }
        .sp-wrapper[data-theme="dark"] .sp-guide {
          background: #1c1730;
          color: #b3aac7;
        }
        .sp-wrapper[data-theme="dark"] .sp-guide h2,
        .sp-wrapper[data-theme="dark"] .sp-guide h4,
        .sp-wrapper[data-theme="dark"] .sp-guide b,
        .sp-wrapper[data-theme="dark"] .sp-guide td.sp-amt {
          color: #f3f0fa;
        }
        .sp-wrapper[data-theme="dark"] .sp-guide h3 {
          color: #a47df5;
        }
        .sp-wrapper[data-theme="dark"] .sp-example {
          background: #2c2147;
        }
        .sp-wrapper[data-theme="dark"] .sp-guide td {
          border-bottom-color: #3d3654;
        }
        .sp-wrapper[data-theme="dark"] .sp-guide td.sp-calc {
          color: #b3aac7;
        }
        .sp-wrapper[data-theme="dark"] .sp-item {
          border-top-color: #2a2536;
        }
        @media (max-width: 560px) {
          .sp-guide {
            margin: 0 16px 28px;
            padding: 20px 16px 12px;
          }
        }

        @media (max-width: 980px) {
          .sp-cards-row {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 560px) {
          .sp-cards-row {
            grid-template-columns: 1fr;
          }
        }
      
        .acc > summary {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }
        .acc > summary::-webkit-details-marker {
          display: none;
        }
        .acc > summary > :first-child {
          flex: 1;
          margin-bottom: 0;
        }
        .acc > summary::after {
          content: "+";
          color: #8b5cf6;
          font-weight: 700;
          font-size: 16px;
          line-height: 1.2;
        }
        .acc[open] > summary::after {
          content: "−";
        }
        .acc[open] > summary > :first-child {
          margin-bottom: 6px;
        }
      `}</style>
    </>
  );
}
// Deployed: 08/16/2026 20:16:00

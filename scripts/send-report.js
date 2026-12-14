
const nodemailer = require('nodemailer');
const fs = require('fs');

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function collectTests(suites, rows = []) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const result = test.results?.[test.results.length - 1];
        if (!result) continue;

        rows.push({
          name: spec.title,
          file: spec.file || suite.file || '',
          status: result.status,
          duration: result.duration || 0,
          error: result.error?.message || ''
        });
      }
    }

    collectTests(suite.suites, rows);
  }

  return rows;
}

async function sendReport() {
  const jsonPath = 'test-results/results.json';
  const report = fs.existsSync(jsonPath)
    ? JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
    : null;

  const tests = report ? collectTests(report.suites) : [];

  const passed = tests.filter(t => t.status === 'passed').length;
  const failed = tests.filter(t => t.status === 'failed' ||
    t.status === 'timedOut').length;
  const skipped = tests.filter(t => t.status === 'skipped').length;

  const status = process.env.TEST_STATUS || 'unknown';
  const finalStatus = status.toLowerCase() === 'success'
    ? 'PASSED'
    : status.toLowerCase() === 'failure'
      ? 'FAILED'
      : 'UNKNOWN';

  const rows = tests.map(test => `
    <tr>
      <td>${escapeHtml(test.name)}</td>
      <td>${escapeHtml(test.file)}</td>
      <td>${escapeHtml(test.status.toUpperCase())}</td>
      <td>${(test.duration / 1000).toFixed(2)} sec</td>
    </tr>
    ${test.error ? `
    <tr>
      <td colspan="4" style="color:#b42318">
        ${escapeHtml(test.error)}
      </td>
    </tr>` : ''}
  `).join('');

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD
    }
  });

  await transporter.sendMail({
    from: process.env.MAIL_USERNAME,
    to: 'truptivishwakarma09@gmail.com',
    subject: `Playwright Execution Report - ${finalStatus}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:850px;margin:auto">
        <h2>Playwright Execution Report</h2>
        <h3>Execution Status: ${finalStatus}</h3>

        <table style="width:100%;text-align:center;border-collapse:collapse">
          <tr>
            <td style="padding:15px;background:#eee">
              <h2>${tests.length}</h2>Total
            </td>
            <td style="padding:15px;background:#e6f4ea">
              <h2>${passed}</h2>Passed
            </td>
            <td style="padding:15px;background:#fce8e6">
              <h2>${failed}</h2>Failed
            </td>
            <td style="padding:15px;background:#eee">
              <h2>${skipped}</h2>Skipped
            </td>
          </tr>
        </table>

        <h3>Test Details</h3>
        <table style="width:100%;border-collapse:collapse">
          <thead>
            <tr style="background:#eee">
              <th style="padding:10px">Test</th>
              <th style="padding:10px">File</th>
              <th style="padding:10px">Status</th>
              <th style="padding:10px">Duration</th>
            </tr>
          </thead>
          <tbody>${rows || '<tr><td colspan="4">No test details available.</td></tr>'}</tbody>
        </table>

        <p>Repository: ${escapeHtml(process.env.GITHUB_REPOSITORY || 'Local')}</p>
        <p>Workflow: ${escapeHtml(process.env.GITHUB_WORKFLOW || 'Local')}</p>
      </div>
    `
  });

  console.log('Playwright HTML email report sent!');
}

sendReport().catch(error => {
  console.error(error);
  process.exitCode = 1;
});


const nodemailer = require('nodemailer');

async function sendReport() {
  const status = process.env.TEST_STATUS === 'success'
    ? 'PASSED'
    : 'FAILED';

  const reportUrl = process.env.REPORT_URL;

  if (!reportUrl) {
    throw new Error('Playwright report URL is missing.');
  }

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
    subject: `Playwright Execution Report - ${status}`,

    text: `Playwright execution ${status}.
View HTML Report: ${reportUrl}`,

    html: `
      <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;">
        <h2 style="color:#333;">Playwright Execution Report</h2>

        <h3>Execution Status:
          <span style="color:${status === 'PASSED' ? 'green' : 'red'};">
            ${status}
          </span>
        </h3>

        <p>Your Playwright test execution is complete.</p>

        <table cellspacing="0" cellpadding="0">
          <tr>
            <td bgcolor="#2563eb" style="border-radius:5px;">
              <a href="${reportUrl}"
                 target="_blank"
                 style="display:inline-block;padding:14px 24px;
                 color:#ffffff;text-decoration:none;font-weight:bold;">
                View Playwright HTML Report
              </a>
            </td>
          </tr>
        </table>

        <p style="margin-top:25px;color:#666;font-size:12px;">
          Repository: ${process.env.GITHUB_REPOSITORY || ''}
        </p>
      </div>
    `
  });

  console.log('Playwright report email sent successfully.');
}

sendReport().catch(error => {
  console.error('Email error:', error);
  process.exitCode = 1;
});

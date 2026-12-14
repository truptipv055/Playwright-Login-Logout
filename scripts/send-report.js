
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
    html: `
      <h2>Playwright Execution Report</h2>
      <h3>Execution Status: ${status}</h3>
      <p>Your Playwright test execution is complete.</p>
      <p>
        <a href="${reportUrl}" target="_blank"
           style="background:#2563eb;color:white;
           padding:12px 20px;text-decoration:none;
           border-radius:5px;">
          View Playwright HTML Report
        </a>
      </p>
      <p>Repository: ${process.env.GITHUB_REPOSITORY || ''}</p>
    `
  });

  console.log('Report link emailed successfully.');
}

sendReport().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

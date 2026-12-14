
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

async function sendReport() {
  const status = process.env.TEST_STATUS || 'Unknown';

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD
    }
  });

  const reportPath = path.join(
    process.cwd(),
    'playwright-report.zip'
  );

  const attachments = [];

  if (fs.existsSync(reportPath)) {
    attachments.push({
      filename: 'playwright-report.zip',
      path: reportPath
    });
  }

  await transporter.sendMail({
    from: process.env.MAIL_USERNAME,
    to: 'truptivishwakarma09@gmail.com',
    subject: `Playwright Execution Report - ${status}`,
    text: `
Playwright execution completed.

Status: ${status}

Repository: ${process.env.GITHUB_REPOSITORY || 'Local'}
Workflow: ${process.env.GITHUB_WORKFLOW || 'Local'}
Run: ${process.env.GITHUB_RUN_NUMBER || 'Local'}

The Playwright HTML report is attached as a ZIP file.
    `,
    attachments
  });

  console.log('Execution report email sent successfully.');
}

sendReport().catch(error => {
  console.error('Failed to send execution email:', error);
  process.exitCode = 1;
});

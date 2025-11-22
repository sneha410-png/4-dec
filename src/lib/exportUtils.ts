/**
 * Utility functions for exporting data to various formats
 */

/**
 * Export data to CSV format
 */
export function exportToCSV(data: any[], filename: string, headers?: string[]) {
  if (data.length === 0) {
    throw new Error('No data to export');
  }

  // Get headers from first object if not provided
  const csvHeaders = headers || Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    csvHeaders.join(','),
    ...data.map(row => 
      csvHeaders.map(header => {
        const value = row[header];
        // Handle values that contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export data to Excel format (using CSV with .xlsx extension)
 * Note: This creates a CSV file but with .xlsx extension which Excel can open
 */
export function exportToExcel(data: any[], filename: string, headers?: string[]) {
  if (data.length === 0) {
    throw new Error('No data to export');
  }

  // Get headers from first object if not provided
  const csvHeaders = headers || Object.keys(data[0]);
  
  // Create CSV content with UTF-8 BOM for Excel compatibility
  const BOM = '\uFEFF';
  const csvContent = BOM + [
    csvHeaders.join(','),
    ...data.map(row => 
      csvHeaders.map(header => {
        const value = row[header];
        // Handle values that contain commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export content to PDF using browser print functionality
 */
export function exportToPDF(elementId: string, filename: string) {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Element not found');
  }

  // Create a new window with the content
  const printWindow = window.open('', '', 'height=600,width=800');
  if (!printWindow) {
    throw new Error('Could not open print window');
  }

  // Copy styles
  const styles = Array.from(document.styleSheets)
    .map(styleSheet => {
      try {
        return Array.from(styleSheet.cssRules)
          .map(rule => rule.cssText)
          .join('\n');
      } catch (e) {
        return '';
      }
    })
    .join('\n');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${filename}</title>
        <style>
          ${styles}
          @media print {
            body { margin: 0; padding: 20px; }
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body>
        ${element.innerHTML}
      </body>
    </html>
  `);

  printWindow.document.close();
  
  // Wait for content to load then print
  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }, 250);
}

/**
 * Generate PDF-friendly HTML content for performance data
 */
export function generatePerformancePDFContent(data: {
  studentName: string;
  stats: any;
  submissions: any[];
  quizzes: any[];
  codingSubmissions: any[];
}): string {
  const { studentName, stats, submissions, quizzes, codingSubmissions } = data;
  
  return `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
      <h1 style="text-align: center; color: #333; border-bottom: 2px solid #6366f1; padding-bottom: 10px;">
        Performance Report
      </h1>
      <p style="text-align: center; color: #666; margin-bottom: 30px;">
        Student: ${studentName} | Generated: ${new Date().toLocaleDateString()}
      </p>

      <h2 style="color: #6366f1; margin-top: 30px;">Overall Statistics</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 10px; border: 1px solid #ddd;"><strong>Assignments Submitted</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd;">${stats.submittedAssignments} / ${stats.totalAssignments}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd;"><strong>Average Grade</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd;">${stats.averageGrade.toFixed(2)}%</td>
        </tr>
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 10px; border: 1px solid #ddd;"><strong>Quizzes Attempted</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd;">${stats.attemptedQuizzes} / ${stats.totalQuizzes}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd;"><strong>Average Quiz Score</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd;">${stats.averageQuizScore.toFixed(2)}%</td>
        </tr>
        <tr style="background-color: #f3f4f6;">
          <td style="padding: 10px; border: 1px solid #ddd;"><strong>Coding Problems Solved</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd;">${stats.solvedProblems} / ${stats.totalCodingProblems}</td>
        </tr>
      </table>

      ${submissions.length > 0 ? `
        <h2 style="color: #6366f1; margin-top: 30px;">Recent Assignment Submissions</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
          <thead>
            <tr style="background-color: #6366f1; color: white;">
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Assignment</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Marks</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Date</th>
            </tr>
          </thead>
          <tbody>
            ${submissions.map((sub, idx) => `
              <tr style="${idx % 2 === 0 ? 'background-color: #f3f4f6;' : ''}">
                <td style="padding: 10px; border: 1px solid #ddd;">${sub.assignment?.title || 'N/A'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${sub.marks !== null ? sub.marks : 'Pending'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${new Date(sub.submitted_at).toLocaleDateString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}

      ${quizzes.length > 0 ? `
        <h2 style="color: #6366f1; margin-top: 30px;">Recent Quiz Attempts</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
          <thead>
            <tr style="background-color: #6366f1; color: white;">
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Quiz</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Score</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Date</th>
            </tr>
          </thead>
          <tbody>
            ${quizzes.map((quiz, idx) => `
              <tr style="${idx % 2 === 0 ? 'background-color: #f3f4f6;' : ''}">
                <td style="padding: 10px; border: 1px solid #ddd;">${quiz.quiz?.title || 'N/A'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${quiz.score} / ${quiz.total_questions}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${new Date(quiz.completed_at).toLocaleDateString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : ''}
    </div>
  `;
}

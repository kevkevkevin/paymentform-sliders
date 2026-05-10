import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function GET() {
  try {
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: privateKey,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ auth, version: 'v4' });
    
    // Read all rows from A to J
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'A:J',
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      return NextResponse.json({ success: true, data: [] }, { status: 200 });
    }

    // Assuming row 0 is the header: Date, Project, Supplier, Amount, Bank, IBAN, Account Name, Requester, Comment, Status
    // We start from row 1 to get the data
    const data = rows.slice(1).map((row, index) => {
      // Map row array to an object
      const statusValue = row[9] || 'Pending';
      let statusColor = '#FFA500'; // Default Orange
      if (statusValue.toLowerCase().includes('paid')) statusColor = '#008000';
      if (statusValue.toLowerCase().includes('review')) statusColor = '#3B82F6';

      return {
        id: `row-${index}`,
        date: row[0] || '',
        project: row[1] || '',
        supplier: row[2] || '',
        amount: row[3] || '',
        bank: row[4] || '',
        iban: row[5] || '',
        accountName: row[6] || '',
        requester: row[7] || '',
        comment: row[8] || '',
        status: statusValue,
        statusColor: statusColor
      };
    });

    // Reverse data so newest submissions (at bottom of sheet) appear at the top
    return NextResponse.json({ success: true, data: data.reverse() }, { status: 200 });

  } catch (error: any) {
    console.error('Failed to read from Google Sheets:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

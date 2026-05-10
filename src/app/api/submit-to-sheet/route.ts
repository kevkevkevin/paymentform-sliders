import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { date, project, supplier, amount, bank, iban, accountName, requester, comment, status } = body;

    // Format the private key from .env.local to handle newline characters properly
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    // Authenticate with the Service Account
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: privateKey,
      },
      scopes: [
        'https://www.googleapis.com/auth/drive',
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/spreadsheets',
      ],
    });

    const sheets = google.sheets({ auth, version: 'v4' });
    
    // Attempt to append data to the first sheet dynamically by not specifying a sheet name
    // A1:A specifies we want to start finding the next empty row starting from column A
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: 'A1:A',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [
          [
            date,
            project,
            supplier,
            amount,
            bank,
            iban,
            accountName,
            requester,
            comment,
            status
          ],
        ],
      },
    });

    return NextResponse.json({ success: true, data: response.data }, { status: 200 });
  } catch (error: any) {
    console.error('Failed to append to Google Sheets:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

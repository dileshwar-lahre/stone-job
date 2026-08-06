import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import path from 'path';

export async function GET(req) {
  const runnerPath = path.join(process.cwd(), 'scrapers', 'main_runner.py');

  // Background Async Call (User ka page instant load hoga)
  exec(`python "${runnerPath}"`, (err, stdout, stderr) => {
    if (err) {
      console.error("⚠️ Pipeline Execution Notice:", err);
    } else {
      console.log("✅ Daily Priority Lead Pipeline Output:\n", stdout);
    }
  });

  return NextResponse.json({
    success: true,
    message: "Stonenox Priority Lead Engine Checked/Triggered in Background!"
  });
}
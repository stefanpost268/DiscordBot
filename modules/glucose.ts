import * as mysql from 'mysql';
import * as dotenv from 'dotenv';

dotenv.config();

type GlucoseRecord = {
    id: number;
    'mmol/l': number;
    'mg/dl': number;
    time: Date;
};

const ICON = {
  green: 'https://static.vecteezy.com/system/resources/thumbnails/009/341/122/small_2x/tick-icon-symbol-sign-design-free-png.png',
  yellow: 'https://static.vecteezy.com/system/resources/previews/012/042/301/non_2x/warning-sign-icon-transparent-background-free-png.png',
  red: 'https://static.vecteezy.com/system/resources/thumbnails/012/042/292/small/warning-sign-icon-transparent-background-free-png.png',
}

export async function GlucoseDialog(message: any, user: any) {
  if(user.id !== process.env.CAN_SEE_GLUCOSE) { message.reply('You are not allowed to see this information.'); return; }
  const glucose: GlucoseRecord | null = await getGlucose();
  if (glucose === null) { message.reply('No glucose records found.'); return; }

  const glucoseLevel = glucose['mmol/l'];
  const icon = glucoseLevel < 4.0 ? ICON.red : glucoseLevel > 10.0 && glucoseLevel < 15.0 ? ICON.yellow : glucoseLevel >= 15.0 ? ICON.red : ICON.green;

  const messageText : string = MessageFormat(glucoseLevel, 3.6);

  const embed = {
    color: 0x0099ff,
    author: {
      name: 'Glucose Level',
    },
    description: messageText.split('</br>').join('\n'),
    thumbnail: {
      url: icon
    },
    timestamp: glucose['time']
  };
  
  message.reply({embeds: [embed]});
}

function CalculateRequiredInsulin(glucose: number, sensitivity: number) {
  const targetGlucose = 6;
  const glucoseDifference = glucose - targetGlucose;
  const insulinUnits = glucoseDifference / sensitivity;
  return Math.round(insulinUnits * 100) / 100;
}

function MessageFormat(glucose: number, sensitivity: number) {
  let message = `Your glucose level is ${glucose} mmol/L. </br></br>`;

  if (glucose < 4.0) {
    message += 'WARNING: Your glucose level is low. </br> Please increase your glucose intake.';
  } else if (glucose > 10.0 && glucose < 13.0) {
    const insulin = CalculateRequiredInsulin(glucose, sensitivity);
    message += `NOTICE: Your glucose levels are above normal. </br> Please correct your glucose. </br></br> I advice ${insulin} units of insulin.`;
  } else if (glucose >= 13.0) {
    const insulin = CalculateRequiredInsulin(glucose, sensitivity);
    message += `WARNING: Your glucose level is high. </br> Please correct your glucose intake. </br></br> I advice ${insulin} units of insulin.`;
  } else {
    message += 'Your glucose levels are within the normal range.';
  }

  return message;
}

function getGlucose(): Promise<GlucoseRecord | null> {
  return new Promise<GlucoseRecord | null>((resolve, reject) => {
    const connection = mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    connection.connect((error : string) => {
      if (error) {
        console.error('Error connecting to database:', error);
        reject(error);
        return;
      }

      const query = `
        SELECT *
        FROM glucose
        ORDER BY time DESC
        LIMIT 1
      `;

      connection.query(query, (error : string, results: GlucoseRecord[]) => {
        if (error) {
          console.error('Error executing query:', error);
          reject(error);
          return;
        }

        if (results.length === 0) {
          console.warn('No glucose records found.');
          resolve(null);
          return;
        }

        const record = results[0];
        resolve(record);
      });

      connection.end();
    });
  });
}

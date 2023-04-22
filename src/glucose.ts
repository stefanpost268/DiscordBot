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

export async function GlucoseDialog(message: any, user: any, trans: (key: string) => string) {
  if (null || user.id !== process.env.CAN_SEE_GLUCOSE) { message.reply(trans('server:not-permitted')); return; }

  getGlucose(trans)
  .then((glucose: GlucoseRecord) => {
    const glucoseLevel = glucose['mmol/l'];
    const icon = glucoseLevel < 4.0 ? ICON.red : glucoseLevel > 10.0 && glucoseLevel < 15.0 ? ICON.yellow : glucoseLevel >= 15.0 ? ICON.red : ICON.green;

    const messageText : string = MessageFormat(glucoseLevel, 3.6, trans);

    const embed = {
      color: 0x0099ff,
      author: {
        name: trans('glucose:card-title'),
      },
      description: messageText.split('</br>').join('\n'),
      thumbnail: {
        url: icon
      },
      timestamp: glucose['time']
    };
    
    message.reply({embeds: [embed]});
  })
  .catch((error: string) => {
    message.reply(error);
  });
}

function CalculateRequiredInsulin(glucose: number, sensitivity: number) {
  const targetGlucose = 6;
  const glucoseDifference = glucose - targetGlucose;
  const insulinUnits = glucoseDifference / sensitivity;
  return Math.round(insulinUnits * 100) / 100;
}

function MessageFormat(glucose: number, sensitivity: number, trans: (key: string) => string) {
  let message = trans('glucose:glucose-level').replace(':glucose', glucose.toString()) + '</br></br>';

  if (glucose < 4.0) {
    message += trans("glucose:glucose-low");
  } else if (glucose > 10.0 && glucose < 13.0) {
    const insulin = CalculateRequiredInsulin(glucose, sensitivity).toString();
    message += trans("glucose:glucose-elevated").replace(':insulin', insulin);
  } else if (glucose >= 13.0) {
    const insulin = CalculateRequiredInsulin(glucose, sensitivity);
    message += trans('glucose:glucose-high').replace(':insulin', insulin.toString());
  } else {
    message += trans('glucose:glucose-normal');
  }

  return message;
}

function getGlucose(trans: (key: string) => string): Promise<GlucoseRecord> {
  return new Promise<GlucoseRecord>((resolve, reject) => {
      const connection = mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
      });
  
      connection.connect((error: string) => {
        if (error) {
          reject(trans("server:db-connect-error"));
          return;
        }
  
        const query = `
          SELECT *
          FROM glucose
          ORDER BY time DESC
          LIMIT 1
        `;
  
        connection.query(query, (error: string, results: GlucoseRecord[]) => {
          if (error) {
            connection.end(); // close the connection
            reject("server:db-query-error")
            return;
          }
  
          if (results.length === 0) {
            reject(trans("glucose:no-glucose-found"));
            return;
          }

          const record = results[0];
          resolve(record);
        });
  
        connection.end(); // close the connection
      });
  });
}


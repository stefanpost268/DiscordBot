import * as mysql from 'mysql';
import * as dotenv from 'dotenv';

dotenv.config();

export type GlucoseRecord = {
  id: number;
  'mmol/l': number;
  'mg/dl': number;
  time: Date;
};

function CalculateRequiredInsulin(glucose: number, sensitivity: number) {
  const targetGlucose = 6;
  const glucoseDifference = glucose - targetGlucose;
  const insulinUnits = glucoseDifference / sensitivity;
  return Math.round(insulinUnits * 100) / 100;
}

export function MessageFormat(glucose: number, sensitivity: number, trans: (key: string) => string) {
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

export function getGlucose(trans: (key: string) => string): Promise<GlucoseRecord> {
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
            connection.end();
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
  
        connection.end();
      });
  });
}


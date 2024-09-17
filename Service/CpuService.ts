export default class CpuService {
    
    /**
     * Return the average load times for 1 minute, 5 minutes, and 15 minutes.
     */
    static getCpuLoad(): LoadAverageInfo {
      const loadAvg = require('os').loadavg();
      const [load1, load5, load15] = loadAvg;
      
      return {
        load1: load1.toFixed(2),
        load5: load5.toFixed(2),
        load15: load15.toFixed(2),
      };
    }   
    
    /**
     * Return a moore friendly cpu model name.
     */
    static getCpuModelName(manufactorer: string, fullCpuModel: string): string {
      switch(manufactorer) {
        case "intel": return fullCpuModel.replace(/\s@.*$/i, '').replace(/(Intel\(R\)\sCore\(TM\))\s*/i, '');
        default: return fullCpuModel.replace(/\s@.*$/i, '');
      }
    }

    /**
     * Return a list of cpu cores.
     */
    static getCpuCores(): CpuCoreInfo[] {
        return require('os').cpus();
    }

    /**
     * Return the manufacturer name of a cpu 
     */
    static getManufacturerName(fullCpuModel: string): string {
        if(/intel/i.test(fullCpuModel)) {
            return "intel";
        } 
        else if(/amd/i.test(fullCpuModel)) {
            return "amd";
        }

        return "unknown";
    }

    /**
     * Return a image url of a manufacturers cpu logo
     */
    static getManuFacturerLogo(manufacturer: string): string {
        switch(manufacturer) {
            case "intel": return "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Intel_Inside_Logo_%282020%29.svg/1200px-Intel_Inside_Logo_%282020%29.svg.png";
            case "amd": return "https://seeklogo.com/images/A/amd-logo-59E15B5EB9-seeklogo.com.png"
            default: return "https://cdn.pixabay.com/photo/2017/02/27/18/23/cpu-2103856_1280.png"
        }
    }

    /**
     * Return the color of a manufactorer.
     */
    static getManuFacturerColor(manufacturer: string) {
        switch(manufacturer) {
          case "intel": return 0x0071C5;
          case "amd": return 0xFF0000;
          default: return 0x3498db;
        }
      }
}

interface CpuCoreInfo {
    model: string;
    speed: number;
    times: {
        user: number;
        nice: number;
        sys: number;
        idle: number;
        irq: number;
    };
}

type LoadAverageInfo = {
  load1: number;
  load5: number;
  load15: number;
};
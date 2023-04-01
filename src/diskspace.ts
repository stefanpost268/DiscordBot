
export async function StorageDialog(message:any, EmbedBuilder:any) {
    const disks = await GetStorage(message, 'auto') // get storage & automatic format disk size.
    const disk_names = Object.keys(disks)
    const embet_disk = [];
    for(var i=0; i < disk_names.length; i++) {
        const disk = disks[disk_names[i]]
        embet_disk.push({
            name:'Disk '+disk_names[i],
            value:'Size: '+disk.size+'\nFree: '+disk.free,
            inline: true
        })
    }
    const Embed = {
        color: 6111187,
        title: 'Server Storage',
        fields: embet_disk,
        thumbnail: {
            url: 'https://static.wikia.nocookie.net/ipod/images/0/08/Macintosh_HD.png/revision/latest/scale-to-width-down/1000?cb=20200731072939',
        },
        timestamp: new Date().toISOString()
    };
    message.reply({embeds: [Embed]})
}

/**
 *  Function will get storage info from selected env.StorageDisks options.
 * @param message Object --> returns message to user.
 * @param binaire String --> Formats disk size from bytes to selected option.
 * @returns 
 */
export async function GetStorage(message:any, binaire: string) {
    const diskspace = require('check-disk-space').default
    
    // Selected drives in environment.
    let drives: Array<string> = [];
    if(process.env.StorageDisks !== undefined) {
        drives = process.env.StorageDisks.split("|")
    }

    if(drives.length < 1) { // check if drive specified in env.
        message.reply({content:'No drives specified, Please enter drives in env.'}); return false
    }

    // get disk info
    let list: any = {}
    for(let i=0; i < drives.length; i++) {
        const disk = diskspace(drives[i])
        .then((diskspace : any) => {
            if(isNaN(diskspace.size)) { // storage drive not found.
                message.reply({content:'Drive: ('+drives[i]+') not found, please change correct drives in env.'}); return false
            }
            return diskspace
        })
        
        list[drives[i]] = await disk // add to disk list
        list[drives[i]].free = BinairFormat(list[drives[i]].free, binaire)
        list[drives[i]].size = BinairFormat(list[drives[i]].size, binaire)
        delete list[drives[i]].diskPath // remove disk path
    }
    return list
}

/**
 * Function will format the disk space from bytes to selected format.
 * @param byte Integer --> Disk size in bytes.
 * @param binaire String --> Formats disk size from bytes to selected option.
 * @returns 
 */
function BinairFormat(byte: any, binaire: string) {
    const units = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    let b = 0;
    if(binaire === 'auto') { // auto format size
        let l = 0, n = parseInt(byte, 10) || 0;
            while(n >= 1024 && ++l){
                n = n/1024;
            }
        return(n.toFixed(n < 10 && l > 0 ? 1 : 0) + ' ' + units[l]);
    }

    // check what format you want and return key value;
    for(var i=0; i < units.length; i++) {
        if(units[i] === binaire) {b = i;}
    }

    // shrink data size from bytes to selected format.
    let l = 0, n = parseInt(byte, 10) || 0;
    while(l !== b){
        n = n/1024
        l++
    }
    return(n.toFixed(n < 10 && l > 0 ? 1 : 0) + ' ' + units[l])
}
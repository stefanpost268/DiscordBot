import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import { trans } from '../src/utils/Language';
import { GetStorage } from '../src/diskspace';


module.exports = {
    data: async () => {
        const desc = await trans("commands:storage");
        return new SlashCommandBuilder()
        .setName("storage")
        .setDescription(desc)
      },
	async execute(interaction: ChatInputCommandInteraction) {

        interaction.deferReply({ephemeral: true});

        const disks = await GetStorage(interaction, trans, 'auto') // get storage & automatic format disk size.
        if(disks === false) { return }

        const disk_names = Object.keys(disks)
        const embet_disk: { name: string; value: string; inline: boolean }[] = [];
        
        for(var i=0; i < disk_names.length; i++) {
            const disk = disks[disk_names[i]]
            const disk_size = trans('storage:size').replace(':amount', disk.size)
            const disk_free = trans('storage:free').replace(':amount', disk.free)

            embet_disk.push({
                name: trans('storage:disk').replace(':name', disk_names[i]),
                value: disk_size+'\n'+disk_free,
                inline: true
            })
        }

        const Embed = {
            color: 6111187,
            title: trans('storage:card-title'),
            fields: embet_disk,
            thumbnail: {
                url: 'https://static.wikia.nocookie.net/ipod/images/0/08/Macintosh_HD.png/revision/latest/scale-to-width-down/1000?cb=20200731072939',
            },
            timestamp: new Date().toISOString()
        };
        
        interaction.editReply({embeds: [Embed]})
	},
};

import { User as DiscordUser } from "discord.js";
import { Prisma, PrismaClient, user } from "@prisma/client";
import fs from "fs";

const prisma = new PrismaClient();

export default class UserService {
  /**
   * Get the user or create a new one if not found.
   */
  static async getUserOrCreate(user: DiscordUser): Promise<user> {
    try {
      return await UserService.getUser(user);
    } catch (error: unknown) {
      if(error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
            const newUser = await UserService.createNewUser(user);
            await UserService.sendEulaToUser(user);
            return newUser;
        }
      }
      
      throw error;
    }
  }

  /**
   * Create a new user.
   */
  static createNewUser(user: DiscordUser): Promise<user> {
    return prisma.user.create({
      data: {
        id: user.id,
        username: user.username,
      },
    });
  }

  /**
   * Get the user.
   */
  static getUser(user: DiscordUser): Promise<user> {
    return prisma.user.findFirstOrThrow({
      where: {
        id: user.id,
      },
    });
  }

   /**
   * Send the EULA from a markdown file to the user.
   */
   static async sendEulaToUser(user: DiscordUser) {
    try {
      const eulaContent = fs.readFileSync("eula.md", 'utf8');
      await user.send(`${eulaContent}`);
    } catch (error) {
      console.error("Error sending EULA to user:", error);
    }
  }
}

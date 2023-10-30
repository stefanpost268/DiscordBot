import Lang from 'i18next';
import Backend from 'i18next-fs-backend';	
const { readdirSync, lstatSync } = require('fs')
const { join } = require('path')

export interface LangInt { (key: string): string }

export function initLang() {
    Lang.use(Backend)
    .init({
        debug: false,
        lng: process.env.LANGUAGE,
        fallbackLng: process.env.FALLBACK_LANG,
        preload: readdirSync(join(__dirname, '../../Lang')).filter((fileName: string) => {
            const joinedPath = join(join(__dirname, '../../Lang'), fileName)
            const isDirectory = lstatSync(joinedPath).isDirectory()
            return isDirectory
        }),
        ns: getTranslationNames(),
        defaultNS: 'server',
        backend: {
            loadPath: join(__dirname, '../../Lang', '{{lng}}', '{{ns}}.json')
        }
    });
}

/** Returns the translation of the given key.
 * @param key: string
 * @returns string
*/ 
export function trans(key: string): string {
    return Lang.t(key);
}

/**
 * Set Language for user.
 */
export function setLang(key: string): void {
    Lang.changeLanguage(key)
}

/**
 * Return a array with all the translation file names.
 * @returns string[]
 */
function getTranslationNames(): string[] {
    return readdirSync(join(__dirname, '../../Lang', process.env.FALLBACK_LANG))
        .filter((fileName: string) => {
            return fileName.endsWith('.json')
        })
        .map((fileName: string) => {
            return fileName.replace('.json', '')
        })
}
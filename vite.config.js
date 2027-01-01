import {defineConfig} from 'vite'
import {solidStart} from '@solidjs/start/config'
import {nitro} from 'nitro/vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({plugins:[solidStart(),tailwindcss(),nitro()],server:{port:3000,strictPort:true}})

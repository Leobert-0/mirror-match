import { classicPort } from '../src/network/classic.ts'
import { listenClassic } from './host.ts'

await listenClassic(classicPort)
console.log(`Classic rooms listening on 127.0.0.1:${classicPort}`)

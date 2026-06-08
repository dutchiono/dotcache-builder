import 'dotenv/config'
import { createTelegramBot } from './bot/telegram.js'
import { OpenCodeClient } from './opencode/client.js'
import { PipelineOrchestrator } from './pipeline/orchestrator.js'

const BOT_TOKEN = process.env.BOT_TOKEN?.trim() ?? ''
if (!BOT_TOKEN) {
  console.error('❌ BOT_TOKEN is required (@dotCache_builder_bot from @BotFather)')
  process.exit(1)
}

const OPENCODE_SERVER_URL = process.env.OPENCODE_SERVER_URL || 'http://127.0.0.1:4096'
const OPENCODE_SERVER_PASSWORD = process.env.OPENCODE_SERVER_PASSWORD || ''
const APP_URL = process.env.APP_URL || 'https://builder.dotcache.bushleague.xyz'

console.log(`╔══════════════════════════════════════════╗`)
console.log(`║   dotcache-builder (v2 experiment)       ║`)
console.log(`║   Interactive Telegram bot factory       ║`)
console.log(`╠══════════════════════════════════════════╣`)
console.log(`║  Site:     ${APP_URL.padEnd(27)}║`)
console.log(`║  OpenCode: ${OPENCODE_SERVER_URL.padEnd(27)}║`)
console.log(`║  Convex:   ${(process.env.CONVEX_URL || process.env.VITE_CONVEX_URL || 'off').slice(0, 27).padEnd(27)}║`)
console.log(`╚══════════════════════════════════════════╝`)

const oc = new OpenCodeClient({
  baseUrl: OPENCODE_SERVER_URL,
  password: OPENCODE_SERVER_PASSWORD,
  providerId: process.env.PROVIDER_ID,
  modelId: process.env.MODEL_ID,
})

let orchestratorInstance: PipelineOrchestrator | null = null

function getOrchestrator(): PipelineOrchestrator {
  if (!orchestratorInstance) {
    orchestratorInstance = new PipelineOrchestrator(oc)
  }
  return orchestratorInstance
}

function getOC(): OpenCodeClient {
  return oc
}

async function main() {
  const health = await oc.healthCheck()
  if (!health) {
    console.warn(`⚠️  OpenCode not reachable at ${OPENCODE_SERVER_URL}`)
    console.warn('   Start: opencode serve --port 4096')
  } else {
    console.log(`✅ OpenCode connected`)
    const agents = await oc.listAgents()
    const provider = process.env.PROVIDER_ID ?? 'opencode'
    const model = process.env.MODEL_ID ?? 'mimo-v2.5-free'
    console.log(`   Model: ${provider}/${model}`)
    console.log(`   Agents: ${agents.length}`)
  }

  const telegram = createTelegramBot(BOT_TOKEN, getOrchestrator, getOC)
  await telegram.launch()
  console.log(`✅ dotcache-builder Telegram is running`)

  const shutdown = async () => {
    console.log('\nShutting down...')
    telegram.stop('shutdown')
    process.exit(0)
  }

  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

main().catch((err) => {
  console.error('Fatal error:', err)
  process.exit(1)
})

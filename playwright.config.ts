import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '.env.local') })
dotenv.config({ path: path.resolve(__dirname, '.env') })

export default defineConfig({
  // Diretório onde os testes estão localizados
  testDir: './tests',

  // Screenshots e vídeo em caso de falha
  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'on',
    video: 'retain-on-failure',
    // Aguarda até 10s para ações de UI (Stripe pode ser lento)
    actionTimeout: 10_000,
  },

  // Tempo máximo por teste (checkout Stripe pode ser demorado)
  timeout: 120_000,

  // Reportar com mais detalhe
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],

  // Não tenta repetir em caso de falha — queremos saber o ponto exato de falha
  retries: 0,

  // Apenas Chromium (mais estável para interações com Stripe)
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Inicia o servidor de dev automaticamente antes dos testes
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
})

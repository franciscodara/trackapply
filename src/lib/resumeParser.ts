/**
 * resumeParser.ts
 * Extrai texto bruto de arquivos de currículo (PDF, DOC, DOCX) inteiramente
 * no lado do client — nenhum dado é enviado ao servidor.
 */

/**
 * Extrai texto de um arquivo de currículo.
 * Suporta: .pdf, .doc, .docx
 * Lança erro com mensagem amigável para tipos não suportados.
 */
export async function extractTextFromResume(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase()

  if (ext === 'pdf') {
    return extractFromPdf(file)
  } else if (ext === 'doc' || ext === 'docx') {
    return extractFromDocx(file)
  } else {
    throw new Error(
      'Formato não suportado. Por favor, envie um arquivo .pdf, .doc ou .docx.'
    )
  }
}

async function extractFromPdf(file: File): Promise<string> {
  // Importação dinâmica para evitar aumentar o bundle inicial
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')

  // Usa o worker do próprio pacote instalado via Vite ?url import
  // Garante que versão da API e do worker sempre coincidam (sem depender de CDN externo)
  const { default: workerSrc } = await import(
    'pdfjs-dist/build/pdf.worker.min.mjs?url'
  )
  GlobalWorkerOptions.workerSrc = workerSrc

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await getDocument({ data: arrayBuffer }).promise

  const textParts: string[] = []

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()
    const pageText = textContent.items
      .map((item: any) => ('str' in item ? item.str : ''))
      .join(' ')
    textParts.push(pageText)
  }

  return textParts.join('\n')
}

async function extractFromDocx(file: File): Promise<string> {
  const mammoth = await import('mammoth')
  const arrayBuffer = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer })
  return result.value
}

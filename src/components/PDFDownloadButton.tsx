'use client'

import dynamic from 'next/dynamic'
import { Download } from 'lucide-react'
import type { ReactElement, ComponentType } from 'react'

// Dynamically import PDFDownloadLink to avoid SSR issues
const PDFDownloadLink = dynamic(
    () => import('@react-pdf/renderer').then((mod: any) => mod.PDFDownloadLink),
    {
        ssr: false,
        loading: () => (
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg opacity-50">
                <Download size={18} /> Loading...
            </button>
        )
    }
) as ComponentType<any>

interface PDFDownloadButtonProps {
    document: ReactElement
    fileName: string
}

export default function PDFDownloadButton({ document, fileName }: PDFDownloadButtonProps) {
    return (
        <PDFDownloadLink
            document={document}
            fileName={fileName}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all shadow-md"
        >
            {({ loading }: any) => (
                <>
                    <Download size={18} /> {loading ? 'Preparing...' : 'Download PDF'}
                </>
            )}
        </PDFDownloadLink>
    )
}

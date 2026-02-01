'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Save, Send, Download, Image as ImageIcon, Upload } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { pdf } from '@react-pdf/renderer'
import { InvoicePDF } from './InvoicePDF'
import PDFDownloadButton from './PDFDownloadButton'
import { saveInvoice } from '@/app/actions/invoice'
import { getSettings, saveSettings } from '@/app/actions/settings'

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

interface LineItem {
    id: string
    description: string
    quantity: number
    unitPrice: number
    total: number
}

export default function InvoiceForm() {
    const [purpose, setPurpose] = useState('')
    const [clientName, setClientName] = useState('')
    const [clientAddress, setClientAddress] = useState('')
    const [clientPhone, setClientPhone] = useState('')
    const [companyLogo, setCompanyLogo] = useState<string | null>(null)
    const [items, setItems] = useState<LineItem[]>([
        { id: '1', description: 'Service or Product Description', quantity: 1, unitPrice: 0, total: 0 }
    ])
    const [grandTotal, setGrandTotal] = useState(0)
    const [isSaving, setIsSaving] = useState(false)
    const [isMounted, setIsMounted] = useState(false)
    const [bankInfo, setBankInfo] = useState<{ bankName: string, accountName: string, accountNumber: string, branch?: string } | null>(null)

    useEffect(() => {
        setIsMounted(true)
        const fetchSettings = async () => {
            const settings = await getSettings()
            if (settings?.companyLogo) {
                setCompanyLogo(settings.companyLogo)
            } else {
                // Set default Jelogi logo if no custom logo is uploaded
                setCompanyLogo('/jelogi logo.jpeg')
            }
            if (settings) {
                setBankInfo({
                    bankName: settings.bankName || 'Access Bank',
                    accountName: settings.accountName || 'Jelogi',
                    accountNumber: settings.accountNumber || '153030202157',
                    branch: settings.branch || undefined
                })
            }
        }
        fetchSettings()
    }, [])

    useEffect(() => {
        const total = items.reduce((sum, item) => sum + item.total, 0)
        setGrandTotal(total)
    }, [items])

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onloadend = async () => {
            const base64String = reader.result as string
            setCompanyLogo(base64String)
            try {
                await saveSettings({ companyLogo: base64String })
            } catch (error) {
                console.error('Failed to save logo:', error)
                alert('Failed to persist logo in database')
            }
        }
        reader.readAsDataURL(file)
    }

    const handleSave = async (status: 'DRAFT' | 'FINAL') => {
        setIsSaving(true)
        try {
            const savedInvoice = await saveInvoice({
                purpose,
                clientName,
                clientAddress,
                clientPhone,
                items,
                status
            })

            if (status === 'FINAL') {
                const doc = <InvoicePDF data={{
                    ...invoiceData,
                    invoiceId: savedInvoice.invoiceId
                }} />
                const blob = await pdf(doc).toBlob()
                const url = URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                link.download = `${savedInvoice.invoiceId.replace(/\//g, '_')}_${clientName || 'Client'}.pdf`
                document.body.appendChild(link)
                link.click()
                document.body.removeChild(link)
                URL.revokeObjectURL(url)
            }

            alert(`Invoice saved as ${status}${status === 'FINAL' ? '. Your PDF download has started.' : ''}`)
        } catch (error) {
            console.error('Failed to save invoice:', error)
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
            alert(`Failed to save invoice: ${errorMessage}`)
        } finally {
            setIsSaving(false)
        }
    }

    const invoiceData = {
        invoiceId: 'TEMP-' + Date.now().toString().slice(-6),
        issueDate: new Date(),
        purpose,
        client: { name: clientName, address: clientAddress, phone: clientPhone },
        items,
        grandTotal,
        logo: companyLogo,
        bankInfo: bankInfo || undefined
    }

    const addItem = () => {
        const newItem: LineItem = {
            id: Math.random().toString(36).substr(2, 9),
            description: '',
            quantity: 1,
            unitPrice: 0,
            total: 0
        }
        setItems([...items, newItem])
    }

    const removeItem = (id: string) => {
        setItems(items.filter(item => item.id !== id))
    }

    const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
        setItems(items.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value }
                if (field === 'quantity' || field === 'unitPrice') {
                    updatedItem.total = Number(updatedItem.quantity) * Number(updatedItem.unitPrice)
                }
                return updatedItem
            }
            return item
        }))
    }

    return (
        <div className="max-w-5xl mx-auto p-8">
            <header className="flex flex-wrap justify-between items-center gap-6 mb-12">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Create Invoice</h1>
                    <p className="text-slate-500">Generate professional technical quotes</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => handleSave('DRAFT')}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all disabled:opacity-50"
                    >
                        <Save size={18} /> {isSaving ? 'Saving...' : 'Save Draft'}
                    </button>

                    <PDFDownloadButton
                        document={<InvoicePDF data={invoiceData} />}
                        fileName={`Invoice_${clientName || 'Draft'}.pdf`}
                    />

                    <button
                        onClick={() => handleSave('FINAL')}
                        disabled={isSaving}
                        className="btn-primary flex items-center gap-2 disabled:opacity-50"
                    >
                        <Send size={18} /> Finalize & Issue
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 mb-8 md:mb-12">
                <section className="glass-card p-4 sm:p-6 rounded-xl sm:rounded-2xl">
                    <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-slate-800">Company Profile</h2>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg sm:rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 flex-shrink-0">
                            {companyLogo ? (
                                <img src={companyLogo} alt="Logo" className="w-full h-full object-contain" />
                            ) : (
                                <ImageIcon size={32} className="text-slate-300" />
                            )}
                        </div>
                        <div className="flex-1 w-full">
                            <label className="block text-xs sm:text-sm font-medium text-slate-600 mb-2">Company Logo</label>
                            <label className="flex items-center gap-2 cursor-pointer btn-primary w-full sm:w-fit justify-center text-xs sm:text-sm px-3 sm:px-4 py-2">
                                <Upload size={14} className="sm:w-4 sm:h-4" />
                                {companyLogo ? 'Change Logo' : 'Upload Logo'}
                                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                            </label>
                            <p className="text-xs text-slate-400 mt-2">Shared across all invoices</p>
                        </div>
                    </div>
                </section>

                <section className="glass-card p-4 sm:p-6 rounded-xl sm:rounded-2xl">
                    <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-slate-800">Project Context</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-slate-600 mb-1">Purpose / Reference</label>
                            <input
                                type="text"
                                className="input-field text-sm sm:text-base"
                                placeholder="e.g. 10KW Solar Installation"
                                value={purpose}
                                onChange={(e) => setPurpose(e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                <section className="glass-card p-4 sm:p-6 rounded-xl sm:rounded-2xl lg:col-span-2">
                    <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-slate-800">Client Details</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-slate-600 mb-1">Client Name</label>
                            <input
                                type="text"
                                className="input-field text-sm sm:text-base"
                                placeholder="Enter client name"
                                value={clientName}
                                onChange={(e) => setClientName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-slate-600 mb-1">City / Address</label>
                            <input
                                type="text"
                                className="input-field text-sm sm:text-base"
                                placeholder="Enter city or address"
                                value={clientAddress}
                                onChange={(e) => setClientAddress(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-slate-600 mb-1">Phone Number</label>
                            <input
                                type="tel"
                                className="input-field text-sm sm:text-base"
                                placeholder="e.g. +1 (555) 000-0000"
                                value={clientPhone}
                                onChange={(e) => setClientPhone(e.target.value)}
                            />
                        </div>
                    </div>
                </section>
            </div>

            <section className="glass-card p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl overflow-hidden">
                <h2 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6 text-slate-800">Line Items</h2>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                    <table className="w-full text-left min-w-[640px]">
                        <thead>
                            <tr className="border-b border-slate-100 text-slate-400 text-xs sm:text-sm uppercase tracking-wider">
                                <th className="pb-3 sm:pb-4 pl-4 sm:pl-0 font-medium">Description</th>
                                <th className="pb-3 sm:pb-4 font-medium w-20 sm:w-24">Qty</th>
                                <th className="pb-3 sm:pb-4 font-medium w-28 sm:w-40">Unit Price</th>
                                <th className="pb-3 sm:pb-4 font-medium w-28 sm:w-40">Total</th>
                                <th className="pb-3 sm:pb-4 pr-4 sm:pr-0 w-10 sm:w-12"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {items.map((item) => (
                                <tr key={item.id} className="group">
                                    <td className="py-3 sm:py-4 pr-2 sm:pr-4 pl-4 sm:pl-0">
                                        <input
                                            type="text"
                                            className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm sm:text-base text-slate-700 placeholder:text-slate-300"
                                            placeholder="Enter item..."
                                            value={item.description}
                                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                        />
                                    </td>
                                    <td className="py-3 sm:py-4 pr-2 sm:pr-4">
                                        <input
                                            type="number"
                                            inputMode="numeric"
                                            className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm sm:text-base text-slate-700"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                                        />
                                    </td>
                                    <td className="py-3 sm:py-4 pr-2 sm:pr-4 font-mono">
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            className="w-full bg-transparent border-none focus:ring-0 p-0 text-sm sm:text-base text-slate-700"
                                            value={item.unitPrice}
                                            onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                                        />
                                    </td>
                                    <td className="py-3 sm:py-4 pr-2 sm:pr-4 font-semibold text-slate-900 font-mono text-sm sm:text-base">
                                        {item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="py-3 sm:py-4 text-right pr-4 sm:pr-0">
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-slate-300 hover:text-red-500 transition-colors p-2 -m-2"
                                            aria-label="Remove item"
                                        >
                                            <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <button
                    onClick={addItem}
                    className="mt-4 sm:mt-6 flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition-colors text-sm sm:text-base px-4 sm:px-0"
                >
                    <Plus size={18} className="sm:w-5 sm:h-5" /> Add Line Item
                </button>

                <div className="mt-8 sm:mt-12 flex justify-end border-t border-slate-100 pt-6 sm:pt-8">
                    <div className="w-full sm:w-72 md:w-80 space-y-2 sm:space-y-3 px-4 sm:px-0">
                        <div className="flex justify-between text-sm sm:text-base text-slate-500">
                            <span>Subtotal</span>
                            <span className="font-mono">{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-lg sm:text-xl font-bold text-slate-900">
                            <span>Grand Total</span>
                            <span className="font-mono text-blue-600">{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

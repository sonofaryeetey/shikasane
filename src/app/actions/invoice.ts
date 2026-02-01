'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function saveInvoice(data: any) {
    try {
        const { id, purpose, clientName, clientAddress, clientPhone, items, status } = data

        // Validate required fields
        if (!clientName || clientName.trim() === '') {
            throw new Error('Client name is required')
        }
        if (!items || items.length === 0) {
            throw new Error('At least one line item is required')
        }

        // Improved client lookup/creation logic
        let client;
        if (id && id !== 'new') {
            client = await prisma.client.update({
                where: { id },
                data: {
                    name: clientName,
                    address: clientAddress,
                    phone: clientPhone
                }
            })
        } else {
            // Try to find existing client by name to avoid duplicates in this simple MVP
            const existingClient = await prisma.client.findFirst({
                where: { name: clientName }
            })

            if (existingClient) {
                client = await prisma.client.update({
                    where: { id: existingClient.id },
                    data: {
                        address: clientAddress,
                        phone: clientPhone
                    }
                })
            } else {
                client = await prisma.client.create({
                    data: {
                        name: clientName,
                        address: clientAddress,
                        phone: clientPhone
                    }
                })
            }
        }

        // Calculate grand total from items
        const grandTotal = items.reduce((sum: number, item: any) => sum + (item.total || 0), 0)

        // We'll need more robust logic for sequential ID generation
        const count = await prisma.invoice.count()
        const sequence = count + 1
        const invoiceId = `BSE/25N/${sequence.toString().padStart(6, '0')}`

        const invoice = await prisma.invoice.create({
            data: {
                invoiceId,
                sequence,
                purpose: purpose || '',
                status,
                grandTotal,
                clientId: client.id,
                items: {
                    create: items.map((item: any) => ({
                        description: item.description || '',
                        quantity: item.quantity || 0,
                        unitPrice: item.unitPrice || 0,
                        total: item.total || 0
                    }))
                }
            }
        })

        revalidatePath('/')
        return invoice
    } catch (error) {
        console.error('Error saving invoice:', error)
        throw error
    }
}

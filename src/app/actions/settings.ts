'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getSettings() {
    try {
        const settings = await prisma.settings.findUnique({
            where: { id: 'global' }
        })
        return settings
    } catch (error) {
        console.error('Failed to fetch settings:', error)
        return null
    }
}

export async function saveSettings(data: { companyName?: string, companyLogo?: string }) {
    try {
        const settings = await prisma.settings.upsert({
            where: { id: 'global' },
            update: data,
            create: {
                id: 'global',
                ...data
            }
        })
        revalidatePath('/')
        return settings
    } catch (error) {
        console.error('Failed to save settings:', error)
        throw new Error('Failed to save settings')
    }
}

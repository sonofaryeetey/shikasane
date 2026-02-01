import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer'
import { format } from 'date-fns'

// Note: Using default Helvetica font instead of custom fonts to avoid loading issues
// The default font is reliable and renders consistently across all platforms

const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontFamily: 'Helvetica',
        fontSize: 10,
        color: '#334155',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 40,
        borderBottom: '1px solid #e2e8f0',
        paddingBottom: 20,
    },
    logo: {
        width: 120,
    },
    invoiceTitle: {
        fontSize: 24,
        fontWeight: 700,
        color: '#0f172a',
        marginBottom: 4,
    },
    metaInfo: {
        textAlign: 'right',
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 700,
        color: '#0f172a',
        marginBottom: 8,
    },
    clientSection: {
        marginBottom: 30,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    table: {
        width: 'auto',
        marginBottom: 30,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
        fontWeight: 700,
        padding: 8,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottom: '1px solid #f1f5f9',
        padding: 8,
    },
    colItemNo: { width: '5%', textAlign: 'center' },
    colDescription: { width: '45%' },
    colQty: { width: '12%', textAlign: 'center' },
    colPrice: { width: '19%', textAlign: 'right' },
    colTotal: { width: '19%', textAlign: 'right' },

    footer: {
        marginTop: 'auto',
        borderTop: '1px solid #e2e8f0',
        paddingTop: 20,
    },
    totalsSection: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 30,
    },
    grandTotal: {
        fontSize: 16,
        fontWeight: 700,
        color: '#2563eb',
    }
})

interface InvoiceData {
    invoiceId: string
    issueDate: Date
    purpose: string
    client: {
        name: string
        address?: string
        phone?: string
    }
    items: Array<{
        description: string
        quantity: number
        unitPrice: number
        total: number
    }>
    grandTotal: number
    logo?: string | null
    bankInfo?: {
        bankName: string
        accountName: string
        accountNumber: string
        branch?: string
    }
}

export const InvoicePDF = ({ data }: { data: InvoiceData }) => (
    <Document>
        <Page size="A4" style={styles.page}>
            <View style={styles.header}>
                <View>
                    {data.logo ? (
                        <Image src={data.logo} style={styles.logo} />
                    ) : (
                        <Text style={styles.invoiceTitle}>jelogi</Text>
                    )}
                    <Text style={{ fontSize: 18, fontWeight: 700, marginTop: 10 }}>Invoice</Text>
                </View>
                <View style={styles.metaInfo}>
                    <Text>Issue Date: {format(data.issueDate, 'MMM dd, yyyy')}</Text>
                    <Text style={{ fontWeight: 700 }}>Invoice ID: {data.invoiceId}</Text>
                </View>
            </View>

            <View style={styles.clientSection}>
                <View>
                    <Text style={styles.sectionTitle}>Issued to:</Text>
                    <Text style={{ fontWeight: 700 }}>{data.client.name}</Text>
                    <Text>{data.client.address || ''}</Text>
                    {data.client.phone && <Text>P: {data.client.phone}</Text>}
                </View>
                <View style={{ textAlign: 'right' }}>
                    <Text style={styles.sectionTitle}>Purpose:</Text>
                    <Text>{data.purpose}</Text>
                </View>
            </View>

            <View style={styles.table}>
                <View style={styles.tableHeader}>
                    <Text style={styles.colItemNo}>#</Text>
                    <Text style={styles.colDescription}>Description</Text>
                    <Text style={styles.colQty}>Quantity</Text>
                    <Text style={styles.colPrice}>Unit Price</Text>
                    <Text style={styles.colTotal}>Total</Text>
                </View>
                {data.items.map((item, index) => (
                    <View key={index} style={styles.tableRow} wrap={false}>
                        <Text style={styles.colItemNo}>{index + 1}</Text>
                        <Text style={styles.colDescription}>{item.description}</Text>
                        <Text style={styles.colQty}>{item.quantity}</Text>
                        <Text style={styles.colPrice}>{item.unitPrice.toLocaleString()}</Text>
                        <Text style={styles.colTotal}>{item.total.toLocaleString()}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.totalsSection}>
                <View style={{ width: 200 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text>Subtotal</Text>
                        <Text>{data.grandTotal.toLocaleString()}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, borderTop: '1px solid #e2e8f0', paddingTop: 8 }}>
                        <Text style={{ fontWeight: 700 }}>Grand Total</Text>
                        <Text style={styles.grandTotal}>{data.grandTotal.toLocaleString()}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.footer}>
                <Text style={{ marginBottom: 10 }}>Valid for 30 days from date of issue</Text>
                <Text style={{ color: '#94a3b8', fontSize: 8 }}>For customer service, billing, technical enquiries and payment, email us at info@jelogi.com</Text>
                {data.bankInfo && (
                    <View style={{ marginTop: 20 }}>
                        <Text style={{ fontWeight: 700 }}>Bank account details</Text>
                        <Text>Bank: {data.bankInfo.bankName}</Text>
                        <Text>Account name: {data.bankInfo.accountName}</Text>
                        <Text>Account number: {data.bankInfo.accountNumber}</Text>
                        {data.bankInfo.branch && <Text>Branch: {data.bankInfo.branch}</Text>}
                    </View>
                )}
            </View>
        </Page>
    </Document>
)

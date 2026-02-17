import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import { Supplier } from '../../types/database'
import { Search, Plus, Phone, Mail, Edit, Building2, Users, Wallet, MapPin } from 'lucide-react'
import SupplierDebtsModal from '../../components/suppliers/SupplierDebtsModal'
import SupplierFormModal from '../../components/suppliers/SupplierFormModal'

export default function SuppliersPage() {
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedSupplierForDebt, setSelectedSupplierForDebt] = useState<Supplier | null>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingSupplier, setEditingSupplier] = useState<Supplier | undefined>(undefined)
    const queryClient = useQueryClient()

    const handleManageDebt = (supplier: Supplier) => {
        setSelectedSupplierForDebt(supplier)
    }

    // Fetch suppliers
    const { data: suppliers = [], isLoading } = useQuery({
        queryKey: ['suppliers'],
        queryFn: async () => {
            if (!isSupabaseConfigured()) return []
            // Fetch suppliers with their purchases and payments to calculate global debt
            const { data, error } = await supabase
                .from('suppliers')
                .select(`
                    *,
                    purchases(total_amount),
                    payments:purchase_payments(amount)
                `)
                .order('name')

            if (error) throw error

            return (data || []).map((s: any) => {
                const totalPurchased = s.purchases?.reduce((sum: number, p: any) => sum + (p.total_amount || 0), 0) || 0
                const totalPaid = s.payments?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0
                return {
                    ...s,
                    total_debt: Math.max(0, totalPurchased - totalPaid)
                }
            }) as (Supplier & { total_debt: number })[]
        },
    })

    // Toggle active status
    const toggleActiveMutation = useMutation({
        mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
            const { error } = await supabase
                .from('suppliers')
                .update({ is_active: isActive, updated_at: new Date().toISOString() })
                .eq('id', id)

            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] })
        },
    })

    // Filter suppliers
    const filteredSuppliers = suppliers.filter(
        (supplier) =>
            supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            supplier.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Proveedores</h1>
                    <p className="text-gray-500">Gestiona tus proveedores y sus estados de cuenta</p>
                </div>
                <button
                    onClick={() => {
                        setEditingSupplier(undefined)
                        setIsModalOpen(true)
                    }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Nuevo Proveedor
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Proveedores</p>
                        <p className="text-2xl font-bold text-gray-800">{suppliers.length}</p>
                    </div>
                </div>
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                        <Wallet size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Deuda Total Global</p>
                        <p className="text-2xl font-bold text-gray-800">
                            ${suppliers.reduce((sum, s) => sum + (s.total_debt || 0), 0).toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Buscar proveedor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-input pl-10"
                />
            </div>

            {/* Suppliers List */}
            {isLoading ? (
                <div className="text-center py-12">
                    <div className="spinner mx-auto"></div>
                    <p className="text-gray-500 mt-4">Cargando proveedores...</p>
                </div>
            ) : filteredSuppliers.length === 0 ? ( // Added check for empty filtered suppliers
                <div className="card text-center py-12">
                    <Building2 className="mx-auto text-gray-300" size={48} />
                    <h3 className="mt-4 text-lg font-medium text-gray-800">No hay proveedores</h3>
                    <p className="text-gray-500 mt-1">
                        {searchTerm
                            ? 'No se encontraron proveedores con ese criterio'
                            : 'Comienza agregando tu primer proveedor'}
                    </p>
                    {!searchTerm && (
                        <button
                            onClick={() => {
                                setEditingSupplier(undefined)
                                setIsModalOpen(true)
                            }}
                            className="btn-primary mt-4 inline-flex items-center gap-2"
                        >
                            <Plus size={20} />
                            Agregar Proveedor
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredSuppliers.map((supplier) => (
                        <div key={supplier.id} className="card hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800">{supplier.name}</h3>
                                    {supplier.contact_name && (
                                        <p className="text-sm text-gray-500">{supplier.contact_name}</p>
                                    )}
                                </div>
                                <div className={`px-2 py-1 rounded-full text-xs font-medium ${supplier.is_active
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {supplier.is_active ? 'Activo' : 'Inactivo'}
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                {supplier.phone && (
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Phone size={16} />
                                        <span>{supplier.phone}</span>
                                    </div>
                                )}
                                {supplier.email && (
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Mail size={16} />
                                        <span>{supplier.email}</span>
                                    </div>
                                )}
                                {supplier.address && (
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <MapPin size={16} />
                                        <span className="line-clamp-1">{supplier.address}</span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-500">Deuda Total:</span>
                                    <span className={`font-bold text-lg ${supplier.total_debt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                        ${supplier.total_debt.toLocaleString()}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => handleManageDebt(supplier)}
                                        className="btn-secondary text-xs flex items-center justify-center gap-1 w-full border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                                    >
                                        <Wallet size={14} />
                                        Gestionar Deuda
                                    </button>
                                    <button
                                        onClick={() => {
                                            setEditingSupplier(supplier)
                                            setIsModalOpen(true)
                                        }}
                                        className="btn-secondary text-xs flex items-center justify-center gap-1 w-full"
                                    >
                                        <Edit size={14} />
                                        Editar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            {isModalOpen && (
                <SupplierFormModal
                    supplier={editingSupplier}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        setIsModalOpen(false)
                        queryClient.invalidateQueries({ queryKey: ['suppliers'] })
                    }}
                />
            )}

            {selectedSupplierForDebt && (
                <SupplierDebtsModal
                    supplier={selectedSupplierForDebt}
                    onClose={() => setSelectedSupplierForDebt(null)} // Simplified onClose as per instruction
                />
            )}
        </div>
    )
}

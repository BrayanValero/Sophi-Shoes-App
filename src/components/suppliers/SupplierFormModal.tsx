import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import { Supplier, SupplierInsert } from '../../types/database'
import { X, Save, Building2 } from 'lucide-react'

interface SupplierFormModalProps {
    supplier?: Supplier
    onClose: () => void
    onSuccess: () => void
}

export default function SupplierFormModal({ supplier, onClose, onSuccess }: SupplierFormModalProps) {
    const queryClient = useQueryClient()
    const isEditing = Boolean(supplier)

    const [formData, setFormData] = useState<SupplierInsert>({
        name: '',
        contact_name: '',
        phone: '',
        email: '',
        address: '',
        notes: '',
        is_active: true,
    })
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (supplier) {
            setFormData({
                name: supplier.name,
                contact_name: supplier.contact_name || '',
                phone: supplier.phone || '',
                email: supplier.email || '',
                address: supplier.address || '',
                notes: supplier.notes || '',
                is_active: supplier.is_active,
            })
        }
    }, [supplier])

    const saveMutation = useMutation({
        mutationFn: async (data: SupplierInsert) => {
            if (!isSupabaseConfigured()) {
                throw new Error('Supabase no configurado')
            }

            if (isEditing && supplier) {
                const { error } = await supabase
                    .from('suppliers')
                    .update({ ...data, updated_at: new Date().toISOString() })
                    .eq('id', supplier.id)

                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('suppliers')
                    .insert(data)

                if (error) throw error
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suppliers'] })
            onSuccess()
        },
        onError: (err: Error) => {
            setError(err.message)
        },
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        if (!formData.name.trim()) {
            setError('El nombre es requerido')
            return
        }

        saveMutation.mutate(formData)
    }

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
        }))
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                {isEditing ? 'Editar Proveedor' : 'Nuevo Proveedor'}
                            </h2>
                            <p className="text-xs text-gray-500">
                                {isEditing ? 'Actualiza los datos del proveedor' : 'Ingresa la información básica'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Nombre del Proveedor *</label>
                        <input
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="Ej: Proveedor S.A.S"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Contacto</label>
                        <input
                            name="contact_name"
                            type="text"
                            value={formData.contact_name || ''}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="Ej: Juan Pérez"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="form-group">
                            <label className="form-label">Teléfono</label>
                            <input
                                name="phone"
                                type="tel"
                                value={formData.phone || ''}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="+57 ..."
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                name="email"
                                type="email"
                                value={formData.email || ''}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="email@ejemplo.com"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Dirección</label>
                        <input
                            name="address"
                            type="text"
                            value={formData.address || ''}
                            onChange={handleChange}
                            className="form-input"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Notas</label>
                        <textarea
                            name="notes"
                            value={formData.notes || ''}
                            onChange={handleChange}
                            className="form-input min-h-[80px]"
                        />
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <input
                            id="modal_is_active"
                            name="is_active"
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={handleChange}
                            className="w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <label htmlFor="modal_is_active" className="text-sm text-gray-700">
                            Proveedor activo
                        </label>
                    </div>
                </form>

                {/* Footer */}
                <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn-secondary"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={saveMutation.isPending}
                        onClick={handleSubmit}
                        className="btn-primary flex items-center gap-2"
                    >
                        {saveMutation.isPending ? (
                            <div className="spinner w-4 h-4 border-white/30 border-t-white"></div>
                        ) : (
                            <Save size={18} />
                        )}
                        {isEditing ? 'Actualizar' : 'Guardar'}
                    </button>
                </div>
            </div>
        </div>
    )
}
